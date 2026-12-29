import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface IGatewayDevice extends Document {
  deviceId: string;
  plantId: Types.ObjectId;
  meterModel: string;
  protocol: 'MODBUS_RTU_RS485';
  apiKeyHash: string;
  apiKeyPrefix: string;
  status: 'ONLINE' | 'OFFLINE' | 'STALE';
  lastHeartbeatAt: Date;
  firmwareVersion: string;
  isSimulated: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const GatewayDeviceSchema = new Schema<IGatewayDevice>(
  {
    deviceId: { type: String, required: true, unique: true, trim: true, index: true },
    plantId: { type: Schema.Types.ObjectId, ref: 'Plant', required: true, index: true },
    meterModel: { type: String, default: 'Selec MFM384' },
    protocol: { type: String, enum: ['MODBUS_RTU_RS485'], default: 'MODBUS_RTU_RS485' },
    apiKeyHash: { type: String, required: true },
    apiKeyPrefix: { type: String, required: true },
    status: { type: String, enum: ['ONLINE', 'OFFLINE', 'STALE'], default: 'ONLINE' },
    lastHeartbeatAt: { type: Date, default: Date.now },
    firmwareVersion: { type: String, default: 'v2.4.1-modbus' },
    isSimulated: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const GatewayDevice: Model<IGatewayDevice> =
  mongoose.models.GatewayDevice || mongoose.model<IGatewayDevice>('GatewayDevice', GatewayDeviceSchema);
