import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface ICreditTransaction extends Document {
  transactionCode: string;
  creditId: Types.ObjectId;
  action: 'MINT' | 'TRANSFER' | 'ALLOCATE' | 'RETIRE';
  fromUserId?: Types.ObjectId;
  toUserId?: Types.ObjectId;
  quantity: number;
  notes?: string;
  txHash: string;
  ledgerMode: 'LOCAL_HASH_LEDGER' | 'ON_CHAIN';
  blockchainTxRef?: string;
  isDemo: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const CreditTransactionSchema = new Schema<ICreditTransaction>(
  {
    transactionCode: { type: String, required: true, unique: true, trim: true, index: true },
    creditId: { type: Schema.Types.ObjectId, ref: 'EprCredit', required: true, index: true },
    action: { type: String, enum: ['MINT', 'TRANSFER', 'ALLOCATE', 'RETIRE'], required: true, index: true },
    fromUserId: { type: Schema.Types.ObjectId, ref: 'User' },
    toUserId: { type: Schema.Types.ObjectId, ref: 'User' },
    quantity: { type: Number, required: true, min: 0.01 },
    notes: { type: String },
    txHash: { type: String, required: true },
    ledgerMode: { type: String, enum: ['LOCAL_HASH_LEDGER', 'ON_CHAIN'], default: 'LOCAL_HASH_LEDGER' },
    blockchainTxRef: { type: String },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const CreditTransaction: Model<ICreditTransaction> =
  mongoose.models.CreditTransaction ||
  mongoose.model<ICreditTransaction>('CreditTransaction', CreditTransactionSchema);
