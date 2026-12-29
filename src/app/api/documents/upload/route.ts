import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { ComplianceDocument, Plant, Anomaly, AuditLog } from '@/models';

const UploadDocSchema = z.object({
  plantId: z.string().min(1),
  batchId: z.string().optional(),
  documentType: z.enum(['GST_INVOICE', 'EWAY_BILL', 'CTO_CERTIFICATE', 'CPCB_REGISTRATION']),
  referenceNumber: z.string().min(3).max(80),
  fileName: z.string().min(1).max(200),
  fileSizeBytes: z.number().min(1).max(5 * 1024 * 1024),
  mimeType: z.enum(['application/pdf', 'image/png', 'image/jpeg', 'image/webp', 'text/plain']),
  fileDataUrl: z.string().optional(),
  declaredWeightKg: z.number().min(0).optional(),
  issueDate: z.string(),
  expiryDate: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (session.role !== 'RECYCLER' && session.role !== 'AUDITOR') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const parsed = UploadDocSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid document payload', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    await connectDB();

    const plant = await Plant.findById(parsed.data.plantId);
    if (!plant) {
      return NextResponse.json({ error: 'Plant not found' }, { status: 404 });
    }
    if (session.role === 'RECYCLER' && plant.ownerId.toString() !== session.userId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const duplicate = await ComplianceDocument.findOne({
      referenceNumber: parsed.data.referenceNumber.trim(),
      documentType: parsed.data.documentType,
    });

    const isExpired = parsed.data.expiryDate ? new Date(parsed.data.expiryDate) < new Date() : false;
    const status = isExpired ? 'EXPIRED' : duplicate ? 'NEEDS_REVIEW' : 'PENDING';

    const doc = await ComplianceDocument.create({
      plantId: plant._id,
      batchId: parsed.data.batchId || undefined,
      documentType: parsed.data.documentType,
      referenceNumber: parsed.data.referenceNumber.trim(),
      fileName: parsed.data.fileName,
      fileSizeBytes: parsed.data.fileSizeBytes,
      mimeType: parsed.data.mimeType,
      fileDataUrl: parsed.data.fileDataUrl,
      declaredWeightKg: parsed.data.declaredWeightKg,
      issueDate: new Date(parsed.data.issueDate),
      expiryDate: parsed.data.expiryDate ? new Date(parsed.data.expiryDate) : undefined,
      status,
      verificationMethod: 'PENDING_INTEGRATION',
      isDemo: false,
    });

    if (duplicate) {
      await Anomaly.create({
        code: 'DUPLICATE_DOCUMENT',
        severity: 'HIGH',
        description: `Duplicate ${parsed.data.documentType} reference number (${parsed.data.referenceNumber}) detected.`,
        plantId: plant._id,
        batchId: parsed.data.batchId || undefined,
        detectedAt: new Date(),
        suggestedAction: 'Verify original GST/E-Way Bill copy and confirm no double-counting across batches.',
        reviewStatus: 'OPEN',
        isDemo: false,
      });
    }

    await AuditLog.create({
      actorId: session.userId,
      actorRole: session.role,
      action: 'DOCUMENT_UPLOADED',
      entityType: 'ComplianceDocument',
      entityId: doc._id.toString(),
      summary: `Uploaded ${doc.documentType} (${doc.referenceNumber}) for ${plant.name}`,
      isDemo: false,
    });

    return NextResponse.json({ document: doc, duplicateDetected: Boolean(duplicate) }, { status: 201 });
  } catch (error) {
    console.error('POST /api/documents/upload error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
