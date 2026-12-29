import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface IWeighbridgeRecord extends Document {
  plantId: Types.ObjectId;
  batchCode: string;
  vehicleNumber: string;
  transactionRef: string;
  grossWeightKg: number;
  tareWeightKg: number;
  netWeightKg: number;
  direction: 'INBOUND' | 'OUTBOUND';
  recordedAt: Date;
  isSimulated: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const WeighbridgeRecordSchema = new Schema<IWeighbridgeRecord>(
  {
    plantId: { type: Schema.Types.ObjectId, ref: 'Plant', required: true, index: true },
    batchCode: { type: String, required: true, trim: true, index: true },
    vehicleNumber: { type: String, required: true, trim: true },
    transactionRef: { type: String, required: true, trim: true },
    grossWeightKg: { type: Number, required: true, min: 0 },
    tareWeightKg: { type: Number, required: true, min: 0 },
    netWeightKg: { type: Number, required: true, min: 0 },
    direction: { type: String, enum: ['INBOUND', 'OUTBOUND'], required: true },
    recordedAt: { type: Date, required: true },
    isSimulated: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const WeighbridgeRecord: Model<IWeighbridgeRecord> =
  mongoose.models.WeighbridgeRecord ||
  mongoose.model<IWeighbridgeRecord>('WeighbridgeRecord', WeighbridgeRecordSchema);
