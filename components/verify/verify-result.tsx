"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Database,
  Eye,
  EyeOff,
  FileCheck2,
  FileUp,
  KeyRound,
  Loader2,
  Lock,
  QrCode,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { computeSha256Hex } from "@/lib/pdf-seal-service";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface VerifyApiPayload {
  valid: boolean;
  status: string;
  source?: "firestore" | "mock";
  referenceCode: string;
  enbRegistry: {
    entryNo: string;
    pageNo: string;
    bookNo: string;
    seriesOf: string;
  };
  documentTitle: string;
  notarialAct: string;
  enp: {
    name: string;
    rollNo: string;
    commissionNo: string;
    location: string;
  };
  pinValid: boolean | null;
  partiesMasked: boolean;
  parties: string[];
  sha256Hash: string;
  timestamp: string;
}

export function VerifyResult({ code }: { code: string }) {
  const normalized = decodeURIComponent(code).trim().toUpperCase();

  const [data, setData] = useState<VerifyApiPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [pinInput, setPinInput] = useState("");
  const [pinLoading, setPinLoading] = useState(false);
  const [pinError, setPinError] = useState("");
  const [fileCheckStatus, setFileCheckStatus] = useState<
    "idle" | "match" | "mismatch"
  >("idle");
  const [uploadedHash, setUploadedHash] = useState("");

  const fetchVerification = async (pin?: string) => {
    const headers: HeadersInit = {};
    if (pin) headers["x-verification-pin"] = pin;
    const res = await fetch(`/api/v1/verify/${encodeURIComponent(normalized)}`, {
      headers,
    });
    if (res.status === 429) {
      const errBody = await res.json();
      setPinError(errBody.error || "Too many attempts. Please wait.");
      return null;
    }
    if (!res.ok) return null;
    return (await res.json()) as VerifyApiPayload;
  };

  useEffect(() => {
    let active = true;
    fetch(`/api/v1/verify/${encodeURIComponent(normalized)}`)
      .then((res) => (res.ok ? (res.json() as Promise<VerifyApiPayload>) : null))
      .then((payload) => {
        if (active) setData(payload);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [normalized]);

  const handleUnlockPin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pinInput.trim()) return;
    setPinError("");
    setPinLoading(true);
    try {
      const updated = await fetchVerification(pinInput.trim());
      if (updated) {
        setData(updated);
        if (updated.pinValid === false) {
          setPinError("Invalid single-use PIN. (Demo PIN: 241014)");
        }
      }
    } finally {
      setPinLoading(false);
    }
  };

  const handleRemask = async () => {
    setPinInput("");
    setPinError("");
    const updated = await fetchVerification();
    if (updated) setData(updated);
  };

  const handleVerifyPdfFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !data) return;
    const buffer = await file.arrayBuffer();
    const digest = await computeSha256Hex(new Uint8Array(buffer));
    setUploadedHash(digest);
    setFileCheckStatus(
      digest.toLowerCase() === data.sha256Hash.toLowerCase()
        ? "match"
        : "mismatch"
    );
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl w-full px-4 py-16 flex flex-col items-center justify-center gap-3 text-sm text-stone-500">
        <Loader2 className="h-6 w-6 animate-spin text-[#1E3A8A]" />
        <span>Verifying certificate against Electronic Notarial Book...</span>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="mx-auto max-w-2xl w-full px-4 py-14">
        <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center space-y-4 shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-stone-100 text-stone-500">
            <XCircle className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold text-[#0B1220]">
            Document Record Not Found
          </h1>
          <p className="text-sm text-stone-600">
            No Electronic Notarial Book entry matches code{" "}
            <span className="font-mono font-semibold text-[#0B1220]">
              {normalized}
            </span>
            . Double-check the reference code on the notarial certificate.
          </p>
          <Button asChild variant="outline">
            <Link href="/verify">
              <ArrowLeft className="h-4 w-4" />
              Back to Verification Lookup
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  const isValid = data.valid;
  const unmasked = !data.partiesMasked;

  return (
    <div className="mx-auto max-w-3xl w-full px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex items-center justify-between gap-3">
        <Button asChild variant="outline" size="sm">
          <Link href="/verify">
            <ArrowLeft className="h-3.5 w-3.5" />
            Verify Another Code
          </Link>
        </Button>
        <div className="flex items-center gap-2">
          <Badge
            variant={data.source === "firestore" ? "compliant" : "secondary"}
            className="text-[10px]"
          >
            <Database className="h-3 w-3" />
            {data.source === "firestore" ? "Live Firestore ENB" : "Demo Registry"}
          </Badge>
          <span className="text-xs font-mono text-stone-500 tabular-nums">
            {data.referenceCode}
          </span>
        </div>
      </div>

      {/* Primary Authenticity Status Banner */}
      {isValid ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#065F46] text-white shadow-xs">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <Badge variant="verified" className="mb-1.5">
                <CheckCircle2 className="h-3 w-3" />
                Valid &amp; Tamper-Free
              </Badge>
              <h1 className="text-xl font-bold text-emerald-950">
                Authentic Electronically Notarized Document
              </h1>
              <p className="text-xs sm:text-sm text-emerald-900/80 mt-0.5">
                Verified server-side against the Electronic Notarial Book and SHA-256 digest under A.M. No. 24-10-14-SC.
              </p>
            </div>
          </div>
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white border border-emerald-200 text-[#0B1220]">
            <QrCode className="h-9 w-9" />
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 flex items-start gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-600 text-white shadow-xs">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <div>
            <Badge variant="destructive" className="mb-1.5">
              <AlertTriangle className="h-3 w-3" />
              Tampered / Revoked Certificate
            </Badge>
            <h1 className="text-xl font-bold text-red-950">
              Integrity Check Failed — Do Not Rely on This Copy
            </h1>
            <p className="text-xs sm:text-sm text-red-900/85 mt-1 leading-relaxed">
              This document&apos;s cryptographic hash does not match the original Electronic Notarial Book entry or has been revoked by the commissioning ENP.
            </p>
          </div>
        </div>
      )}

      {/* Detailed Registry Record */}
      <div className="rounded-2xl border border-stone-200 bg-white p-6 space-y-5 shadow-2xs">
        <div className="flex items-center justify-between pb-3 border-b border-stone-100">
          <div className="flex items-center gap-2">
            <FileCheck2 className="h-4 w-4 text-[#1E3A8A]" />
            <h2 className="text-sm font-bold text-[#0B1220]">
              Notarial Registry Details
            </h2>
          </div>
          <Badge variant="outline" className="tabular-nums">
            {data.enbRegistry.entryNo} · {data.enbRegistry.pageNo} · {data.enbRegistry.bookNo}
          </Badge>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <dt className="text-stone-500">Document Title</dt>
            <dd className="font-semibold text-[#0B1220] mt-0.5 text-sm">
              {data.documentTitle}
            </dd>
          </div>
          <div>
            <dt className="text-stone-500">Notarial Act Type</dt>
            <dd className="font-semibold text-[#0B1220] mt-0.5 text-sm">
              {data.notarialAct}
            </dd>
          </div>
          <div>
            <dt className="text-stone-500">Commissioned ENP</dt>
            <dd className="font-semibold text-[#0B1220] mt-0.5">
              {data.enp.name}
            </dd>
            <dd className="text-[11px] text-stone-500 tabular-nums">
              Roll #{data.enp.rollNo} · Commission {data.enp.commissionNo}
            </dd>
          </div>
          <div>
            <dt className="text-stone-500">Timestamp &amp; Jurisdiction</dt>
            <dd className="font-semibold text-[#0B1220] mt-0.5 tabular-nums">
              {data.timestamp}
            </dd>
            <dd className="text-[11px] text-stone-500">{data.enp.location}</dd>
          </div>
        </dl>

        {/* SHA-256 Digest + Local PDF Hash Verification */}
        <div className="rounded-xl border border-stone-200 bg-[#FAF9F6] p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-stone-700">
              <Lock className="h-3.5 w-3.5 text-[#1E3A8A]" />
              SHA-256 Document Hash
            </div>
            <label className="inline-flex items-center gap-1.5 rounded-md border border-stone-200 bg-white px-2.5 py-1 text-[11px] font-medium text-[#1E3A8A] hover:bg-stone-100 cursor-pointer">
              <FileUp className="h-3.5 w-3.5" />
              <span>Verify Local PDF File</span>
              <input
                type="file"
                accept=".pdf,application/pdf"
                onChange={handleVerifyPdfFile}
                className="sr-only"
              />
            </label>
          </div>
          <p className="font-mono text-[11px] text-stone-600 break-all">
            {data.sha256Hash}
          </p>
          {fileCheckStatus === "match" && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-2.5 text-xs text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#065F46] shrink-0" />
              <span>
                <strong>Exact Bit-for-Bit Match!</strong> The uploaded PDF&apos;s SHA-256 digest matches the Electronic Notarial Book record.
              </span>
            </div>
          )}
          {fileCheckStatus === "mismatch" && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs text-red-800 space-y-1">
              <div className="flex items-center gap-2 font-semibold">
                <AlertTriangle className="h-4 w-4 text-red-600 shrink-0" />
                Hash Mismatch — File Altered or Different Copy
              </div>
              <p className="font-mono text-[10px] break-all text-red-700">
                Uploaded file hash: {uploadedHash}
              </p>
            </div>
          )}
        </div>

        {/* Server-Side Masked Party Names + Rate-Limited Single-Use PIN */}
        <div className="rounded-xl border border-stone-200 bg-[#FAF9F6]/70 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-bold text-[#0B1220] flex items-center gap-1.5">
                {unmasked ? (
                  <Eye className="h-3.5 w-3.5 text-[#065F46]" />
                ) : (
                  <EyeOff className="h-3.5 w-3.5 text-stone-500" />
                )}
                Signatories &amp; Parties (Server-Enforced DPA RA 10173 Masking)
              </h3>
              <p className="text-[11px] text-stone-500 mt-0.5">
                PINs are verified server-side with rate limiting and never exposed to client browsers.
              </p>
            </div>
            {unmasked && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleRemask}
              >
                Re-mask Names
              </Button>
            )}
          </div>

          <ul className="space-y-1.5">
            {data.parties.map((party) => (
              <li
                key={party}
                className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs font-medium text-[#0B1220] flex items-center justify-between"
              >
                <span>{party}</span>
                <Badge variant={unmasked ? "verified" : "secondary"} className="text-[10px]">
                  {unmasked ? "Unmasked" : "Masked"}
                </Badge>
              </li>
            ))}
          </ul>

          {!unmasked && (
            <form
              onSubmit={handleUnlockPin}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1"
            >
              <div className="relative flex-1">
                <KeyRound className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-stone-400" />
                <Input
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="Enter single-use PIN (Demo: 241014)"
                  className="pl-8 h-9 text-xs font-mono"
                />
              </div>
              <Button type="submit" size="sm" variant="default" disabled={pinLoading}>
                {pinLoading ? "Verifying..." : "Unmask Parties"}
              </Button>
            </form>
          )}
          {pinError && (
            <p className="text-[11px] font-medium text-red-600">{pinError}</p>
          )}
        </div>
      </div>
    </div>
  );
}
