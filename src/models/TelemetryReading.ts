import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface ITelemetryReading extends Document {
  plantId: Types.ObjectId;
  deviceId: string;
  meterModel: string;
  timestamp: Date;
  voltageAvgV: number;
  currentAvgA: number;
  activePowerKw: number;
  cumulativeEnergyKwh: number;
  powerFactor: number;
  frequencyHz: number;
  machineRuntimeHours: number;
  machineState: 'RUNNING' | 'IDLE' | 'OFFLINE';
  qualityStatus: 'VALID' | 'DUPLICATE' | 'STALE' | 'MISSING_FIELDS';
  isSimulated: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const TelemetryReadingSchema = new Schema<ITelemetryReading>(
  {
    plantId: { type: Schema.Types.ObjectId, ref: 'Plant', required: true, index: true },
    deviceId: { type: String, required: true, trim: true, index: true },
    meterModel: { type: String, default: 'Selec MFM384' },
    timestamp: { type: Date, required: true, index: true },
    voltageAvgV: { type: Number, required: true, min: 0 },
    currentAvgA: { type: Number, required: true, min: 0 },
    activePowerKw: { type: Number, required: true, min: 0 },
    cumulativeEnergyKwh: { type: Number, required: true, min: 0 },
    powerFactor: { type: Number, required: true, min: 0, max: 1 },
    frequencyHz: { type: Number, default: 50.0 },
    machineRuntimeHours: { type: Number, required: true, min: 0 },
    machineState: { type: String, enum: ['RUNNING', 'IDLE', 'OFFLINE'], default: 'RUNNING' },
    qualityStatus: {
      type: String,
      enum: ['VALID', 'DUPLICATE', 'STALE', 'MISSING_FIELDS'],
      default: 'VALID',
    },
    isSimulated: { type: Boolean, default: true },
  },
  { timestamps: true }
);

TelemetryReadingSchema.index({ plantId: 1, timestamp: -1 });
TelemetryReadingSchema.index({ deviceId: 1, timestamp: 1 });

export const TelemetryReading: Model<ITelemetryReading> =
  mongoose.models.TelemetryReading ||
  mongoose.model<ITelemetryReading>('TelemetryReading', TelemetryReadingSchema);
