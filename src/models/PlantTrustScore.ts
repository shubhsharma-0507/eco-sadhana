import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface IPlantTrustScore extends Document {
  plantId: Types.ObjectId;
  overallScore: number;
  riskCategory: 'LOW_RISK' | 'MODERATE_RISK' | 'HIGH_RISK' | 'CRITICAL_RISK';
  verificationConfidence: 'HIGH_IOT_VERIFIED' | 'MODERATE_DOCUMENT_FIRST' | 'LOW_INSUFFICIENT_EVIDENCE';
  confidenceNote: string;
  breakdown: {
    telemetryIntegrity: number; // max 25
    massBalanceConsistency: number; // max 25
    documentCompliance: number; // max 25
    capacityOperationalConsistency: number; // max 15
    historicalVerification: number; // max 10
  };
  calculatedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const PlantTrustScoreSchema = new Schema<IPlantTrustScore>(
  {
    plantId: { type: Schema.Types.ObjectId, ref: 'Plant', required: true, index: true },
    overallScore: { type: Number, required: true, min: 0, max: 100 },
    riskCategory: {
      type: String,
      enum: ['LOW_RISK', 'MODERATE_RISK', 'HIGH_RISK', 'CRITICAL_RISK'],
      required: true,
    },
    verificationConfidence: {
      type: String,
      enum: ['HIGH_IOT_VERIFIED', 'MODERATE_DOCUMENT_FIRST', 'LOW_INSUFFICIENT_EVIDENCE'],
      required: true,
    },
    confidenceNote: { type: String, required: true },
    breakdown: {
      telemetryIntegrity: { type: Number, required: true, min: 0, max: 25 },
      massBalanceConsistency: { type: Number, required: true, min: 0, max: 25 },
      documentCompliance: { type: Number, required: true, min: 0, max: 25 },
      capacityOperationalConsistency: { type: Number, required: true, min: 0, max: 15 },
      historicalVerification: { type: Number, required: true, min: 0, max: 10 },
    },
    calculatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const PlantTrustScore: Model<IPlantTrustScore> =
  mongoose.models.PlantTrustScore ||
  mongoose.model<IPlantTrustScore>('PlantTrustScore', PlantTrustScoreSchema);
