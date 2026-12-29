import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface IPlant extends Document {
  plantCode: string;
  name: string;
  ownerId: Types.ObjectId;
  ownerName: string;
  location: {
    city: string;
    state: string;
    address: string;
  };
  recyclerCategory: 'LARGE_INDUSTRIAL' | 'SMALL_MSME';
  verificationType: 'IOT_ENABLED' | 'DOCUMENT_FIRST';
  materialTypes: string[];
  declaredCapacityKgPerDay: number;
  cpcbRegistrationNo: string;
  spcbRegistrationNo?: string;
  ctoStatus: 'VALID' | 'EXPIRED' | 'PENDING';
  ctoValidUntil: Date;
  registrationStatus: 'PENDING_REVIEW' | 'PARTIALLY_VERIFIED' | 'VERIFIED' | 'SUSPENDED';
  latestTrustScore: number;
  riskCategory: 'LOW_RISK' | 'MODERATE_RISK' | 'HIGH_RISK' | 'CRITICAL_RISK';
  isDemo: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const PlantSchema = new Schema<IPlant>(
  {
    plantCode: { type: String, required: true, unique: true, trim: true, index: true },
    name: { type: String, required: true, trim: true },
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    ownerName: { type: String, required: true, trim: true },
    location: {
      city: { type: String, required: true, trim: true },
      state: { type: String, required: true, trim: true },
      address: { type: String, required: true, trim: true },
    },
    recyclerCategory: { type: String, enum: ['LARGE_INDUSTRIAL', 'SMALL_MSME'], required: true },
    verificationType: { type: String, enum: ['IOT_ENABLED', 'DOCUMENT_FIRST'], required: true, index: true },
    materialTypes: [{ type: String, required: true }],
    declaredCapacityKgPerDay: { type: Number, required: true, min: 1 },
    cpcbRegistrationNo: { type: String, required: true, trim: true },
    spcbRegistrationNo: { type: String, trim: true },
    ctoStatus: { type: String, enum: ['VALID', 'EXPIRED', 'PENDING'], default: 'PENDING' },
    ctoValidUntil: { type: Date, required: true },
    registrationStatus: {
      type: String,
      enum: ['PENDING_REVIEW', 'PARTIALLY_VERIFIED', 'VERIFIED', 'SUSPENDED'],
      default: 'PENDING_REVIEW',
    },
    latestTrustScore: { type: Number, default: 50, min: 0, max: 100 },
    riskCategory: {
      type: String,
      enum: ['LOW_RISK', 'MODERATE_RISK', 'HIGH_RISK', 'CRITICAL_RISK'],
      default: 'MODERATE_RISK',
    },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Plant: Model<IPlant> = mongoose.models.Plant || mongoose.model<IPlant>('Plant', PlantSchema);
