import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { connectDB } from '../lib/db';
import {
  User,
  Plant,
  Producer,
  GatewayDevice,
  TelemetryReading,
  WeighbridgeRecord,
  VerificationBatch,
  ComplianceDocument,
  Anomaly,
  PlantTrustScore,
  EprCredit,
  CreditTransaction,
  AuditLog,
} from '../models';
import { runBatchVerification } from '../lib/engines/verificationEngine';
import { calculatePlantTrustScore } from '../lib/engines/trustScoreEngine';
import { computeSha256 } from '../lib/engines/hashLedger';

async function seed() {
  console.log('Connecting to MongoDB...');
  await connectDB();

  console.log('Clearing previous demo records (idempotent seed)...');
  await Promise.all([
    User.deleteMany({ isDemo: true }),
    Plant.deleteMany({ isDemo: true }),
    Producer.deleteMany({ isDemo: true }),
    GatewayDevice.deleteMany({ isSimulated: true }),
    TelemetryReading.deleteMany({ isSimulated: true }),
    WeighbridgeRecord.deleteMany({ isSimulated: true }),
    VerificationBatch.deleteMany({ isDemo: true }),
    ComplianceDocument.deleteMany({ isDemo: true }),
    Anomaly.deleteMany({ isDemo: true }),
    EprCredit.deleteMany({ isDemo: true }),
    CreditTransaction.deleteMany({ isDemo: true }),
    AuditLog.deleteMany({ isDemo: true }),
  ]);

  const demoPasswordHash = await bcrypt.hash('Demo@1234', 10);

  // 1. Demo Users
  const recyclerUser = await User.create({
    name: 'Rajesh Sharma',
    email: 'recycler@ecosadhana.in',
    passwordHash: demoPasswordHash,
    role: 'RECYCLER',
    organizationName: 'GreenCycle Polymers Pvt Ltd',
    phone: '+91 98201 11223',
    isDemo: true,
  });

  const producerUser = await User.create({
    name: 'Ananya Deshmukh',
    email: 'producer@ecosadhana.in',
    passwordHash: demoPasswordHash,
    role: 'PRODUCER',
    organizationName: 'Bharat Beverages Ltd',
    phone: '+91 98201 44556',
    isDemo: true,
  });

  const auditorUser = await User.create({
    name: 'Vikramaditya Nair',
    email: 'auditor@ecosadhana.in',
    passwordHash: demoPasswordHash,
    role: 'AUDITOR',
    organizationName: 'CPCB / Independent EPR Audit Panel',
    phone: '+91 98111 77889',
    isDemo: true,
  });

  // 2. Producer Profile
  await Producer.create({
    userId: producerUser._id,
    companyName: 'Bharat Beverages Ltd',
    brandName: 'Bharat Aqua & Juices',
    gstin: '27AAACB1234F1Z5',
    eprRegistrationNo: 'CPCB-PIBO-MH-2025-0842',
    category: 'BRAND_OWNER',
    materialCategory: 'Rigid & Flexible Plastic Packaging',
    annualTargetCredits: 120,
    fulfilledCredits: 12.5,
    retiredCredits: 5.0,
    complianceYear: 'FY 2025-26',
    isDemo: true,
  });

  // 3. Plants (2 Large IoT-enabled, 2 Small Document-first MSME)
  const plant1 = await Plant.create({
    plantCode: 'PLT-MH-101',
    name: 'GreenCycle Polymers — Pune Unit I',
    ownerId: recyclerUser._id,
    ownerName: recyclerUser.name,
    location: { city: 'Pune', state: 'Maharashtra', address: 'Plot E-42, Chakan MIDC Phase II' },
    recyclerCategory: 'LARGE_INDUSTRIAL',
    verificationType: 'IOT_ENABLED',
    materialTypes: ['PET', 'HDPE', 'PP'],
    declaredCapacityKgPerDay: 15000,
    cpcbRegistrationNo: 'CPCB-PWM-MH-2024-0192',
    spcbRegistrationNo: 'MPCB-RO-PUNE-8821',
    ctoStatus: 'VALID',
    ctoValidUntil: new Date('2027-09-30'),
    registrationStatus: 'VERIFIED',
    isDemo: true,
  });

  const plant2 = await Plant.create({
    plantCode: 'PLT-GJ-102',
    name: 'Narmada Circular Plastics — Ahmedabad',
    ownerId: recyclerUser._id,
    ownerName: recyclerUser.name,
    location: { city: 'Ahmedabad', state: 'Gujarat', address: 'GIDC Vatva, Phase IV, Plot 118' },
    recyclerCategory: 'LARGE_INDUSTRIAL',
    verificationType: 'IOT_ENABLED',
    materialTypes: ['LDPE', 'MLP', 'PP'],
    declaredCapacityKgPerDay: 12000,
    cpcbRegistrationNo: 'CPCB-PWM-GJ-2024-0411',
    spcbRegistrationNo: 'GPCB-AMD-4410',
    ctoStatus: 'VALID',
    ctoValidUntil: new Date('2027-03-31'),
    registrationStatus: 'VERIFIED',
    isDemo: true,
  });

  const plant3 = await Plant.create({
    plantCode: 'PLT-GJ-201',
    name: 'Shree Ganesh Poly Recyclers (MSME)',
    ownerId: recyclerUser._id,
    ownerName: recyclerUser.name,
    location: { city: 'Surat', state: 'Gujarat', address: 'Sachin GIDC, Shed 14' },
    recyclerCategory: 'SMALL_MSME',
    verificationType: 'DOCUMENT_FIRST',
    materialTypes: ['PP', 'HDPE'],
    declaredCapacityKgPerDay: 3500,
    cpcbRegistrationNo: 'CPCB-MSME-GJ-2024-0912',
    ctoStatus: 'VALID',
    ctoValidUntil: new Date('2026-12-31'),
    registrationStatus: 'PARTIALLY_VERIFIED',
    isDemo: true,
  });

  const plant4 = await Plant.create({
    plantCode: 'PLT-TN-202',
    name: 'Kaveri MSME Plastics — Coimbatore',
    ownerId: recyclerUser._id,
    ownerName: recyclerUser.name,
    location: { city: 'Coimbatore', state: 'Tamil Nadu', address: 'SIDCO Industrial Estate, Kurichi' },
    recyclerCategory: 'SMALL_MSME',
    verificationType: 'DOCUMENT_FIRST',
    materialTypes: ['PET', 'LDPE'],
    declaredCapacityKgPerDay: 2800,
    cpcbRegistrationNo: 'CPCB-MSME-TN-2023-0318',
    ctoStatus: 'EXPIRED',
    ctoValidUntil: new Date('2025-11-30'),
    registrationStatus: 'PENDING_REVIEW',
    isDemo: true,
  });

  // 4. Gateway Devices for IoT Plants
  const gw1KeyHash = crypto.createHash('sha256').update('eco_gw_demo_pune_key').digest('hex');
  await GatewayDevice.create({
    deviceId: 'MFM384-GW-PLT-MH-101',
    plantId: plant1._id,
    meterModel: 'Selec MFM384',
    protocol: 'MODBUS_RTU_RS485',
    apiKeyHash: gw1KeyHash,
    apiKeyPrefix: 'eco_gw_demo_pu',
    status: 'ONLINE',
    lastHeartbeatAt: new Date(),
    isSimulated: true,
  });

  const gw2KeyHash = crypto.createHash('sha256').update('eco_gw_demo_ahm_key').digest('hex');
  await GatewayDevice.create({
    deviceId: 'MFM384-GW-PLT-GJ-102',
    plantId: plant2._id,
    meterModel: 'Selec MFM384',
    protocol: 'MODBUS_RTU_RS485',
    apiKeyHash: gw2KeyHash,
    apiKeyPrefix: 'eco_gw_demo_ah',
    status: 'ONLINE',
    lastHeartbeatAt: new Date(),
    isSimulated: true,
  });

  // 5. Realistic MFM384 Telemetry Readings
  const now = Date.now();
  const telemetryDocs = [];
  for (let i = 0; i < 8; i++) {
    const ts = new Date(now - (7 - i) * 30 * 60 * 1000);
    telemetryDocs.push({
      plantId: plant1._id,
      deviceId: 'MFM384-GW-PLT-MH-101',
      meterModel: 'Selec MFM384',
      timestamp: ts,
      voltageAvgV: 414 + (i % 3) * 1.5,
      currentAvgA: 82 + i * 1.2,
      activePowerKw: 54.5 + (i % 4) * 2.1,
      cumulativeEnergyKwh: 14200 + i * 28.5,
      powerFactor: 0.94,
      frequencyHz: 50.02,
      machineRuntimeHours: 1240 + i * 0.5,
      machineState: 'RUNNING',
      qualityStatus: 'VALID',
      isSimulated: true,
    });
    telemetryDocs.push({
      plantId: plant2._id,
      deviceId: 'MFM384-GW-PLT-GJ-102',
      meterModel: 'Selec MFM384',
      timestamp: ts,
      voltageAvgV: 412 + (i % 2) * 2,
      currentAvgA: 68 + i * 0.8,
      activePowerKw: 44.2 + (i % 3) * 1.8,
      cumulativeEnergyKwh: 9850 + i * 22.0,
      powerFactor: 0.92,
      frequencyHz: 49.98,
      machineRuntimeHours: 980 + i * 0.5,
      machineState: 'RUNNING',
      qualityStatus: 'VALID',
      isSimulated: true,
    });
  }
  await TelemetryReading.insertMany(telemetryDocs);

  // 6. Batches (Verified, MSME Document-first, and Anomalous)
  const batch1 = await VerificationBatch.create({
    batchCode: 'BCH-MH-2026-001',
    plantId: plant1._id,
    materialCategory: 'PET Flakes',
    inputWeightKg: 8000,
    outputWeightKg: 6800,
    residueWeightKg: 900,
    processingLossKg: 300,
    vehicleRef: 'MH-12-PQ-4421',
    transactionRef: 'WB-PNQ-90812',
    inboundTimestamp: new Date(now - 86400000 * 3),
    outboundTimestamp: new Date(now - 86400000 * 2),
    energyConsumedKwh: 1420,
    machineRuntimeHours: 14.5,
    verificationMode: 'IOT_ENABLED',
    isDemo: true,
  });

  const batch2 = await VerificationBatch.create({
    batchCode: 'BCH-GJ-2026-002',
    plantId: plant2._id,
    materialCategory: 'HDPE Granules',
    inputWeightKg: 6000,
    outputWeightKg: 5100,
    residueWeightKg: 700,
    processingLossKg: 200,
    vehicleRef: 'GJ-01-XY-7820',
    transactionRef: 'WB-AMD-55210',
    inboundTimestamp: new Date(now - 86400000 * 2),
    outboundTimestamp: new Date(now - 86400000 * 1),
    energyConsumedKwh: 1120,
    machineRuntimeHours: 11.0,
    verificationMode: 'IOT_ENABLED',
    isDemo: true,
  });

  // Anomalous batch: Power-Output Mismatch + Mass Balance Mismatch
  const batch3 = await VerificationBatch.create({
    batchCode: 'BCH-MH-2026-003',
    plantId: plant1._id,
    materialCategory: 'PP Regrind',
    inputWeightKg: 5000,
    outputWeightKg: 4900,
    residueWeightKg: 50,
    processingLossKg: 10,
    vehicleRef: 'MH-14-AB-1190',
    transactionRef: 'WB-PNQ-90899',
    inboundTimestamp: new Date(now - 86400000),
    outboundTimestamp: new Date(now - 3600000 * 6),
    energyConsumedKwh: 12, // Suspiciously low for 4900kg
    machineRuntimeHours: 0.5,
    verificationMode: 'IOT_ENABLED',
    isDemo: true,
  });

  // MSME Document-First Batch
  const batch4 = await VerificationBatch.create({
    batchCode: 'BCH-MSME-2026-004',
    plantId: plant3._id,
    materialCategory: 'PP Granules',
    inputWeightKg: 2500,
    outputWeightKg: 2100,
    residueWeightKg: 300,
    processingLossKg: 100,
    vehicleRef: 'GJ-05-TT-3319',
    transactionRef: 'WB-SRT-11042',
    inboundTimestamp: new Date(now - 86400000 * 2),
    outboundTimestamp: new Date(now - 86400000),
    energyConsumedKwh: 0,
    machineRuntimeHours: 0,
    verificationMode: 'DOCUMENT_FIRST',
    isDemo: true,
  });

  // 7. Compliance Documents
  await ComplianceDocument.insertMany([
    {
      plantId: plant1._id,
      batchId: batch1._id,
      documentType: 'GST_INVOICE',
      referenceNumber: 'INV-MH-2026-8841',
      fileName: 'gst_invoice_8841.pdf',
      fileSizeBytes: 245120,
      mimeType: 'application/pdf',
      declaredWeightKg: 8000,
      issueDate: new Date(now - 86400000 * 3),
      status: 'VERIFIED',
      verificationMethod: 'DEMO_VERIFIED',
      isDemo: true,
    },
    {
      plantId: plant1._id,
      batchId: batch1._id,
      documentType: 'EWAY_BILL',
      referenceNumber: 'EWB-271009941281',
      fileName: 'eway_bill_271009941281.pdf',
      fileSizeBytes: 184320,
      mimeType: 'application/pdf',
      declaredWeightKg: 8000,
      issueDate: new Date(now - 86400000 * 3),
      status: 'VERIFIED',
      verificationMethod: 'DEMO_VERIFIED',
      isDemo: true,
    },
    {
      plantId: plant3._id,
      batchId: batch4._id,
      documentType: 'GST_INVOICE',
      referenceNumber: 'INV-GJ-2026-3102',
      fileName: 'msme_gst_3102.pdf',
      fileSizeBytes: 192000,
      mimeType: 'application/pdf',
      declaredWeightKg: 2500,
      issueDate: new Date(now - 86400000 * 2),
      status: 'VERIFIED',
      verificationMethod: 'MANUAL_REVIEW',
      isDemo: true,
    },
    {
      plantId: plant4._id,
      documentType: 'CTO_CERTIFICATE',
      referenceNumber: 'TNPCB-CTO-2023-991',
      fileName: 'kaveri_cto_expired.pdf',
      fileSizeBytes: 412000,
      mimeType: 'application/pdf',
      issueDate: new Date('2023-11-30'),
      expiryDate: new Date('2025-11-30'),
      status: 'EXPIRED',
      verificationMethod: 'MANUAL_REVIEW',
      isDemo: true,
    },
  ]);

  // Run verification engine on batches
  await runBatchVerification(batch1._id.toString());
  await runBatchVerification(batch2._id.toString());
  await runBatchVerification(batch3._id.toString());
  await runBatchVerification(batch4._id.toString());

  await calculatePlantTrustScore(plant4._id.toString());

  // 8. Mint & Transfer Demo Credits for Batch 1 & Batch 2
  const verifiedBatch1 = await VerificationBatch.findById(batch1._id);
  if (verifiedBatch1 && verifiedBatch1.verificationStatus === 'VERIFIED') {
    const cr1 = await EprCredit.create({
      creditCode: 'ECO-CR-100001',
      batchId: verifiedBatch1._id,
      plantId: plant1._id,
      recyclerUserId: recyclerUser._id,
      currentOwnerId: producerUser._id,
      currentOwnerRole: 'PRODUCER',
      materialCategory: verifiedBatch1.materialCategory,
      totalCredits: 6.8,
      availableCredits: 1.8,
      allocatedCredits: 5.0,
      retiredCredits: 0,
      status: 'PARTIALLY_ALLOCATED',
      verificationHash: verifiedBatch1.verificationHash || computeSha256('ECO-CR-100001'),
      isDemo: true,
    });

    await CreditTransaction.create({
      transactionCode: 'TX-MINT-100001',
      creditId: cr1._id,
      action: 'MINT',
      toUserId: recyclerUser._id,
      quantity: 6.8,
      notes: 'Minted 6.8 Platform-Verified Digital Credits from BCH-MH-2026-001',
      txHash: computeSha256('TX-MINT-100001'),
      ledgerMode: 'LOCAL_HASH_LEDGER',
      isDemo: true,
    });

    await CreditTransaction.create({
      transactionCode: 'TX-TRF-100002',
      creditId: cr1._id,
      action: 'TRANSFER',
      fromUserId: recyclerUser._id,
      toUserId: producerUser._id,
      quantity: 5.0,
      notes: 'Transferred 5.0 credits to Bharat Beverages Ltd',
      txHash: computeSha256('TX-TRF-100002'),
      ledgerMode: 'LOCAL_HASH_LEDGER',
      isDemo: true,
    });
  }

  const verifiedBatch2 = await VerificationBatch.findById(batch2._id);
  if (verifiedBatch2 && verifiedBatch2.verificationStatus === 'VERIFIED') {
    const cr2 = await EprCredit.create({
      creditCode: 'ECO-CR-100002',
      batchId: verifiedBatch2._id,
      plantId: plant2._id,
      recyclerUserId: recyclerUser._id,
      currentOwnerId: recyclerUser._id,
      currentOwnerRole: 'RECYCLER',
      materialCategory: verifiedBatch2.materialCategory,
      totalCredits: 5.1,
      availableCredits: 5.1,
      allocatedCredits: 0,
      retiredCredits: 0,
      status: 'AVAILABLE',
      verificationHash: verifiedBatch2.verificationHash || computeSha256('ECO-CR-100002'),
      isDemo: true,
    });

    await CreditTransaction.create({
      transactionCode: 'TX-MINT-100003',
      creditId: cr2._id,
      action: 'MINT',
      toUserId: recyclerUser._id,
      quantity: 5.1,
      notes: 'Minted 5.1 Platform-Verified Digital Credits from BCH-GJ-2026-002',
      txHash: computeSha256('TX-MINT-100003'),
      ledgerMode: 'LOCAL_HASH_LEDGER',
      isDemo: true,
    });
  }

  await AuditLog.create({
    actorId: auditorUser._id,
    actorRole: 'AUDITOR',
    action: 'DEMO_SEED_COMPLETED',
    entityType: 'System',
    entityId: 'seed-v1',
    summary: 'Seeded realistic Indian recycling industry demo dataset (4 plants, 4 batches, MFM384 telemetry, credits).',
    isDemo: true,
  });

  console.log('Seed completed successfully!');
  console.log('Demo Accounts (Password: Demo@1234):');
  console.log('  Recycler: recycler@ecosadhana.in');
  console.log('  Producer: producer@ecosadhana.in');
  console.log('  Auditor:  auditor@ecosadhana.in');
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
