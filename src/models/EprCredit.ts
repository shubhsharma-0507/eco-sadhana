import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface IEprCredit extends Document {
  creditCode: string;
  batchId: Types.ObjectId;
  plantId: Types.ObjectId;
  recyclerUserId: Types.ObjectId;
  currentOwnerId: Types.ObjectId;
  currentOwnerRole: 'RECYCLER' | 'PRODUCER';
  materialCategory: string;
  totalCredits: number;
  availableCredits: number;
  allocatedCredits: number;
  retiredCredits: number;
  status: 'AVAILABLE' | 'PARTIALLY_ALLOCATED' | 'ALLOCATED' | 'RETIRED';
  verificationHash: string;
  isDemo: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const EprCreditSchema = new Schema<IEprCredit>(
  {
    creditCode: { type: String, required: true, unique: true, trim: true, index: true },
    batchId: { type: Schema.Types.ObjectId, ref: 'VerificationBatch', required: true, unique: true, index: true },
    plantId: { type: Schema.Types.ObjectId, ref: 'Plant', required: true, index: true },
    recyclerUserId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    currentOwnerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    currentOwnerRole: { type: String, enum: ['RECYCLER', 'PRODUCER'], required: true },
    materialCategory: { type: String, required: true },
    totalCredits: { type: Number, required: true, min: 0.01 },
    availableCredits: { type: Number, required: true, min: 0 },
    allocatedCredits: { type: Number, default: 0, min: 0 },
    retiredCredits: { type: Number, default: 0, min: 0 },
    status: {
      type: String,
      enum: ['AVAILABLE', 'PARTIALLY_ALLOCATED', 'ALLOCATED', 'RETIRED'],
      default: 'AVAILABLE',
      index: true,
    },
    verificationHash: { type: String, required: true },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const EprCredit: Model<IEprCredit> =
  mongoose.models.EprCredit || mongoose.model<IEprCredit>('EprCredit', EprCreditSchema);
