'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Factory,
  PackageCheck,
  Activity,
  FileCheck2,
  AlertTriangle,
  ShieldCheck,
  Coins,
  Building2,
  ClipboardCheck,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { EcoLogo } from './EcoLogo';

interface UserInfo {
  id: string;
  name: string;
  email: string;
  role: 'RECYCLER' | 'PRODUCER' | 'AUDITOR';
  organizationName?: string;
  isDemo?: boolean;
}

const NAV_ITEMS = [
  { label: 'Overview Dashboard', href: '/dashboard', icon: LayoutDashboard, roles: ['RECYCLER', 'AUDITOR'] },
  { label: 'Recycler Plants', href: '/plants', icon: Factory, roles: ['RECYCLER', 'AUDITOR'] },
  { label: 'Batch Management', href: '/batches', icon: PackageCheck, roles: ['RECYCLER', 'AUDITOR'] },
  { label: 'IoT Telemetry', href: '/telemetry', icon: Activity, roles: ['RECYCLER', 'AUDITOR'] },
  { label: 'Document Verification', href: '/documents', icon: FileCheck2, roles: ['RECYCLER', 'AUDITOR'] },
  { label: 'Verification & Anomalies', href: '/anomalies', icon: AlertTriangle, roles: ['RECYCLER', 'AUDITOR'] },
  { label: 'Plant Trust Score', href: '/trust-score', icon: ShieldCheck, roles: ['RECYCLER', 'AUDITOR', 'PRODUCER'] },
  { label: 'Digital Credit Ledger', href: '/credits', icon: Coins, roles: ['RECYCLER', 'PRODUCER', 'AUDITOR'] },
  { label: 'Producer Dashboard', href: '/producer', icon: Building2, roles: ['PRODUCER', 'AUDITOR'] },
  { label: 'Auditor Dashboard', href: '/auditor', icon: ClipboardCheck, roles: ['AUDITOR'] },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<UserInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => {
        if (!res.ok) throw new Error('Unauthorized');
        return res.json();
      })
      .then((data) => {
        setUser(data.user);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
        router.push('/login');
      });
  }, [router]);

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex items-center gap-3 text-emerald-700 font-medium">
          <EcoLogo className="w-8 h-8 animate-pulse" />
          <span>Loading EcoSadhana...</span>
        </div>
      </div>
    );
  }

  if (!user) return null;

  const visibleNav = NAV_ITEMS.filter((item) => item.roles.includes(user.role));

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-slate-200 flex flex-col transition-transform lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 border-b border-slate-200 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <EcoLogo className="w-8 h-8" />
            <div>
              <div className="font-bold text-slate-900 leading-tight">EcoSadhana</div>
              <div className="text-[11px] text-emerald-700 font-medium">EPR Verification</div>
            </div>
          </Link>
          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1 text-slate-500 hover:text-slate-800"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-emerald-700' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 bg-slate-50/70">
          <div className="text-xs font-semibold text-slate-900 truncate">{user.name}</div>
          <div className="text-xs text-slate-500 truncate">{user.organizationName || user.email}</div>
          <div className="mt-2 flex items-center justify-between">
            <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-100 text-emerald-800">
              {user.role}
            </span>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1 text-xs text-slate-600 hover:text-red-600 font-medium"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-4 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-md text-slate-600 hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-sm font-medium text-slate-500 hidden sm:inline">
              From Waste Claims to Machine-Verified Recycling
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
              Prototype / Demo Mode (Local Hash-Ledger)
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
