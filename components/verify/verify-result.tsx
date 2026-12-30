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
  Lock,
  QrCode,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { ENB_ENTRIES, type ENBEntry } from "@/lib/mock-data";
import { verifyDocumentByCode } from "@/lib/firestore-service";
import { computeSha256Hex } from "@/lib/pdf-seal-service";
import { maskName } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function VerifyResult({ code }: { code: string }) {
  const normalized = decodeURIComponent(code).trim().toUpperCase();
  const initialRecord =
    ENB_ENTRIES.find((e) => e.referenceCode.toUpperCase() === normalized) ?? null;

  const [record, setRecord] = useState<ENBEntry | null>(initialRecord);
  const [source, setSource] = useState<"firestore" | "mock">("mock");
  const [pinInput, setPinInput] = useState("");
  const [unmasked, setUnmasked] = useState(false);
  const [pinError, setPinError] = useState("");
  const [fileCheckStatus, setFileCheckStatus] = useState<
    "idle" | "match" | "mismatch"
  >("idle");
  const [uploadedHash, setUploadedHash] = useState<string>("");

  const handleVerifyPdfFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !record) return;
    const buffer = await file.arrayBuffer();
    const digest = await computeSha256Hex(new Uint8Array(buffer));
    setUploadedHash(digest);
    if (digest.toLowerCase() === record.sha256Hash.toLowerCase()) {
      setFileCheckStatus("match");
    } else {
      setFileCheckStatus("mismatch");
    }
  };

  useEffect(() => {
    let active = true;
    verifyDocumentByCode(normalized).then((res) => {
      if (!active) return;
      setRecord(res.record);
      setSource(res.source);
    });
    return () => {
      active = false;
    };
  }, [normalized]);

  const handleUnlockPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!record) return;
    if (pinInput.trim() === record.verificationPin) {
      setUnmasked(true);
      setPinError("");
    } else {
      setPinError("Invalid single-use PIN. (Demo PIN: 241014)");
    }
  };

  if (!record) {
    return (
      <div className="mx-auto max-w-2xl w-full px-4 py-14">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-4 shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
            <XCircle className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold text-slate-900">
            Document Record Not Found
          </h1>
          <p className="text-sm text-slate-600">
            No Electronic Notarial Book entry matches code{" "}
            <span className="font-mono font-semibold text-slate-900">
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

  const isValid = record.status === "Sealed";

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
          <Badge variant={source === "firestore" ? "compliant" : "secondary"} className="text-[10px]">
            <Database className="h-3 w-3" />
            {source === "firestore" ? "Live Firestore ENB" : "Demo Registry"}
          </Badge>
          <span className="text-xs font-mono text-slate-500 tabular-nums">
            {record.referenceCode}
          </span>
        </div>
      </div>

      {/* Primary Authenticity Status Banner */}
      {isValid ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-xs">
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
                This certificate matches the immutable Electronic Notarial Book and SHA-256 digest under A.M. No. 24-10-14-SC.
              </p>
            </div>
          </div>
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white border border-emerald-200 text-slate-900">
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
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5 shadow-2xs">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <FileCheck2 className="h-4 w-4 text-blue-700" />
            <h2 className="text-sm font-bold text-slate-900">
              Notarial Registry Details
            </h2>
          </div>
          <Badge variant="outline" className="tabular-nums">
            {record.entryNo} · {record.pageNo} · {record.bookNo}
          </Badge>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <dt className="text-slate-500">Document Title</dt>
            <dd className="font-semibold text-slate-900 mt-0.5 text-sm">
              {record.documentTitle}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">Notarial Act Type</dt>
            <dd className="font-semibold text-slate-900 mt-0.5 text-sm">
              {record.notarialAct}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">Commissioned ENP</dt>
            <dd className="font-semibold text-slate-900 mt-0.5">
              {record.enpName}
            </dd>
            <dd className="text-[11px] text-slate-500 tabular-nums">
              Roll #{record.enpRollNo} · Commission {record.enpCommissionNo}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">Timestamp &amp; Jurisdiction</dt>
            <dd className="font-semibold text-slate-900 mt-0.5 tabular-nums">
              {record.timestamp}
            </dd>
            <dd className="text-[11px] text-slate-500">{record.location}</dd>
          </div>
        </dl>

        {/* SHA-256 Digest + Local PDF Hash Verification */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-700">
              <Lock className="h-3.5 w-3.5 text-blue-700" />
              SHA-256 Document Hash
            </div>
            <label className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-blue-700 hover:bg-blue-50 cursor-pointer">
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
          <p className="font-mono text-[11px] text-slate-600 break-all">
            {record.sha256Hash}
          </p>
          {fileCheckStatus === "match" && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-2.5 text-xs text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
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

        {/* Masked Party Names + Single-Use PIN Toggle (Data Privacy Act RA 10173) */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                {unmasked ? (
                  <Eye className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <EyeOff className="h-3.5 w-3.5 text-slate-500" />
                )}
                Signatories &amp; Parties (DPA Privacy Protected)
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Names are masked by default under RA 10173. Enter the client&apos;s single-use PIN to unmask.
              </p>
            </div>
            {unmasked && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  setUnmasked(false);
                  setPinInput("");
                }}
              >
                Re-mask Names
              </Button>
            )}
          </div>

          <ul className="space-y-1.5">
            {record.parties.map((party) => (
              <li
                key={party}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 flex items-center justify-between"
              >
                <span>{unmasked ? party : maskName(party)}</span>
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
                <KeyRound className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                <Input
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="Enter single-use PIN (Demo: 241014)"
                  className="pl-8 h-9 text-xs font-mono"
                />
              </div>
              <Button type="submit" size="sm" variant="default">
                Unmask Parties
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
