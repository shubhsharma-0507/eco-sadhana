import { Plant, TelemetryReading, VerificationBatch, ComplianceDocument, Anomaly, PlantTrustScore } from '@/models';

export interface TrustScoreResult {
  overallScore: number;
  riskCategory: 'LOW_RISK' | 'MODERATE_RISK' | 'HIGH_RISK' | 'CRITICAL_RISK';
  verificationConfidence: 'HIGH_IOT_VERIFIED' | 'MODERATE_DOCUMENT_FIRST' | 'LOW_INSUFFICIENT_EVIDENCE';
  confidenceNote: string;
  breakdown: {
    telemetryIntegrity: number;
    massBalanceConsistency: number;
    documentCompliance: number;
    capacityOperationalConsistency: number;
    historicalVerification: number;
  };
}

export async function calculatePlantTrustScore(plantId: string): Promise<TrustScoreResult> {
  const plant = await Plant.findById(plantId);
  if (!plant) {
    throw new Error('Plant not found');
  }

  // 1. Telemetry Integrity (max 25)
  let telemetryIntegrity = 0;
  let verificationConfidence: TrustScoreResult['verificationConfidence'] = 'LOW_INSUFFICIENT_EVIDENCE';
  let confidenceNote = '';

  if (plant.verificationType === 'IOT_ENABLED') {
    const validReadings = await TelemetryReading.countDocuments({
      plantId: plant._id,
      qualityStatus: 'VALID',
    });
    const totalReadings = await TelemetryReading.countDocuments({ plantId: plant._id });
    if (totalReadings > 0) {
      telemetryIntegrity = Math.round((validReadings / totalReadings) * 25);
      verificationConfidence = 'HIGH_IOT_VERIFIED';
      confidenceNote = 'Machine-level telemetry from Selec MFM384 via RS-485 gateway is active.';
    } else {
      telemetryIntegrity = 8;
      verificationConfidence = 'LOW_INSUFFICIENT_EVIDENCE';
      confidenceNote = 'IoT-enabled plant has not streamed sufficient MFM384 telemetry yet.';
    }
  } else {
    // Document-first MSME: never assign perfect telemetry score when IoT is unavailable
    telemetryIntegrity = 12;
    verificationConfidence = 'MODERATE_DOCUMENT_FIRST';
    confidenceNote =
      'Document-first MSME facility: missing IoT telemetry limits machine-level verification. Upgrade to MFM384 IoT monitoring for full telemetry score.';
  }

  // 2. Mass Balance Consistency (max 25)
  const batches = await VerificationBatch.find({ plantId: plant._id });
  let massBalanceConsistency = 15;
  if (batches.length > 0) {
    const validMassCount = batches.filter((b) => b.massBalanceValid).length;
    massBalanceConsistency = Math.round((validMassCount / batches.length) * 25);
  }

  // 3. Document Compliance (max 25)
  const docs = await ComplianceDocument.find({ plantId: plant._id });
  let documentCompliance = plant.ctoStatus === 'VALID' ? 15 : 5;
  if (docs.length > 0) {
    const verifiedDocs = docs.filter((d) => d.status === 'VERIFIED').length;
    documentCompliance = Math.round((verifiedDocs / docs.length) * 20) + (plant.ctoStatus === 'VALID' ? 5 : 0);
  }
  documentCompliance = Math.min(25, documentCompliance);

  // 4. Capacity & Operational Consistency (max 15)
  const openCriticalAnomalies = await Anomaly.countDocuments({
    plantId: plant._id,
    reviewStatus: 'OPEN',
    severity: { $in: ['CRITICAL', 'HIGH'] },
  });
  const capacityOperationalConsistency = Math.max(0, 15 - openCriticalAnomalies * 4);

  // 5. Historical Verification (max 10)
  let historicalVerification = 5;
  if (batches.length > 0) {
    const verifiedBatches = batches.filter((b) => b.verificationStatus === 'VERIFIED').length;
    historicalVerification = Math.round((verifiedBatches / batches.length) * 10);
  }

  const overallScore = Math.min(
    100,
    Math.max(
      0,
      telemetryIntegrity +
        massBalanceConsistency +
        documentCompliance +
        capacityOperationalConsistency +
        historicalVerification
    )
  );

  let riskCategory: TrustScoreResult['riskCategory'] = 'CRITICAL_RISK';
  if (overallScore >= 80) riskCategory = 'LOW_RISK';
  else if (overallScore >= 60) riskCategory = 'MODERATE_RISK';
  else if (overallScore >= 40) riskCategory = 'HIGH_RISK';

  plant.latestTrustScore = overallScore;
  plant.riskCategory = riskCategory;
  await plant.save();

  await PlantTrustScore.create({
    plantId: plant._id,
    overallScore,
    riskCategory,
    verificationConfidence,
    confidenceNote,
    breakdown: {
      telemetryIntegrity,
      massBalanceConsistency,
      documentCompliance,
      capacityOperationalConsistency,
      historicalVerification,
    },
    calculatedAt: new Date(),
  });

  return {
    overallScore,
    riskCategory,
    verificationConfidence,
    confidenceNote,
    breakdown: {
      telemetryIntegrity,
      massBalanceConsistency,
      documentCompliance,
      capacityOperationalConsistency,
      historicalVerification,
    },
  };
}
