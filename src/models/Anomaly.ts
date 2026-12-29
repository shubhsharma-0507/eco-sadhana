import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export type AnomalyCode =
  | 'POWER_OUTPUT_MISMATCH'
  | 'YIELD_ANOMALY'
  | 'CAPACITY_EXCEEDED'
  | 'DUPLICATE_DOCUMENT'
  | 'TELEMETRY_GAP'
  | 'STALE_GATEWAY'
  | 'MASS_BALANCE_MISMATCH'
  | 'DOCUMENT_COMPLIANCE_ISSUE';

export interface IAnomaly extends Document {
  code: AnomalyCode;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  description: string;
  plantId: Types.ObjectId;
  batchId?: Types.ObjectId;
  detectedAt: Date;
  suggestedAction: string;
  reviewStatus: 'OPEN' | 'UNDER_REVIEW' | 'RESOLVED' | 'DISMISSED';
  reviewedBy?: Types.ObjectId;
  reviewNotes?: string;
  isDemo: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const AnomalySchema = new Schema<IAnomaly>(
  {
    code: {
      type: String,
      enum: [
        'POWER_OUTPUT_MISMATCH',
        'YIELD_ANOMALY',
        'CAPACITY_EXCEEDED',
        'DUPLICATE_DOCUMENT',
        'TELEMETRY_GAP',
        'STALE_GATEWAY',
        'MASS_BALANCE_MISMATCH',
        'DOCUMENT_COMPLIANCE_ISSUE',
      ],
      required: true,
      index: true,
    },
    severity: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
      required: true,
      index: true,
    },
    description: { type: String, required: true },
    plantId: { type: Schema.Types.ObjectId, ref: 'Plant', required: true, index: true },
    batchId: { type: Schema.Types.ObjectId, ref: 'VerificationBatch', index: true },
    detectedAt: { type: Date, default: Date.now, index: true },
    suggestedAction: { type: String, required: true },
    reviewStatus: {
      type: String,
      enum: ['OPEN', 'UNDER_REVIEW', 'RESOLVED', 'DISMISSED'],
      default: 'OPEN',
      index: true,
    },
    reviewedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    reviewNotes: { type: String },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Anomaly: Model<IAnomaly> =
  mongoose.models.Anomaly || mongoose.model<IAnomaly>('Anomaly', AnomalySchema);
