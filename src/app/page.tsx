'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { EcoLogo } from '@/components/EcoLogo';
import { VerificationPipelineAnimation } from '@/components/VerificationPipelineAnimation';
import { TrustScoreRing } from '@/components/TrustScoreRing';
import { MassBalanceVisualizer } from '@/components/MassBalanceVisualizer';
import {
  ArrowRight,
  Factory,
  Building2,
  ClipboardCheck,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Hash,
} from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F7F9F5] text-[#18251F]">
      {/* Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-[#E5EAE5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <EcoLogo className="w-8 h-8" />
            <div>
              <span className="font-bold text-lg tracking-tight text-[#123D2B]">EcoSadhana</span>
              <span className="hidden sm:inline-block ml-2 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#F7F9F5] text-[#07865B] border border-[#E5EAE5]">
                EPR Verification
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a href="#how-it-works" className="hover:text-[#07865B] transition-colors">
              How It Works
            </a>
            <a href="#hardware" className="hover:text-[#07865B] transition-colors">
              IoT Hardware
            </a>
            <a href="#verification" className="hover:text-[#07865B] transition-colors">
              Mass Balance & Trust
            </a>
            <a href="#ecosystem" className="hover:text-[#07865B] transition-colors">
              Ecosystem
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="px-4 py-2 text-sm font-semibold text-[#18251F] hover:text-[#07865B]"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="px-4 py-2 text-sm font-semibold bg-[#07865B] text-white rounded-lg hover:bg-[#123D2B] transition-colors"
            >
              Explore Platform
            </Link>
          </div>
        </div>
      </header>

      {/* Large Image-Led Hero Section */}
      <section className="relative overflow-hidden bg-[#123D2B] text-white">
        <motion.div
          initial={{ scale: 1.08 }}
          animate={{ scale: 1 }}
          transition={{ duration: 8, ease: 'easeOut' }}
          className="absolute inset-0"
        >
          <img
            src="/images/hero-recycling-plant.jpg"
            alt="Industrial plastic recycling facility and sorting conveyor"
            className="w-full h-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#123D2B]/95 via-[#123D2B]/80 to-[#123D2B]/55" />
        </motion.div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28 grid lg:grid-cols-12 gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[#B7E36A] text-xs font-semibold">
              Industrial IoT & EPR Verification Technology
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-tight">
              Turning Waste Claims into{' '}
              <span className="text-[#B7E36A]">Verified Recycling.</span>
            </h1>
            <p className="text-base sm:text-lg text-slate-200 max-w-2xl leading-relaxed">
              EcoSadhana connects physical waste processing, Selec MFM384 electricity telemetry,
              industrial weighbridge Mass Balance, and SHA-256 tamper-evident audit records to verify
              India&apos;s Extended Producer Responsibility (EPR) ecosystem.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#B7E36A] text-[#123D2B] font-bold rounded-lg hover:bg-lime-300 transition-colors"
              >
                Explore Platform
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-white/10 text-white font-semibold rounded-lg border border-white/25 hover:bg-white/20 transition-colors"
              >
                How It Works
              </a>
            </div>
          </motion.div>

          {/* Floating Data Panels */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="lg:col-span-5 space-y-3"
          >
            <div className="p-4 rounded-xl bg-white/95 text-[#18251F] shadow-lg border border-white/40 backdrop-blur">
              <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
                <span>DEMO TELEMETRY • SELEC MFM384</span>
                <span className="text-[#07865B] font-semibold">● ONLINE</span>
              </div>
              <div className="mt-2 grid grid-cols-3 gap-3">
                <div>
                  <div className="text-[11px] text-slate-500">Waste Input</div>
                  <div className="text-lg font-bold">8,000 kg</div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500">Recycled Output</div>
                  <div className="text-lg font-bold text-[#07865B]">6,800 kg</div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500">Active Power</div>
                  <div className="text-lg font-bold">54.5 kW</div>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#18251F]/90 text-white border border-white/15 backdrop-blur flex items-center justify-between">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#B7E36A]" />
                <div>
                  <div className="text-xs font-semibold">Batch BCH-MH-2026-001 Verified</div>
                  <div className="text-[11px] text-slate-300 font-mono">
                    SHA-256: 9f4e2b8c...a17d (Local Hash-Ledger)
                  </div>
                </div>
              </div>
              <span className="text-xs font-bold text-[#B7E36A]">6.8 Credits</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Problem & Why Verification Matters */}
      <section className="py-16 bg-white border-b border-[#E5EAE5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-2 gap-8 items-center">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-[#07865B]">
              The EPR Trust Gap
            </div>
            <h2 className="mt-2 text-3xl font-bold text-[#18251F]">
              Paper certificates alone cannot prove physical recycling.
            </h2>
            <p className="mt-3 text-slate-600 leading-relaxed">
              Without machine-level evidence, regulators and brands struggle to verify whether
              reported recycling quantities match actual plant electricity consumption, machine
              runtime, and weighbridge Mass Balance.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="p-5 rounded-xl bg-[#F7F9F5] border border-[#E5EAE5]">
              <AlertTriangle className="w-6 h-6 text-amber-600 mb-3" />
              <div className="font-semibold text-sm text-[#18251F]">Unverified Claims</div>
              <p className="text-xs text-slate-600 mt-1">
                Manual logs and duplicate GST/E-Way Bills create compliance risk for PIBOs.
              </p>
            </div>
            <div className="p-5 rounded-xl bg-[#F7F9F5] border border-[#E5EAE5]">
              <ShieldCheck className="w-6 h-6 text-[#07865B] mb-3" />
              <div className="font-semibold text-sm text-[#18251F]">Machine-Verified Proof</div>
              <p className="text-xs text-slate-600 mt-1">
                Cross-checking kWh, runtime, weighbridge, and documents builds auditable trust.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How EcoSadhana Works */}
      <section id="how-it-works" className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-2xl mx-auto">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#07865B]">
            End-to-End Architecture
          </div>
          <h2 className="mt-2 text-3xl font-bold text-[#18251F]">How EcoSadhana Works</h2>
          <p className="mt-2 text-sm text-slate-600">
            From physical waste weighing and Selec MFM384 telemetry to SHA-256 hash-ledger records.
          </p>
        </div>
        <VerificationPipelineAnimation />
      </section>

      {/* Industrial Hardware & IoT Monitoring */}
      <section id="hardware" className="py-16 bg-white border-y border-[#E5EAE5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#07865B]">
              Industrial Hardware & Weighbridge
            </div>
            <h2 className="mt-2 text-3xl font-bold text-[#18251F]">
              Built for Real-World Recycling Plants & MSMEs
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="rounded-2xl border border-[#E5EAE5] overflow-hidden bg-[#F7F9F5]">
              <img
                src="/images/hardware-mfm384.jpg"
                alt="Industrial multifunction electrical meter and RS-485 gateway panel"
                className="w-full h-56 object-cover"
                loading="lazy"
              />
              <div className="p-6">
                <div className="text-xs font-semibold text-[#07865B]">
                  IOT-ENABLED INDUSTRIAL FACILITIES
                </div>
                <h3 className="mt-1 text-lg font-bold text-[#18251F]">
                  Selec MFM384 + RS-485 Modbus RTU Gateway
                </h3>
                <p className="mt-2 text-sm text-slate-600">
                  Representative industrial control panel. Captures Voltage, Current, Active Power
                  (kW), Cumulative Energy (kWh), and Machine Runtime via RS-485 to Wi-Fi Gateway.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-[#E5EAE5] overflow-hidden bg-[#F7F9F5]">
              <img
                src="/images/weighbridge-facility.jpg"
                alt="Industrial truck weighbridge at recycling facility"
                className="w-full h-56 object-cover"
                loading="lazy"
              />
              <div className="p-6">
                <div className="text-xs font-semibold text-[#07865B]">
                  WEIGHBRIDGE & MSME DOCUMENT-FIRST PATH
                </div>
                <h3 className="mt-1 text-lg font-bold text-[#18251F]">
                  Inbound/Outbound Weighbridge & Compliance Docs
                </h3>
                <p className="mt-2 text-sm text-slate-600">
                  Logs gross/tare/net weights alongside GST Invoices, E-Way Bills, and CPCB/SPCB
                  CTO validity. MSMEs start document-first with a clear upgrade path to IoT.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mass Balance & Plant Trust Score */}
      <section id="verification" className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8">
            <MassBalanceVisualizer />
          </div>
          <div className="lg:col-span-4">
            <TrustScoreRing
              score={88}
              label="Plant Trust Score"
              sublabel="Low Risk • MFM384 Verified"
            />
          </div>
        </div>
      </section>

      {/* Ecosystem */}
      <section id="ecosystem" className="py-16 bg-white border-t border-[#E5EAE5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-[#18251F] text-center">
            Built for Every EPR Stakeholder
          </h2>
          <div className="mt-10 grid md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl border border-[#E5EAE5] bg-[#F7F9F5]">
              <Factory className="w-7 h-7 text-[#07865B] mb-4" />
              <h3 className="font-bold text-lg text-[#18251F]">Recycler / Facility Owner</h3>
              <p className="mt-2 text-sm text-slate-600">
                Register IoT or MSME plants, log weighbridge batches, stream MFM384 telemetry, and
                mint Platform-Verified Digital Credits.
              </p>
            </div>
            <div className="p-6 rounded-2xl border border-[#E5EAE5] bg-[#F7F9F5]">
              <Building2 className="w-7 h-7 text-[#07865B] mb-4" />
              <h3 className="font-bold text-lg text-[#18251F]">Brand / Producer / PIBO</h3>
              <p className="mt-2 text-sm text-slate-600">
                Manage annual EPR targets, explore verified batches, acquire credits, and retire
                them with full SHA-256 traceability.
              </p>
            </div>
            <div className="p-6 rounded-2xl border border-[#E5EAE5] bg-[#F7F9F5]">
              <ClipboardCheck className="w-7 h-7 text-[#07865B] mb-4" />
              <h3 className="font-bold text-lg text-[#18251F]">Auditor / Regulator</h3>
              <p className="mt-2 text-sm text-slate-600">
                Prioritize high-risk plants, review anomaly alerts and compliance documents, and
                verify SHA-256 batch hashes.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA & Footer */}
      <section className="py-16 bg-[#123D2B] text-white text-center">
        <div className="max-w-3xl mx-auto px-4 space-y-5">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#B7E36A]">
            <Hash className="w-4 h-4" />
            Prototype / Demo Mode • Local SHA-256 Hash-Ledger
          </div>
          <h2 className="text-3xl font-bold">Ready to test machine-verified EPR?</h2>
          <p className="text-sm text-slate-300">
            Sign in with our seeded Indian recycling industry demo accounts for Recycler, Producer,
            or Auditor.
          </p>
          <div className="pt-2">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#B7E36A] text-[#123D2B] font-bold rounded-lg hover:bg-lime-300 transition-colors"
            >
              Launch Demo Workspace
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      <footer className="bg-[#18251F] text-slate-400 py-6 text-center text-xs">
        EcoSadhana — Prototype / Demo Platform. Platform-Verified Digital Credits are demonstration
        records, not official CPCB EPR certificates.
      </footer>
    </div>
  );
}
