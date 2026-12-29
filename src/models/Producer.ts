import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface IProducer extends Document {
  userId: Types.ObjectId;
  companyName: string;
  brandName: string;
  gstin: string;
  eprRegistrationNo: string;
  category: 'PRODUCER' | 'IMPORTER' | 'BRAND_OWNER';
  materialCategory: string;
  annualTargetCredits: number;
  fulfilledCredits: number;
  retiredCredits: number;
  complianceYear: string;
  isDemo: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ProducerSchema = new Schema<IProducer>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    companyName: { type: String, required: true, trim: true },
    brandName: { type: String, required: true, trim: true },
    gstin: { type: String, required: true, trim: true },
    eprRegistrationNo: { type: String, required: true, trim: true },
    category: { type: String, enum: ['PRODUCER', 'IMPORTER', 'BRAND_OWNER'], default: 'BRAND_OWNER' },
    materialCategory: { type: String, required: true, default: 'Plastic Packaging' },
    annualTargetCredits: { type: Number, required: true, min: 0, default: 100 },
    fulfilledCredits: { type: Number, default: 0, min: 0 },
    retiredCredits: { type: Number, default: 0, min: 0 },
    complianceYear: { type: String, default: 'FY 2025-26' },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Producer: Model<IProducer> =
  mongoose.models.Producer || mongoose.model<IProducer>('Producer', ProducerSchema);
