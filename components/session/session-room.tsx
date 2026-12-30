"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  FileCheck2,
  PenTool,
  QrCode,
  ShieldCheck,
  Stamp,
  Video,
  FileText,
  ArrowLeft,
  AlertCircle,
  Wifi,
  FileUp,
} from "lucide-react";
import { NOTARIZATION_REQUESTS, type NotarizationRequest } from "@/lib/mock-data";
import { useAuth } from "@/lib/auth-context";
import {
  allocateNextENBNumber,
  recordSealedENBEntry,
} from "@/lib/firestore-service";
import {
  DEFAULT_SESSION_STATE,
  subscribeToSessionState,
  syncSessionState,
} from "@/lib/session-sync";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { VideoPanel } from "@/components/session/video-panel";
import { PaymentModal } from "@/components/session/payment-modal";
import { NotarialSealMark } from "@/components/brand/notarial-seal-mark";

const CHECKLIST_ITEMS = [
  {
    id: "id-match",
    label: "PhilSys / Gov ID visually matches Principal's live video appearance",
  },
  {
    id: "geo-ph",
    label: "Principal & Witness confirmed physically located within the Philippines",
  },
  {
    id: "voluntary",
    label: "Principal acknowledged free and voluntary execution (no coercion)",
  },
  {
    id: "act-rule",
    label: "Oath / Acknowledgment administered per A.M. No. 24-10-14-SC",
  },
];

export function SessionRoom({ sessionId }: { sessionId: string }) {
  const { user } = useAuth();
  const session: NotarizationRequest =
    NOTARIZATION_REQUESTS.find((r) => r.id === sessionId) ??
    NOTARIZATION_REQUESTS[0];

  const [principalSigned, setPrincipalSigned] = useState(
    DEFAULT_SESSION_STATE.principalSigned
  );
  const [witnessSigned, setWitnessSigned] = useState(
    DEFAULT_SESSION_STATE.witnessSigned
  );
  const [enpSealed, setEnpSealed] = useState(DEFAULT_SESSION_STATE.enpSealed);
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>(
    DEFAULT_SESSION_STATE.checkedItems
  );
  const [isPaid, setIsPaid] = useState(DEFAULT_SESSION_STATE.isPaid);
  const [sealedHash, setSealedHash] = useState(session.sha256Hash);
  const [liveSyncConnected, setLiveSyncConnected] = useState(false);

  const [uploadedPdfBytes, setUploadedPdfBytes] = useState<Uint8Array | undefined>(
    undefined
  );
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [paymentOpen, setPaymentOpen] = useState(false);

  // Real-time multi-party Firestore sync
  useEffect(() => {
    const unsub = subscribeToSessionState(sessionId, (state, isLive) => {
      setLiveSyncConnected(isLive);
      setPrincipalSigned(state.principalSigned);
      setWitnessSigned(state.witnessSigned);
      setEnpSealed(state.enpSealed);
      setIsPaid(state.isPaid);
      setCheckedItems(state.checkedItems);
      if (state.sealedSha256) {
        setSealedHash(state.sealedSha256);
      }
    });
    return () => unsub();
  }, [sessionId]);

  const allChecklistComplete = CHECKLIST_ITEMS.every(
    (item) => checkedItems[item.id]
  );

  const toggleCheck = (id: string, checked: boolean) => {
    const next = { ...checkedItems, [id]: checked };
    setCheckedItems(next);
    syncSessionState(sessionId, { checkedItems: next });
  };

  const handlePrincipalSign = () => {
    setPrincipalSigned(true);
    syncSessionState(sessionId, { principalSigned: true });
  };

  const handleWitnessSign = () => {
    setWitnessSigned(true);
    syncSessionState(sessionId, { witnessSigned: true });
  };

  const handleAttachPdf = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.name.toLowerCase().endsWith(".pdf")) return;
    const buffer = await file.arrayBuffer();
    setUploadedPdfBytes(new Uint8Array(buffer));
    setUploadedFileName(file.name);
  };

  const handleSealAndRelease = () => {
    const patch = {
      principalSigned: true,
      witnessSigned: true,
      enpSealed: true,
    };
    setPrincipalSigned(true);
    setWitnessSigned(true);
    setEnpSealed(true);
    syncSessionState(sessionId, patch);
    setPaymentOpen(true);
  };

  const DocumentAndSealPanel = (
    <div className="flex flex-col h-full rounded-2xl border border-stone-200 bg-white overflow-hidden shadow-sm">
      {/* Document Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-[#FAF9F6] border-b border-stone-200">
        <div className="flex items-center gap-2 min-w-0">
          <FileText className="h-4 w-4 text-[#1E3A8A] shrink-0" />
          <span className="text-xs font-semibold text-[#0B1220] truncate">
            {uploadedFileName || session.documentTitle}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <label className="inline-flex items-center gap-1 rounded-md border border-stone-200 bg-white px-2 py-1 text-[10px] font-medium text-stone-700 hover:bg-stone-100 cursor-pointer">
            <FileUp className="h-3 w-3 text-[#1E3A8A]" />
            <span>{uploadedFileName ? "Replace PDF" : "Attach PDF"}</span>
            <input
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleAttachPdf}
              className="sr-only"
            />
          </label>
          <Badge variant="outline" className="text-[10px]">
            {session.notarialAct}
          </Badge>
          {isPaid ? (
            <Badge variant="verified" className="text-[10px]">
              <CheckCircle2 className="h-3 w-3" />
              Sealed &amp; Released
            </Badge>
          ) : enpSealed ? (
            <Badge variant="compliant" className="text-[10px]">
              Seal Staged
            </Badge>
          ) : (
            <Badge variant="warning" className="text-[10px]">
              Awaiting Signatures
            </Badge>
          )}
        </div>
      </div>

      {/* Scrollable PDF Preview + Interactive Signature/Seal Placeholders */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-5 bg-stone-100/70 space-y-4">
        {/* Simulated PDF Page */}
        <div className="mx-auto max-w-xl rounded-lg border border-stone-300 bg-white p-6 sm:p-8 shadow-sm text-[#1C2434] space-y-4 text-xs leading-relaxed">
          <div className="text-center space-y-1 border-b border-stone-200 pb-4">
            <p className="text-[10px] uppercase tracking-widest text-stone-500">
              Republic of the Philippines · City of Makati
            </p>
            <h3 className="text-sm font-bold tracking-wide text-[#0B1220] uppercase">
              {uploadedFileName ? uploadedFileName.replace(/\.pdf$/i, "") : "Special Power of Attorney"}
            </h3>
            <p className="text-[10px] text-stone-400 tabular-nums">
              PDF-A/1b · Ref: {session.referenceCode}
            </p>
          </div>

          <p>
            <strong>KNOW ALL MEN BY THESE PRESENTS:</strong>
          </p>
          <p>
            I, <strong>{session.clientName}</strong>, of legal age, Filipino citizen, and resident of Quezon City, Metro Manila, Philippines, do hereby name, constitute, and appoint my attorney-in-fact to represent me before the Bank of the Philippine Islands (BPI) for the execution, processing, and release of housing loan documents and transfer certificates.
          </p>
          <p>
            IN WITNESS WHEREOF, I have hereunto affixed my electronic signature this <strong>30th day of December 2026</strong> via Remote Electronic Notarization (REN) pursuant to Supreme Court A.M. No. 24-10-14-SC.
          </p>

          {/* Interactive Signature Placeholders (Synced Live) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4">
            <button
              type="button"
              onClick={handlePrincipalSign}
              className={cn(
                "rounded-lg border-2 border-dashed p-3 text-left transition-all cursor-pointer",
                principalSigned
                  ? "border-[#065F46] bg-emerald-50/50"
                  : "border-[#9A7B2C]/70 bg-[#FAF9F6] hover:bg-stone-100/70"
              )}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-500">
                  Principal Signer
                </span>
                {principalSigned ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#065F46]" />
                ) : (
                  <PenTool className="h-3.5 w-3.5 text-[#1E3A8A]" />
                )}
              </div>
              {principalSigned ? (
                <div>
                  <p className="font-serif italic text-base text-[#0B1220]">
                    {session.clientName}
                  </p>
                  <p className="text-[9px] text-[#065F46] font-mono tabular-nums mt-0.5">
                    e-Signed 2026-12-30 13:12:04 PHT
                  </p>
                </div>
              ) : (
                <p className="text-xs font-medium text-[#1E3A8A] py-1">
                  Click to place Principal e-Signature
                </p>
              )}
            </button>

            <button
              type="button"
              onClick={handleWitnessSign}
              className={cn(
                "rounded-lg border-2 border-dashed p-3 text-left transition-all cursor-pointer",
                witnessSigned
                  ? "border-[#065F46] bg-emerald-50/50"
                  : "border-stone-300 bg-[#FAF9F6] hover:border-blue-400"
              )}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-500">
                  Instrumental Witness
                </span>
                {witnessSigned ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#065F46]" />
                ) : (
                  <PenTool className="h-3.5 w-3.5 text-stone-400" />
                )}
              </div>
              {witnessSigned ? (
                <div>
                  <p className="font-serif italic text-base text-[#0B1220]">
                    {session.witnessName || "Elena R. Dela Cruz"}
                  </p>
                  <p className="text-[9px] text-[#065F46] font-mono tabular-nums mt-0.5">
                    e-Signed 2026-12-30 13:12:41 PHT
                  </p>
                </div>
              ) : (
                <p className="text-xs font-medium text-stone-600 py-1">
                  Click to place Witness e-Signature
                </p>
              )}
            </button>
          </div>

          {/* Electronic Notarial Seal & Certificate Placeholder */}
          <div
            className={cn(
              "mt-4 rounded-xl border-2 p-4 transition-all",
              enpSealed
                ? "border-[#065F46] bg-emerald-50/40"
                : "border-dashed border-stone-300 bg-[#FAF9F6]"
            )}
          >
            {enpSealed ? (
              <div className="flex items-center gap-3.5">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-white border border-stone-200 text-[#0B1220]">
                  <NotarialSealMark variant="brass" className="h-10 w-10" />
                </div>
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#065F46]">
                    <QrCode className="h-3.5 w-3.5" />
                    ELECTRONIC NOTARIAL SEAL APPLIED
                  </div>
                  <p className="text-[11px] font-semibold text-[#0B1220]">
                    {session.enpName} · Commission No. MKT-ENP-2025-0418
                  </p>
                  <p className="text-[10px] text-stone-600 tabular-nums">
                    Doc. No. 142 · Page No. 29 · Book No. III · Series of 2026
                  </p>
                  <p className="font-mono text-[9px] text-stone-500 truncate">
                    SHA-256: {sealedHash}
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2 text-stone-500">
                <div className="flex items-center gap-2">
                  <Stamp className="h-4 w-4" />
                  <span className="text-xs font-medium">
                    ENP Electronic Seal &amp; Verification QR Block Placeholder
                  </span>
                </div>
                <span className="text-[10px] uppercase tracking-wider font-semibold">
                  Pending ENP
                </span>
              </div>
            )}
          </div>
        </div>

        {/* ENP Identity Verification Checklist */}
        <div className="rounded-xl border border-stone-200 bg-white p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#0B1220] flex items-center gap-1.5">
              <FileCheck2 className="h-4 w-4 text-[#1E3A8A]" />
              ENP Identity Verification Checklist
            </h4>
            <span className="text-[11px] font-medium text-stone-500 tabular-nums">
              {Object.values(checkedItems).filter(Boolean).length} /{" "}
              {CHECKLIST_ITEMS.length} verified
            </span>
          </div>

          <div className="space-y-2.5">
            {CHECKLIST_ITEMS.map((item) => (
              <label
                key={item.id}
                className="flex items-start gap-2.5 text-xs text-stone-700 cursor-pointer"
              >
                <Checkbox
                  checked={!!checkedItems[item.id]}
                  onCheckedChange={(v) => toggleCheck(item.id, v === true)}
                  className="mt-0.5"
                />
                <span>{item.label}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Seal Action Bar */}
      <div className="p-4 bg-white border-t border-stone-200 space-y-2.5">
        {!allChecklistComplete && (
          <p className="text-[11px] text-amber-700 flex items-center gap-1.5">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            Complete all 4 ENP verification checklist items to enable electronic sealing.
          </p>
        )}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
          <div className="text-xs text-stone-500">
            Session ID:{" "}
            <span className="font-mono font-semibold text-[#0B1220] tabular-nums">
              {session.id}
            </span>
          </div>
          <Button
            type="button"
            size="lg"
            variant={isPaid ? "emerald" : "blue"}
            disabled={!allChecklistComplete}
            onClick={handleSealAndRelease}
          >
            <Stamp className="h-4 w-4" />
            {isPaid
              ? "Download Sealed PDF Certificate"
              : "Sign & Apply Electronic Seal"}
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-5 sm:py-6 flex-1 flex flex-col">
      {/* Session Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <Button asChild variant="outline" size="sm">
            <Link href="/notary/dashboard">
              <ArrowLeft className="h-3.5 w-3.5" />
              Workspace
            </Link>
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-editorial text-xl sm:text-2xl font-medium text-[#0B1220]">
                Live Notarization Session
              </h1>
              <Badge variant="compliant" className="tabular-nums">
                {session.serviceType}
              </Badge>
            </div>
            <p className="text-xs text-stone-500 tabular-nums">
              {session.id} · {session.enpName} · {session.scheduledTime}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Badge
            variant={liveSyncConnected ? "verified" : "secondary"}
            className="text-[11px]"
          >
            <Wifi className="h-3 w-3" />
            {liveSyncConnected ? "Real-Time Sync Active" : "Local Mode"}
          </Badge>
          <Badge variant="verified" className="hidden sm:inline-flex">
            <ShieldCheck className="h-3.5 w-3.5" />
            eKYC &amp; PH Geo Passed
          </Badge>
        </div>
      </div>

      {/* Desktop Split-Screen Layout */}
      <div className="hidden lg:grid lg:grid-cols-12 gap-5 flex-1 min-h-[680px]">
        <div className="lg:col-span-5">
          <VideoPanel
            sessionId={session.id}
            enpName={session.enpName}
            clientName={session.clientName}
            witnessName={session.witnessName}
            location={session.location}
          />
        </div>
        <div className="lg:col-span-7">{DocumentAndSealPanel}</div>
      </div>

      {/* Mobile Tabbed Layout */}
      <div className="lg:hidden flex-1 flex flex-col">
        <Tabs defaultValue="video" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-3">
            <TabsTrigger value="video" className="gap-1.5">
              <Video className="h-3.5 w-3.5" />
              Video Call
            </TabsTrigger>
            <TabsTrigger value="document" className="gap-1.5">
              <FileText className="h-3.5 w-3.5" />
              Document &amp; Seal
            </TabsTrigger>
          </TabsList>
          <TabsContent value="video">
            <VideoPanel
              sessionId={session.id}
              enpName={session.enpName}
              clientName={session.clientName}
              witnessName={session.witnessName}
              location={session.location}
            />
          </TabsContent>
          <TabsContent value="document">{DocumentAndSealPanel}</TabsContent>
        </Tabs>
      </div>

      {/* Payment-Gate Modal */}
      <PaymentModal
        open={paymentOpen}
        onOpenChange={setPaymentOpen}
        enpFee={session.feePHP}
        documentTitle={uploadedFileName || session.documentTitle}
        notarialAct={session.notarialAct}
        clientName={session.clientName}
        witnessName={session.witnessName}
        enpName={session.enpName}
        referenceCode={session.referenceCode}
        sha256Hash={sealedHash}
        uploadedPdfBytes={uploadedPdfBytes}
        onPaid={async (realSha256) => {
          setIsPaid(true);
          setSealedHash(realSha256);
          syncSessionState(sessionId, {
            isPaid: true,
            sealedSha256: realSha256,
          });
          if (user) {
            const seq = await allocateNextENBNumber(user.uid);
            recordSealedENBEntry({
              entryNo: seq.entryNo,
              bookNo: seq.bookNo,
              pageNo: seq.pageNo,
              seriesOf: seq.seriesOf,
              referenceCode: session.referenceCode,
              documentTitle: uploadedFileName || session.documentTitle,
              notarialAct: session.notarialAct,
              parties: [
                session.clientName,
                ...(session.witnessName ? [`${session.witnessName} (Witness)`] : []),
              ],
              enpName: session.enpName,
              enpCommissionNo: "MKT-ENP-2025-0418",
              enpRollNo: "68412",
              timestamp: new Date().toISOString().replace("T", " ").slice(0, 19) + " PHT",
              location: "Makati City, Metro Manila",
              sha256Hash: realSha256,
              status: "Sealed",
              verificationPin: "241014",
              feePHP: session.feePHP,
              enpUid: user.uid,
            }).catch(() => {});
          }
        }}
      />
    </div>
  );
}
