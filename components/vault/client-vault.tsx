"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FileCheck2,
  KeyRound,
  Lock,
  RefreshCw,
  ShieldCheck,
  Video,
  Database,
  Loader2,
} from "lucide-react";
import { ENB_ENTRIES, type ENBEntry } from "@/lib/mock-data";
import { useAuth } from "@/lib/auth-context";
import {
  fetchENBEntriesFromFirestore,
  rotateVerificationPinInFirestore,
} from "@/lib/firestore-service";
import {
  downloadPdfBytes,
  generateSealedNotarialPdf,
} from "@/lib/pdf-seal-service";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function ClientVault() {
  const { user } = useAuth();
  const [entries, setEntries] = useState<ENBEntry[]>(
    ENB_ENTRIES.filter((e) => e.status === "Sealed")
  );
  const [source, setSource] = useState<"firestore" | "mock">("mock");
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [rotatingCode, setRotatingCode] = useState<string | null>(null);
  const [downloadingCode, setDownloadingCode] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchENBEntriesFromFirestore().then((res) => {
      if (!active) return;
      setEntries(res.items.filter((e) => e.status === "Sealed"));
      setSource(res.source);
    });
    return () => {
      active = false;
    };
  }, [user]);

  const handleRotatePin = async (referenceCode: string) => {
    setRotatingCode(referenceCode);
    const nextPin = String(Math.floor(100000 + Math.random() * 900000));
    await rotateVerificationPinInFirestore(referenceCode, nextPin);
    setEntries((prev) =>
      prev.map((e) =>
        e.referenceCode === referenceCode
          ? { ...e, verificationPin: nextPin }
          : e
      )
    );
    setRotatingCode(null);
  };

  const handleCopyShareLink = (entry: ENBEntry) => {
    const url = `${window.location.origin}/verify/${entry.referenceCode}`;
    const text = `Verify ${entry.documentTitle} at ${url} (Single-Use PIN: ${entry.verificationPin})`;
    navigator.clipboard?.writeText(text);
    setCopiedCode(entry.referenceCode);
    setTimeout(() => setCopiedCode(null), 1800);
  };

  const handleDownloadCertificate = async (entry: ENBEntry) => {
    setDownloadingCode(entry.referenceCode);
    try {
      const { pdfBytes } = await generateSealedNotarialPdf({
        referenceCode: entry.referenceCode,
        documentTitle: entry.documentTitle,
        notarialAct: entry.notarialAct,
        clientName: entry.parties[0] || "Principal Signer",
        witnessName: entry.parties[1],
        enpName: entry.enpName,
        enpCommissionNo: entry.enpCommissionNo,
        enpRollNo: entry.enpRollNo,
        entryNo: entry.entryNo,
        pageNo: entry.pageNo,
        bookNo: entry.bookNo,
        seriesOf: entry.seriesOf,
        timestamp: entry.timestamp,
        location: entry.location,
      });
      downloadPdfBytes(pdfBytes, `${entry.referenceCode}_Sealed_Certificate.pdf`);
    } finally {
      setDownloadingCode(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="verified">
              <Lock className="h-3 w-3" />
              AES-256 Encrypted Client Vault
            </Badge>
            <Badge variant={source === "firestore" ? "compliant" : "secondary"}>
              <Database className="h-3 w-3" />
              {source === "firestore" ? "Live Firestore" : "Demo Vault"}
            </Badge>
          </div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-medium tracking-[-0.02em] text-[#0B1220] mt-1.5">
            My Notarized Documents
          </h1>
          <p className="text-sm text-stone-600 mt-1">
            Download your QR-sealed PDF certificates and rotate single-use PINs before sharing with Philippine banks or agencies.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href="/session/SES-2026-0418">
              <Video className="h-4 w-4" />
              Join Active Session
            </Link>
          </Button>
          <Button asChild variant="blue" size="sm">
            <Link href="/book">Book New Notarization</Link>
          </Button>
        </div>
      </div>

      {/* Vault Cards */}
      <div className="grid grid-cols-1 gap-4">
        {entries.map((entry) => (
          <div
            key={entry.referenceCode}
            className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 shadow-2xs hover:border-stone-300 transition-all space-y-4"
          >
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="verified">
                    <CheckCircle2 className="h-3 w-3" />
                    Sealed
                  </Badge>
                  <Badge variant="outline" className="text-[10px]">
                    {entry.notarialAct}
                  </Badge>
                  <span className="font-mono text-xs text-stone-500 tabular-nums">
                    {entry.referenceCode}
                  </span>
                </div>
                <h2 className="text-base sm:text-lg font-bold text-[#0B1220]">
                  {entry.documentTitle}
                </h2>
                <p className="text-xs text-stone-600 tabular-nums">
                  {entry.enpName} · {entry.entryNo}, {entry.pageNo}, {entry.bookNo} ({entry.seriesOf}) · {entry.timestamp}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Button
                  type="button"
                  size="sm"
                  variant="default"
                  onClick={() => handleDownloadCertificate(entry)}
                  disabled={downloadingCode === entry.referenceCode}
                >
                  {downloadingCode === entry.referenceCode ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Download className="h-3.5 w-3.5" />
                  )}
                  Download PDF
                </Button>
                <Button asChild size="sm" variant="outline">
                  <Link href={`/verify/${entry.referenceCode}`}>
                    Public Registry
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </div>
            </div>

            {/* Single-Use PIN & Bank Sharing Bar */}
            <div className="rounded-xl border border-stone-200 bg-[#FAF9F6] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white border border-stone-200 text-[#1E3A8A]">
                  <KeyRound className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                    Single-Use Bank Verification PIN (DPA RA 10173)
                  </p>
                  <p className="text-sm font-mono font-bold text-[#0B1220] tabular-nums tracking-widest mt-0.5">
                    {entry.verificationPin}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => handleRotatePin(entry.referenceCode)}
                  disabled={rotatingCode === entry.referenceCode}
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${
                      rotatingCode === entry.referenceCode ? "animate-spin" : ""
                    }`}
                  />
                  Rotate PIN
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="blue"
                  onClick={() => handleCopyShareLink(entry)}
                >
                  <Copy className="h-3.5 w-3.5" />
                  {copiedCode === entry.referenceCode
                    ? "Copied Link + PIN!"
                    : "Copy Bank Share Link"}
                </Button>
              </div>
            </div>

            <div className="flex items-center gap-2 text-[11px] text-stone-500 font-mono truncate">
              <FileCheck2 className="h-3.5 w-3.5 text-[#065F46] shrink-0" />
              <span className="truncate">SHA-256: {entry.sha256Hash}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-stone-200 bg-white p-4 flex items-center gap-3 text-xs text-stone-600">
        <ShieldCheck className="h-5 w-5 text-[#065F46] shrink-0" />
        <span>
          Rotating a single-use PIN immediately invalidates previous unmasking codes for receiving banks while keeping the document&apos;s cryptographic SHA-256 seal intact.
        </span>
      </div>
    </div>
  );
}
