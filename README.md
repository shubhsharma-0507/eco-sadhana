# EcoSadhana — IoT & Blockchain-Based EPR Verification Platform

> **From Waste Claims to Machine-Verified Recycling.**

EcoSadhana is an industrial IoT, Mass Balance, and cryptographic audit platform built to bring transparency and accountability to India's **Extended Producer Responsibility (EPR)** ecosystem. It cross-verifies industrial electricity telemetry (**Selec MFM384** via RS-485 Modbus RTU), weighbridge input/output weights, regulatory compliance documents (GST, E-Way Bills, CPCB/SPCB CTO), and **SHA-256** tamper-evident audit records.

---

## Key Features

- **Dual Facility Verification Architecture**
  - **Large / Industrial Facilities (IoT-Enabled):** Real-time Selec MFM384 energy telemetry (`kW`, `kWh`, Voltage, Current, Power Factor, Machine Runtime) via RS-485 → Wi-Fi Gateway → `/api/telemetry/ingest`.
  - **Small / MSME Recyclers (Document-First):** GST Invoices, E-Way Bills, CPCB/SPCB CTO validity, and batch Mass Balance with transparent confidence scoring and a clear upgrade path to IoT.
- **Automated Mass Balance & Anomaly Detection**
  - Reconciles `Input Weight = Output Weight + Residue + Processing Loss` and computes Recycling Yield (%).
  - Flags explainable anomalies: `POWER_OUTPUT_MISMATCH`, `MASS_BALANCE_MISMATCH`, `YIELD_ANOMALY`, `CAPACITY_EXCEEDED`, `DUPLICATE_DOCUMENT`, `TELEMETRY_GAP`, and `DOCUMENT_COMPLIANCE_ISSUE`.
- **Dynamic Plant Trust Score (0–100)**
  - 5-factor weighted scoring across Telemetry Integrity, Mass Balance Consistency, Document Compliance, Capacity & Operational Consistency, and Historical Verification.
- **SHA-256 Hash-Ledger & Platform-Verified Digital Credits**
  - Canonical batch verification records hashed with SHA-256 for tamper detection.
  - Supports credit minting (1 Tonne Verified Net Recycled Output = 1 Platform-Verified Digital Credit), atomic transfers, allocation, and retirement.
- **Role-Based Dashboards (RBAC)**
  - **Recycler / Facility Owner:** Plant registration, weighbridge batches, IoT telemetry simulator, and credit minting.
  - **Brand / Producer / PIBO:** Annual EPR target tracking, credit acquisition, and retirement.
  - **Auditor / Regulator:** Anomaly triage, document review, SHA-256 hash verification, and exportable JSON audit reports.

---

## Tech Stack

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS, Motion for React, Recharts, Lucide React
- **Backend:** Next.js Route Handlers, Zod validation, `bcryptjs` + HMAC-SHA256 HTTP-only session cookies
- **Database:** MongoDB Atlas / MongoDB with Mongoose ODM

---

## Getting Started

### 1. Clone & Install
```bash
git clone https://github.com/shubhsharma-0507/eco-sadhana.git
cd eco-sadhana
npm install
```

### 2. Configure Environment Variables
Create a `.env.local` file in the root directory:
```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/eco-sadhana
SESSION_SECRET=your-strong-random-session-secret
```

### 3. Seed Demo Dataset (Optional)
```bash
npm run seed
```

### 4. Run Locally
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Prototype / Demo Mode Notice

- When no physical Selec MFM384 / RS-485 gateway is connected, the built-in **IoT Telemetry Simulator** (`/telemetry`) submits realistic meter payloads through the same `/api/telemetry/ingest` endpoint.
- When no `BLOCKCHAIN_RPC_URL` is configured, batch verification hashes operate in **Local SHA-256 Hash-Ledger** mode.
- **Platform-Verified Digital Credits** are platform demonstration records and are not official CPCB EPR certificates.
