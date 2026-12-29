# EcoSadhana — IoT & Blockchain-Based EPR Verification Platform

> **Turning Waste Claims into Verifiable Proof.**  
> *From Waste Claims to Machine-Verified Recycling.*

[![Live MVP](https://img.shields.io/badge/Live%20MVP-eco--sadhana.vercel.app-07865B?style=for-the-badge&logo=vercel)](https://eco-sadhana.vercel.app/)
[![YouTube Demo](https://img.shields.io/badge/YouTube-Demo%20Video-FF0000?style=for-the-badge&logo=youtube)](https://youtu.be/HKJ8e8jA46Q)
[![Next.js](https://img.shields.io/badge/Next.js-16.5-000000?style=for-the-badge&logo=nextdotjs)](https://nextjs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=for-the-badge&logo=mongodb)](https://www.mongodb.com/)

---

## Problem Statement

India's Extended Producer Responsibility (EPR) system faces a critical gap between **certificates issued** and **recycling actually performed**:

| Metric | Real-World Evidence |
| :--- | :--- |
| **7 Lakh** | Fake plastic EPR certificates identified |
| **38×** | Fake certificates reported vs. recyclers' actual capacity |
| **₹355 Crore** | Cumulative penalties imposed on violators |
| **31 of 41** | Approved e-waste plants reportedly ghost operations across 4 states |

> **The Core Problem:** *India doesn't just have a recycling problem. It has a **proof** problem.*

---

## Solution Approach

**EcoSadhana** connects physical recycling evidence, machine-level electrical data, weighbridge records, and regulatory compliance documents before any EPR credit is issued.

### End-to-End Verification Workflow

```mermaid
flowchart LR
    A["IoT Meter<br/>(Selec MFM384, RS-485)"] --> D["Data Collection Layer<br/>(/api/telemetry/ingest)"]
    B["Weighbridge<br/>(Inbound / Outbound kg)"] --> D
    C["Compliance Docs<br/>(GST, E-Way Bill, CTO)"] --> D
    D --> E["Verification Engine<br/>(Mass Balance + 8 Anomaly Rules)"]
    E -->|"VERIFIED"| F["SHA-256 Hash-Ledger<br/>(Tamper-Evident Record)"]
    E -->|"NEEDS_REVIEW / REJECTED"| G["Auditor Triage<br/>(Anomaly Flags)"]
    F --> H["Platform-Verified<br/>Digital Credits"]
    H --> I["Brand / Producer / PIBO<br/>(Acquire & Retire)"]
```

---

## System Architecture

```mermaid
flowchart TD
    subgraph Sources["1. Multi-Source Data Collection"]
        S1["Selec MFM384 + RS-485 Wi-Fi Gateway"]
        S2["Industrial Weighbridge"]
        S3["GST Invoices, E-Way Bills & CTO"]
    end

    subgraph Ingestion["2. Data Processing & Storage (MongoDB)"]
        I1["TelemetryReading & GatewayDevice"]
        I2["VerificationBatch & WeighbridgeRecord"]
        I3["ComplianceDocument"]
    end

    subgraph Engines["3. Server-Side Verification Engines"]
        E1["Mass Balance Engine<br/>(Input = Output + Residue + Loss)"]
        E2["Anomaly Detection Engine<br/>(8 Explainable Rules)"]
        E3["Plant Trust Score Engine<br/>(0–100 Dynamic Score)"]
        E4["SHA-256 Hash-Ledger<br/>(Tamper-Evident Audit)"]
    end

    subgraph Portals["4. Role-Based Dashboards (RBAC)"]
        P1["Recycler / Facility Owner"]
        P2["Brand / Producer / PIBO"]
        P3["Auditor / Regulator"]
    end

    Sources --> Ingestion --> Engines --> Portals
```

---

## Key Features & Innovation

### 1. Dual Facility Verification Architecture
- **Large / Industrial Facilities (IoT-Enabled):** Captures Voltage, Current, Active Power (`kW`), Cumulative Energy (`kWh`), Power Factor, Frequency, and Machine Runtime from **Selec MFM384** meters via **RS-485 Modbus RTU** and Wi-Fi Gateway.
- **Small / MSME Recyclers (Document-First):** Onboards MSMEs without mandatory IoT hardware using GST Invoices, E-Way Bills, CPCB/SPCB Consent to Operate (CTO) validity, and batch Mass Balance — with transparent confidence differentiation and an upgrade path to IoT.

### 2. Plant Trust Score (0–100)
Every recycling plant receives a dynamic, explainable 5-factor Trust Score:

| Factor | Max Weight | What It Measures |
| :--- | :---: | :--- |
| **Telemetry Integrity** | `25 pts` | Valid MFM384 readings & gateway uptime (MSMEs capped transparently) |
| **Mass-Balance Consistency** | `25 pts` | Input vs. Output + Residue + Processing Loss reconciliation |
| **Document Compliance** | `25 pts` | Valid CTO, GST invoices, and E-Way Bills |
| **Capacity & Operational Consistency** | `15 pts` | Adherence to declared daily processing capacity & open anomalies |
| **Historical Verification** | `10 pts` | Ratio of verified batches over time |

- **Risk Categories:** `80–100` Low Risk · `60–79` Moderate Risk · `40–59` High Risk · `0–39` Critical Risk

### 3. Explainable Anomaly Detection (8 Rules)
1. `POWER_OUTPUT_MISMATCH` — Energy consumed vs. reported recycled output
2. `YIELD_ANOMALY` — Recycling yield outside expected operational bounds (`35%–95%`)
3. `CAPACITY_EXCEEDED` — Batch input exceeding declared daily plant capacity
4. `DUPLICATE_DOCUMENT` — Same GST / E-Way Bill reference reused across batches
5. `TELEMETRY_GAP` — Missing MFM384 meter readings during batch window
6. `STALE_GATEWAY` — RS-485 / Wi-Fi gateway stopped reporting
7. `MASS_BALANCE_MISMATCH` — Input weight does not reconcile with Output + Residue + Loss
8. `DOCUMENT_COMPLIANCE_ISSUE` — Expired CTO or rejected supporting documents

### 4. SHA-256 Hash-Ledger & Digital Credits
- Canonical verification records are hashed with **SHA-256** and chained to detect any post-verification tampering.
- **Prototype Credit Rule:** `1 Tonne Verified Net Recycled Output = 1 Platform-Verified Digital Credit` (demonstration record, not an official CPCB EPR certificate).
- Supports atomic credit **Minting**, **Transfer**, **Allocation**, and **Retirement**.

---

## Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS, Motion for React (MIT), Recharts, Lucide React |
| **Backend** | Next.js Route Handlers (TypeScript), Zod validation, `bcryptjs` + HMAC-SHA256 HTTP-only session cookies |
| **Database** | MongoDB Atlas / MongoDB with Mongoose ODM (13 schemas) |
| **IoT & Ledger** | Selec MFM384 (RS-485 Modbus RTU) ingestion API + Simulator, SHA-256 Hash-Ledger |

---

## Project Structure

```text
eco-sadhana/
├── public/images/                 # Self-hosted industrial & hardware photography
├── src/
│   ├── app/
│   │   ├── api/                   # REST endpoints (auth, plants, telemetry, batches, documents, credits, audits)
│   │   ├── dashboard/             # Overview dashboard (KPIs & Recharts)
│   │   ├── plants/                # Plant registration (IoT-enabled & Document-first MSME)
│   │   ├── batches/               # Weighbridge batch management & Mass Balance
│   │   ├── telemetry/             # Selec MFM384 IoT Telemetry Simulator & live log
│   │   ├── documents/             # GST, E-Way Bill & CTO upload & auditor review
│   │   ├── anomalies/             # 8-rule anomaly triage & resolution
│   │   ├── trust-score/           # Plant Trust Score (0–100) breakdown
│   │   ├── credits/               # Digital Credit Ledger & SHA-256 hash verification
│   │   ├── producer/              # Brand / Producer / PIBO EPR dashboard
│   │   ├── auditor/               # Auditor / Regulator dashboard & JSON export
│   │   ├── login/ & register/     # Role-based authentication
│   │   └── page.tsx               # Image-led Waste-Tech landing page
│   ├── components/                # AppShell, EcoLogo, VerificationPipelineAnimation, TrustScoreRing, MassBalanceVisualizer
│   ├── lib/
│   │   ├── engines/               # verificationEngine.ts, trustScoreEngine.ts, hashLedger.ts
│   │   ├── auth.ts & db.ts        # Session auth & MongoDB connection
│   │   └── ensureDemoUsers.ts     # Auto-provisioning for demo evaluation
│   ├── models/                    # 13 Mongoose schemas
│   └── scripts/seed.ts            # Idempotent demo dataset seeder
└── package.json
```

---

## Getting Started Locally

```bash
# 1. Clone the repository
git clone https://github.com/shubhsharma-0507/eco-sadhana.git
cd eco-sadhana

# 2. Install dependencies
npm install

# 3. Configure .env.local
# MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/eco-sadhana
# SESSION_SECRET=your-strong-random-secret

# 4. Seed realistic Indian recycling demo data (optional)
npm run seed

# 5. Start development server
npm run dev
```

---

## Team SADHANA — MIT Ujjain (UEC BuildFest 2027)

- **Labh Sharma** (Team Lead) — [GitHub](https://github.com/shubhsharma-0507)
- **Shubh Sharma** — [GitHub](https://github.com/shubhsharma-0507)
- **Sneha Patidar** — [GitHub](https://github.com/Snehapatidar2207)
- **Radhika Bhati** — [GitHub](https://github.com/Radhika0223)

---

## Prototype Disclaimer

- When no physical Selec MFM384 / RS-485 gateway is connected, the built-in **IoT Telemetry Simulator** (`/telemetry`) submits realistic meter payloads through the same `/api/telemetry/ingest` endpoint.
- When no `BLOCKCHAIN_RPC_URL` is configured, batch verification hashes operate in **Local SHA-256 Hash-Ledger** mode.
- **Platform-Verified Digital Credits** are demonstration records and not official CPCB EPR certificates.
