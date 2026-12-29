import { Plant, VerificationBatch, TelemetryReading, GatewayDevice, ComplianceDocument, Anomaly } from '@/models';
import { AnomalyCode } from '@/models/Anomaly';
import { calculatePlantTrustScore } from './trustScoreEngine';
import { buildCanonicalBatchPayload, computeSha256, getLedgerMode } from './hashLedger';

export interface VerificationResult {
  batchId: string;
  batchCode: string;
  massBalanceValid: boolean;
  massBalanceDeltaKg: number;
  recyclingYieldPercent: number;
  verificationStatus: 'VERIFIED' | 'NEEDS_REVIEW' | 'REJECTED';
  anomaliesDetected: Array<{
    code: AnomalyCode;
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    description: string;
    suggestedAction: string;
  }>;
  trustScore: number;
  verificationHash?: string;
  ledgerMode: 'LOCAL_HASH_LEDGER' | 'ON_CHAIN';
}

export async function runBatchVerification(batchId: string): Promise<VerificationResult> {
  const batch = await VerificationBatch.findById(batchId);
  if (!batch) {
    throw new Error('VerificationBatch not found');
  }

  const plant = await Plant.findById(batch.plantId);
  if (!plant) {
    throw new Error('Associated Plant not found');
  }

  // 1. Mass Balance & Yield calculations
  const accountedOutput = batch.outputWeightKg + batch.residueWeightKg + batch.processingLossKg;
  const massBalanceDeltaKg = Number((batch.inputWeightKg - accountedOutput).toFixed(2));
  const toleranceKg = Math.max(5, batch.inputWeightKg * 0.02); // 2% or 5kg tolerance
  const massBalanceValid = Math.abs(massBalanceDeltaKg) <= toleranceKg;
  const recyclingYieldPercent =
    batch.inputWeightKg > 0 ? Number(((batch.outputWeightKg / batch.inputWeightKg) * 100).toFixed(2)) : 0;

  const anomalies: Array<{
    code: AnomalyCode;
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    description: string;
    suggestedAction: string;
  }> = [];

  // Rule 1: Mass Balance Mismatch
  if (!massBalanceValid) {
    anomalies.push({
      code: 'MASS_BALANCE_MISMATCH',
      severity: Math.abs(massBalanceDeltaKg) > batch.inputWeightKg * 0.1 ? 'CRITICAL' : 'HIGH',
      description: `Input (${batch.inputWeightKg} kg) does not reconcile with Output + Residue + Loss (${accountedOutput} kg). Delta: ${massBalanceDeltaKg} kg.`,
      suggestedAction: 'Review weighbridge slips and residue logs with plant operator before approving credits.',
    });
  }

  // Rule 2: Yield Anomaly
  if (recyclingYieldPercent > 95 || (batch.inputWeightKg > 0 && recyclingYieldPercent < 35)) {
    anomalies.push({
      code: 'YIELD_ANOMALY',
      severity: recyclingYieldPercent > 98 ? 'CRITICAL' : 'MEDIUM',
      description: `Calculated recycling yield is ${recyclingYieldPercent}%, which is outside expected operational bounds (35%–95%).`,
      suggestedAction: 'Inspect material category moisture/contamination logs and verify output weighbridge record.',
    });
  }

  // Rule 3: Capacity Exceeded
  if (batch.inputWeightKg > plant.declaredCapacityKgPerDay * 1.15) {
    anomalies.push({
      code: 'CAPACITY_EXCEEDED',
      severity: 'HIGH',
      description: `Batch input (${batch.inputWeightKg} kg) exceeds declared daily plant capacity (${plant.declaredCapacityKgPerDay} kg/day) by >15%.`,
      suggestedAction: 'Verify multi-day batching window or audit plant CTO capacity limits.',
    });
  }

  // Rule 4: IoT Telemetry Cross-Verification (for IOT_ENABLED plants)
  if (plant.verificationType === 'IOT_ENABLED') {
    const gateway = await GatewayDevice.findOne({ plantId: plant._id });
    if (!gateway || gateway.status === 'OFFLINE') {
      anomalies.push({
        code: 'TELEMETRY_GAP',
        severity: 'HIGH',
        description: 'IoT-enabled plant has no active gateway or gateway is OFFLINE during batch window.',
        suggestedAction: 'Check RS-485 / Wi-Fi Gateway connectivity and Selec MFM384 heartbeat.',
      });
    } else if (gateway.status === 'STALE') {
      anomalies.push({
        code: 'STALE_GATEWAY',
        severity: 'MEDIUM',
        description: 'Gateway heartbeat is stale; telemetry readings may be delayed.',
        suggestedAction: 'Inspect gateway polling interval and network stability.',
      });
    }

    const recentReadings = await TelemetryReading.find({
      plantId: plant._id,
      qualityStatus: 'VALID',
    })
      .sort({ timestamp: -1 })
      .limit(10);

    if (recentReadings.length === 0) {
      anomalies.push({
        code: 'TELEMETRY_GAP',
        severity: 'HIGH',
        description: 'No valid MFM384 telemetry readings found for this IoT-enabled plant.',
        suggestedAction: 'Ensure MFM384 meter telemetry is streaming before batch verification.',
      });
    } else if (batch.outputWeightKg >= 500 && batch.energyConsumedKwh < 25) {
      anomalies.push({
        code: 'POWER_OUTPUT_MISMATCH',
        severity: 'CRITICAL',
        description: `Reported ${batch.outputWeightKg} kg recycled output with only ${batch.energyConsumedKwh} kWh energy consumed.`,
        suggestedAction: 'Cross-check MFM384 cumulative kWh register and machine runtime hours.',
      });
    }
  }

  // Rule 5: Document Compliance
  const docs = await ComplianceDocument.find({
    $or: [{ batchId: batch._id }, { plantId: plant._id, documentType: 'CTO_CERTIFICATE' }],
  });

  const hasExpiredCto =
    plant.ctoStatus === 'EXPIRED' || new Date(plant.ctoValidUntil) < new Date();
  if (hasExpiredCto) {
    anomalies.push({
      code: 'DOCUMENT_COMPLIANCE_ISSUE',
      severity: 'CRITICAL',
      description: 'Plant Consent to Operate (CTO) is expired or marked invalid.',
      suggestedAction: 'Hold credit issuance until renewed CPCB/SPCB CTO certificate is uploaded and reviewed.',
    });
  }

  const rejectedDocs = docs.filter((d) => d.status === 'REJECTED');
  if (rejectedDocs.length > 0) {
    anomalies.push({
      code: 'DOCUMENT_COMPLIANCE_ISSUE',
      severity: 'HIGH',
      description: `${rejectedDocs.length} supporting document(s) were rejected during auditor review.`,
      suggestedAction: 'Upload valid GST invoice / E-Way Bill replacements.',
    });
  }

  // Clear previous OPEN anomalies for this batch and insert new ones
  await Anomaly.deleteMany({ batchId: batch._id, reviewStatus: 'OPEN' });
  if (anomalies.length > 0) {
    await Anomaly.insertMany(
      anomalies.map((a) => ({
        ...a,
        plantId: plant._id,
        batchId: batch._id,
        detectedAt: new Date(),
        reviewStatus: 'OPEN',
        isDemo: batch.isDemo,
      }))
    );
  }

  const hasCritical = anomalies.some((a) => a.severity === 'CRITICAL');
  const hasHigh = anomalies.some((a) => a.severity === 'HIGH');

  const verificationStatus: 'VERIFIED' | 'NEEDS_REVIEW' | 'REJECTED' = hasCritical
    ? 'NEEDS_REVIEW'
    : hasHigh
      ? 'NEEDS_REVIEW'
      : 'VERIFIED';

  // Recalculate Plant Trust Score
  const trustResult = await calculatePlantTrustScore(plant._id.toString());

  batch.massBalanceDeltaKg = massBalanceDeltaKg;
  batch.massBalanceValid = massBalanceValid;
  batch.recyclingYieldPercent = recyclingYieldPercent;
  batch.verificationStatus = verificationStatus;
  batch.trustScoreAtVerification = trustResult.overallScore;
  batch.ledgerMode = getLedgerMode();

  if (verificationStatus === 'VERIFIED') {
    const lastVerified = await VerificationBatch.findOne({
      plantId: plant._id,
      verificationHash: { $exists: true, $ne: null },
      _id: { $ne: batch._id },
    }).sort({ verifiedAt: -1 });

    const verifiedAt = new Date();
    const canonicalPayload = buildCanonicalBatchPayload({
      batchCode: batch.batchCode,
      plantId: plant._id.toString(),
      materialCategory: batch.materialCategory,
      inputWeightKg: batch.inputWeightKg,
      outputWeightKg: batch.outputWeightKg,
      residueWeightKg: batch.residueWeightKg,
      processingLossKg: batch.processingLossKg,
      recyclingYieldPercent,
      verificationStatus,
      trustScoreAtVerification: trustResult.overallScore,
      energyConsumedKwh: batch.energyConsumedKwh,
      machineRuntimeHours: batch.machineRuntimeHours,
      supportingDocRefs: docs.map((d) => d.referenceNumber),
      timestamp: verifiedAt.toISOString(),
    });

    batch.canonicalPayloadSnapshot = canonicalPayload;
    batch.verificationHash = computeSha256(canonicalPayload);
    batch.previousHash = lastVerified?.verificationHash || 'GENESIS';
    batch.verifiedAt = verifiedAt;
  }

  await batch.save();

  return {
    batchId: batch._id.toString(),
    batchCode: batch.batchCode,
    massBalanceValid,
    massBalanceDeltaKg,
    recyclingYieldPercent,
    verificationStatus,
    anomaliesDetected: anomalies,
    trustScore: trustResult.overallScore,
    verificationHash: batch.verificationHash,
    ledgerMode: batch.ledgerMode,
  };
}
