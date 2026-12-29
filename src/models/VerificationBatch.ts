import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface IVerificationBatch extends Document {
  batchCode: string;
  plantId: Types.ObjectId;
  materialCategory: string;
  inputWeightKg: number;
  outputWeightKg: number;
  residueWeightKg: number;
  processingLossKg: number;
  massBalanceDeltaKg: number;
  massBalanceValid: boolean;
  recyclingYieldPercent: number;
  vehicleRef: string;
  transactionRef: string;
  inboundTimestamp: Date;
  outboundTimestamp: Date;
  energyConsumedKwh: number;
  machineRuntimeHours: number;
  verificationMode: 'IOT_ENABLED' | 'DOCUMENT_FIRST';
  verificationStatus: 'PENDING' | 'VERIFIED' | 'NEEDS_REVIEW' | 'REJECTED';
  trustScoreAtVerification?: number;
  verificationHash?: string;
  previousHash?: string;
  blockchainTxRef?: string;
  ledgerMode: 'LOCAL_HASH_LEDGER' | 'ON_CHAIN';
  canonicalPayloadSnapshot?: string;
  verifiedAt?: Date;
  isDemo: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const VerificationBatchSchema = new Schema<IVerificationBatch>(
  {
    batchCode: { type: String, required: true, unique: true, trim: true, index: true },
    plantId: { type: Schema.Types.ObjectId, ref: 'Plant', required: true, index: true },
    materialCategory: { type: String, required: true, trim: true },
    inputWeightKg: { type: Number, required: true, min: 1 },
    outputWeightKg: { type: Number, required: true, min: 0 },
    residueWeightKg: { type: Number, required: true, min: 0 },
    processingLossKg: { type: Number, required: true, min: 0 },
    massBalanceDeltaKg: { type: Number, default: 0 },
    massBalanceValid: { type: Boolean, default: false },
    recyclingYieldPercent: { type: Number, default: 0 },
    vehicleRef: { type: String, required: true, trim: true },
    transactionRef: { type: String, required: true, trim: true },
    inboundTimestamp: { type: Date, required: true },
    outboundTimestamp: { type: Date, required: true },
    energyConsumedKwh: { type: Number, default: 0, min: 0 },
    machineRuntimeHours: { type: Number, default: 0, min: 0 },
    verificationMode: { type: String, enum: ['IOT_ENABLED', 'DOCUMENT_FIRST'], required: true },
    verificationStatus: {
      type: String,
      enum: ['PENDING', 'VERIFIED', 'NEEDS_REVIEW', 'REJECTED'],
      default: 'PENDING',
      index: true,
    },
    trustScoreAtVerification: { type: Number, min: 0, max: 100 },
    verificationHash: { type: String, index: true },
    previousHash: { type: String },
    blockchainTxRef: { type: String },
    ledgerMode: {
      type: String,
      enum: ['LOCAL_HASH_LEDGER', 'ON_CHAIN'],
      default: 'LOCAL_HASH_LEDGER',
    },
    canonicalPayloadSnapshot: { type: String },
    verifiedAt: { type: Date },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const VerificationBatch: Model<IVerificationBatch> =
  mongoose.models.VerificationBatch ||
  mongoose.model<IVerificationBatch>('VerificationBatch', VerificationBatchSchema);
