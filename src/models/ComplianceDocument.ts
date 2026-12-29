import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface IComplianceDocument extends Document {
  plantId: Types.ObjectId;
  batchId?: Types.ObjectId;
  documentType: 'GST_INVOICE' | 'EWAY_BILL' | 'CTO_CERTIFICATE' | 'CPCB_REGISTRATION';
  referenceNumber: string;
  fileName: string;
  fileSizeBytes: number;
  mimeType: string;
  fileDataUrl?: string;
  declaredWeightKg?: number;
  issueDate: Date;
  expiryDate?: Date;
  status: 'VERIFIED' | 'PENDING' | 'REJECTED' | 'EXPIRED' | 'NEEDS_REVIEW';
  verificationMethod: 'MANUAL_REVIEW' | 'DEMO_VERIFIED' | 'PENDING_INTEGRATION';
  reviewerId?: Types.ObjectId;
  reviewerNotes?: string;
  reviewedAt?: Date;
  isDemo: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ComplianceDocumentSchema = new Schema<IComplianceDocument>(
  {
    plantId: { type: Schema.Types.ObjectId, ref: 'Plant', required: true, index: true },
    batchId: { type: Schema.Types.ObjectId, ref: 'VerificationBatch', index: true },
    documentType: {
      type: String,
      enum: ['GST_INVOICE', 'EWAY_BILL', 'CTO_CERTIFICATE', 'CPCB_REGISTRATION'],
      required: true,
      index: true,
    },
    referenceNumber: { type: String, required: true, trim: true, index: true },
    fileName: { type: String, required: true, trim: true },
    fileSizeBytes: { type: Number, required: true, min: 1 },
    mimeType: { type: String, required: true },
    fileDataUrl: { type: String },
    declaredWeightKg: { type: Number, min: 0 },
    issueDate: { type: Date, required: true },
    expiryDate: { type: Date },
    status: {
      type: String,
      enum: ['VERIFIED', 'PENDING', 'REJECTED', 'EXPIRED', 'NEEDS_REVIEW'],
      default: 'PENDING',
      index: true,
    },
    verificationMethod: {
      type: String,
      enum: ['MANUAL_REVIEW', 'DEMO_VERIFIED', 'PENDING_INTEGRATION'],
      default: 'PENDING_INTEGRATION',
    },
    reviewerId: { type: Schema.Types.ObjectId, ref: 'User' },
    reviewerNotes: { type: String, trim: true },
    reviewedAt: { type: Date },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const ComplianceDocument: Model<IComplianceDocument> =
  mongoose.models.ComplianceDocument ||
  mongoose.model<IComplianceDocument>('ComplianceDocument', ComplianceDocumentSchema);
