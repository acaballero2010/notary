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
  Code2,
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
  const [apiResponse, setApiResponse] = useState<string | null>(null);
  const [apiLoading, setApiLoading] = useState(false);

  const testEnterpriseApi = async () => {
    setApiLoading(true);
    try {
      const res = await fetch("/api/v1/verify/SLY-2026-8841-PH");
      const data = await res.json();
      setApiResponse(JSON.stringify(data, null, 2));
    } finally {
      setApiLoading(false);
    }
  };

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
        <h1 className="font-editorial text-3xl sm:text-4xl font-medium tracking-[-0.02em] text-[#0B1220]">
          Public Document Verification Registry
        </h1>
        <p className="text-sm sm:text-base text-stone-600 max-w-xl mx-auto">
          Verify the authenticity, Electronic Notarial Book (ENB) entry, and SHA-256 cryptographic integrity of any Selyo.PH sealed document.
        </p>
      </div>

      {/* Lookup Card */}
      <div className="rounded-2xl border border-stone-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="verify-code"
              className="text-xs font-semibold uppercase tracking-wider text-stone-500 block mb-2"
            >
              Document Reference Code
            </label>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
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
          <div className="w-full border-t border-stone-200" />
          <span className="bg-white px-3 text-xs text-stone-400 uppercase tracking-wider">
            or
          </span>
          <div className="w-full border-t border-stone-200" />
        </div>

        {/* Simulated QR Scan */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-xl border border-stone-200 bg-[#FAF9F6] p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-white border border-stone-200 text-[#0B1220]">
              <QrCode className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#0B1220]">
                Scan Document QR Code
              </p>
              <p className="text-xs text-stone-500">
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
            <ScanLine className="h-4 w-4 text-[#1E3A8A]" />
            {scanning ? "Scanning QR..." : "Simulate QR Scan"}
          </Button>
        </div>

        {/* Quick Test Codes */}
        <div className="pt-2 space-y-2.5">
          <p className="text-xs font-semibold text-stone-500">
            Test with sample Philippine notarial records:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {SAMPLE_CODES.map((s) => (
              <Link
                key={s.code}
                href={`/verify/${s.code}`}
                className="rounded-xl border border-stone-200 bg-[#FAF9F6]/70 p-3 hover:border-[#0B1220] hover:bg-[#FAF9F6] transition-all"
              >
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="font-mono text-[11px] font-bold text-[#0B1220] tabular-nums">
                    {s.code}
                  </span>
                  {s.status === "Valid" ? (
                    <ShieldCheck className="h-3.5 w-3.5 text-[#065F46] shrink-0" />
                  ) : (
                    <AlertTriangle className="h-3.5 w-3.5 text-red-600 shrink-0" />
                  )}
                </div>
                <p className="text-[11px] text-stone-600">{s.label}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Enterprise Bank Verification REST API Card */}
      <div className="rounded-2xl border border-stone-200 bg-[#0B1220] text-white p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <Code2 className="h-3.5 w-3.5" />
              Enterprise Bank &amp; Agency REST API
            </p>
            <h2 className="text-base font-bold mt-1">
              Programmatic Notarial Verification Endpoint
            </h2>
            <p className="text-xs text-stone-300 mt-0.5">
              Integrate directly into BPI, BDO, Metrobank, or SEC workflows. Pass optional{" "}
              <code className="text-emerald-300">x-verification-pin</code> header to unmask parties.
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            variant="emerald"
            onClick={testEnterpriseApi}
            disabled={apiLoading}
            className="shrink-0"
          >
            {apiLoading ? "Calling API..." : "Test Live API"}
          </Button>
        </div>

        <div className="rounded-lg bg-[#0B1220] border border-white/10 px-3.5 py-2.5 font-mono text-xs text-blue-300 overflow-x-auto">
          GET /api/v1/verify/SLY-2026-8841-PH
        </div>

        {apiResponse && (
          <pre className="rounded-lg bg-[#0B1220] border border-white/10 p-3.5 font-mono text-[11px] text-emerald-300 overflow-x-auto max-h-64">
            {apiResponse}
          </pre>
        )}
      </div>
    </div>
  );
}
