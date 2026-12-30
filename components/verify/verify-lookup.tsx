"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  QrCode,
  Search,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  ScanLine,
  Building2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

const SAMPLE_CODES = [
  {
    code: "SLY-2026-8841-PH",
    label: "Valid Sealed SPA (BPI Loan)",
    status: "Valid",
  },
  {
    code: "SLY-2026-8829-PH",
    label: "Valid Sealed Jurat (Travel Consent)",
    status: "Valid",
  },
  {
    code: "SLY-2026-0000-TAMPER",
    label: "Revoked / Tampered Lease Copy",
    status: "Tampered",
  },
];

export function VerifyLookup() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [scanning, setScanning] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = code.trim().toUpperCase();
    if (!trimmed) return;
    router.push(`/verify/${encodeURIComponent(trimmed)}`);
  };

  const simulateQRScan = () => {
    setScanning(true);
    setTimeout(() => {
      setScanning(false);
      router.push("/verify/SLY-2026-8841-PH");
    }, 900);
  };

  return (
    <div className="mx-auto max-w-3xl w-full px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
      <div className="text-center space-y-3">
        <Badge variant="compliant" className="px-3 py-1">
          <Building2 className="h-3.5 w-3.5" />
          For Philippine Banks, SEC, BIR &amp; Receiving Agencies
        </Badge>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
          Public Document Verification Portal
        </h1>
        <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto">
          Verify the authenticity, Electronic Notarial Book (ENB) entry, and SHA-256 cryptographic integrity of any Selyo.PH sealed document.
        </p>
      </div>

      {/* Lookup Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="verify-code"
              className="text-xs font-semibold uppercase tracking-wider text-slate-500 block mb-2"
            >
              Document Reference Code
            </label>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  id="verify-code"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="e.g. SLY-2026-8841-PH"
                  className="pl-10 h-12 font-mono uppercase text-sm"
                />
              </div>
              <Button type="submit" size="xl" variant="default">
                Verify Authenticity
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </form>

        <div className="relative flex items-center justify-center">
          <div className="w-full border-t border-slate-200" />
          <span className="bg-white px-3 text-xs text-slate-400 uppercase tracking-wider">
            or
          </span>
          <div className="w-full border-t border-slate-200" />
        </div>

        {/* Simulated QR Scan */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-white border border-slate-200 text-slate-900">
              <QrCode className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Scan Document QR Code
              </p>
              <p className="text-xs text-slate-500">
                Point your camera at the QR block on the electronic notarial certificate.
              </p>
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={simulateQRScan}
            disabled={scanning}
            className="w-full sm:w-auto shrink-0"
          >
            <ScanLine className="h-4 w-4 text-blue-700" />
            {scanning ? "Scanning QR..." : "Simulate QR Scan"}
          </Button>
        </div>

        {/* Quick Test Codes */}
        <div className="pt-2 space-y-2.5">
          <p className="text-xs font-semibold text-slate-500">
            Test with sample Philippine notarial records:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {SAMPLE_CODES.map((s) => (
              <Link
                key={s.code}
                href={`/verify/${s.code}`}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 hover:border-blue-400 hover:bg-blue-50/30 transition-all"
              >
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="font-mono text-[11px] font-bold text-slate-900 tabular-nums">
                    {s.code}
                  </span>
                  {s.status === "Valid" ? (
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                  ) : (
                    <AlertTriangle className="h-3.5 w-3.5 text-red-600 shrink-0" />
                  )}
                </div>
                <p className="text-[11px] text-slate-600">{s.label}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
