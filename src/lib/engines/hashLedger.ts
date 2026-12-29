import crypto from 'crypto';

export interface CanonicalBatchRecord {
  batchCode: string;
  plantId: string;
  materialCategory: string;
  inputWeightKg: number;
  outputWeightKg: number;
  residueWeightKg: number;
  processingLossKg: number;
  recyclingYieldPercent: number;
  verificationStatus: string;
  trustScoreAtVerification: number;
  energyConsumedKwh: number;
  machineRuntimeHours: number;
  supportingDocRefs: string[];
  timestamp: string;
}

export function getLedgerMode(): 'LOCAL_HASH_LEDGER' | 'ON_CHAIN' {
  if (process.env.BLOCKCHAIN_RPC_URL && process.env.BLOCKCHAIN_CONTRACT_ADDRESS) {
    return 'ON_CHAIN';
  }
  return 'LOCAL_HASH_LEDGER';
}

export function computeSha256(data: string): string {
  return crypto.createHash('sha256').update(data, 'utf8').digest('hex');
}

export function buildCanonicalBatchPayload(record: CanonicalBatchRecord): string {
  const ordered = {
    batchCode: record.batchCode,
    plantId: record.plantId,
    materialCategory: record.materialCategory,
    inputWeightKg: Number(record.inputWeightKg.toFixed(2)),
    outputWeightKg: Number(record.outputWeightKg.toFixed(2)),
    residueWeightKg: Number(record.residueWeightKg.toFixed(2)),
    processingLossKg: Number(record.processingLossKg.toFixed(2)),
    recyclingYieldPercent: Number(record.recyclingYieldPercent.toFixed(2)),
    verificationStatus: record.verificationStatus,
    trustScoreAtVerification: Number(record.trustScoreAtVerification.toFixed(2)),
    energyConsumedKwh: Number(record.energyConsumedKwh.toFixed(2)),
    machineRuntimeHours: Number(record.machineRuntimeHours.toFixed(2)),
    supportingDocRefs: [...record.supportingDocRefs].sort(),
    timestamp: record.timestamp,
  };
  return JSON.stringify(ordered);
}

export function verifyBatchIntegrity(
  storedHash: string | undefined,
  canonicalPayloadSnapshot: string | undefined,
  currentBatch: {
    batchCode: string;
    plantId: string;
    materialCategory: string;
    inputWeightKg: number;
    outputWeightKg: number;
    residueWeightKg: number;
    processingLossKg: number;
    recyclingYieldPercent: number;
    verificationStatus: string;
    trustScoreAtVerification?: number;
    energyConsumedKwh: number;
    machineRuntimeHours: number;
    verifiedAt?: Date;
  }
): {
  isValid: boolean;
  recalculatedHash: string;
  storedHash: string | null;
  tampered: boolean;
  reason: string;
} {
  if (!storedHash || !canonicalPayloadSnapshot) {
    return {
      isValid: false,
      recalculatedHash: '',
      storedHash: storedHash || null,
      tampered: false,
      reason: 'Batch has not been hashed/verified yet.',
    };
  }

  const snapshotHash = computeSha256(canonicalPayloadSnapshot);
  const snapshotObj = JSON.parse(canonicalPayloadSnapshot) as CanonicalBatchRecord;

  // Also check if mutable DB fields still match the snapshot
  const fieldsMatch =
    Number(currentBatch.inputWeightKg.toFixed(2)) === snapshotObj.inputWeightKg &&
    Number(currentBatch.outputWeightKg.toFixed(2)) === snapshotObj.outputWeightKg &&
    Number(currentBatch.residueWeightKg.toFixed(2)) === snapshotObj.residueWeightKg &&
    Number(currentBatch.processingLossKg.toFixed(2)) === snapshotObj.processingLossKg &&
    currentBatch.verificationStatus === snapshotObj.verificationStatus;

  const isValid = snapshotHash === storedHash && fieldsMatch;

  return {
    isValid,
    recalculatedHash: snapshotHash,
    storedHash,
    tampered: !isValid,
    reason: isValid
      ? 'SHA-256 hash matches canonical verification record.'
      : 'Record mismatch detected: stored fields or canonical payload no longer match the original SHA-256 hash.',
  };
}
