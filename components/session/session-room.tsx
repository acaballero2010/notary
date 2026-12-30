"use client";

import React, { useState } from "react";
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
} from "lucide-react";
import { NOTARIZATION_REQUESTS, type NotarizationRequest } from "@/lib/mock-data";
import { useAuth } from "@/lib/auth-context";
import { recordSealedENBEntry } from "@/lib/firestore-service";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { VideoPanel } from "@/components/session/video-panel";
import { PaymentModal } from "@/components/session/payment-modal";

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

  const [principalSigned, setPrincipalSigned] = useState(false);
  const [witnessSigned, setWitnessSigned] = useState(false);
  const [enpSealed, setEnpSealed] = useState(false);
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({
    "id-match": true,
    "geo-ph": true,
    voluntary: false,
    "act-rule": false,
  });
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [isPaid, setIsPaid] = useState(false);

  const allChecklistComplete = CHECKLIST_ITEMS.every(
    (item) => checkedItems[item.id]
  );

  const toggleCheck = (id: string, checked: boolean) => {
    setCheckedItems((prev) => ({ ...prev, [id]: checked }));
  };

  const handleSealAndRelease = () => {
    if (!principalSigned) setPrincipalSigned(true);
    if (!witnessSigned) setWitnessSigned(true);
    setEnpSealed(true);
    setPaymentOpen(true);
  };

  const DocumentAndSealPanel = (
    <div className="flex flex-col h-full rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
      {/* Document Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-slate-50 border-b border-slate-200">
        <div className="flex items-center gap-2 min-w-0">
          <FileText className="h-4 w-4 text-blue-700 shrink-0" />
          <span className="text-xs font-semibold text-slate-900 truncate">
            {session.documentTitle}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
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
      <div className="flex-1 overflow-y-auto p-4 sm:p-5 bg-slate-100/70 space-y-4">
        {/* Simulated PDF Page */}
        <div className="mx-auto max-w-xl rounded-lg border border-slate-300 bg-white p-6 sm:p-8 shadow-sm text-slate-800 space-y-4 text-xs leading-relaxed">
          <div className="text-center space-y-1 border-b border-slate-200 pb-4">
            <p className="text-[10px] uppercase tracking-widest text-slate-500">
              Republic of the Philippines · City of Makati
            </p>
            <h3 className="text-sm font-bold tracking-wide text-slate-900 uppercase">
              Special Power of Attorney
            </h3>
            <p className="text-[10px] text-slate-400 tabular-nums">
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

          {/* Interactive Signature Placeholders */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4">
            {/* Principal Signature Box */}
            <button
              type="button"
              onClick={() => setPrincipalSigned(true)}
              className={cn(
                "rounded-lg border-2 border-dashed p-3 text-left transition-all cursor-pointer",
                principalSigned
                  ? "border-emerald-500 bg-emerald-50/50"
                  : "border-blue-400 bg-blue-50/40 hover:bg-blue-50"
              )}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  Principal Signer
                </span>
                {principalSigned ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <PenTool className="h-3.5 w-3.5 text-blue-600" />
                )}
              </div>
              {principalSigned ? (
                <div>
                  <p className="font-serif italic text-base text-slate-900">
                    {session.clientName}
                  </p>
                  <p className="text-[9px] text-emerald-700 font-mono tabular-nums mt-0.5">
                    e-Signed 2026-12-30 13:12:04 PHT
                  </p>
                </div>
              ) : (
                <p className="text-xs font-medium text-blue-700 py-1">
                  Click to place Principal e-Signature
                </p>
              )}
            </button>

            {/* Witness Signature Box */}
            <button
              type="button"
              onClick={() => setWitnessSigned(true)}
              className={cn(
                "rounded-lg border-2 border-dashed p-3 text-left transition-all cursor-pointer",
                witnessSigned
                  ? "border-emerald-500 bg-emerald-50/50"
                  : "border-slate-300 bg-slate-50 hover:border-blue-400"
              )}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  Instrumental Witness
                </span>
                {witnessSigned ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <PenTool className="h-3.5 w-3.5 text-slate-400" />
                )}
              </div>
              {witnessSigned ? (
                <div>
                  <p className="font-serif italic text-base text-slate-900">
                    {session.witnessName || "Elena R. Dela Cruz"}
                  </p>
                  <p className="text-[9px] text-emerald-700 font-mono tabular-nums mt-0.5">
                    e-Signed 2026-12-30 13:12:41 PHT
                  </p>
                </div>
              ) : (
                <p className="text-xs font-medium text-slate-600 py-1">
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
                ? "border-emerald-600 bg-emerald-50/40"
                : "border-dashed border-slate-300 bg-slate-50"
            )}
          >
            {enpSealed ? (
              <div className="flex items-center gap-3.5">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-white border border-emerald-300 text-slate-900">
                  <QrCode className="h-9 w-9" />
                </div>
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-800">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    ELECTRONIC NOTARIAL SEAL APPLIED
                  </div>
                  <p className="text-[11px] font-semibold text-slate-900">
                    {session.enpName} · Commission No. MKT-ENP-2025-0418
                  </p>
                  <p className="text-[10px] text-slate-600 tabular-nums">
                    Doc. No. 142 · Page No. 29 · Book No. III · Series of 2026
                  </p>
                  <p className="font-mono text-[9px] text-slate-500 truncate">
                    SHA-256: {session.sha256Hash}
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2 text-slate-500">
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
        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
              <FileCheck2 className="h-4 w-4 text-blue-700" />
              ENP Identity Verification Checklist
            </h4>
            <span className="text-[11px] font-medium text-slate-500 tabular-nums">
              {Object.values(checkedItems).filter(Boolean).length} /{" "}
              {CHECKLIST_ITEMS.length} verified
            </span>
          </div>

          <div className="space-y-2.5">
            {CHECKLIST_ITEMS.map((item) => (
              <label
                key={item.id}
                className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer"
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
      <div className="p-4 bg-white border-t border-slate-200 space-y-2.5">
        {!allChecklistComplete && (
          <p className="text-[11px] text-amber-700 flex items-center gap-1.5">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            Complete all 4 ENP verification checklist items to enable electronic sealing.
          </p>
        )}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
          <div className="text-xs text-slate-500">
            Session ID:{" "}
            <span className="font-mono font-semibold text-slate-900 tabular-nums">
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
              ? "View Sealed Certificate & Receipt"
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
              <h1 className="text-base sm:text-lg font-bold text-slate-900">
                Live Notarization Session Room
              </h1>
              <Badge variant="compliant" className="tabular-nums">
                {session.serviceType}
              </Badge>
            </div>
            <p className="text-xs text-slate-500 tabular-nums">
              {session.id} · {session.enpName} · {session.scheduledTime}
            </p>
          </div>
        </div>

        <Badge variant="verified" className="hidden sm:inline-flex">
          <ShieldCheck className="h-3.5 w-3.5" />
          PhilSys eKYC &amp; PH Geolocation Passed
        </Badge>
      </div>

      {/* Desktop Split-Screen Layout */}
      <div className="hidden lg:grid lg:grid-cols-12 gap-5 flex-1 min-h-[680px]">
        <div className="lg:col-span-5">
          <VideoPanel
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
        documentTitle={session.documentTitle}
        referenceCode={session.referenceCode}
        sha256Hash={session.sha256Hash}
        onPaid={() => {
          setIsPaid(true);
          if (user) {
            recordSealedENBEntry({
              entryNo: "Doc. No. 142",
              bookNo: "Book III",
              pageNo: "Page 29",
              seriesOf: "Series of 2026",
              referenceCode: session.referenceCode,
              documentTitle: session.documentTitle,
              notarialAct: session.notarialAct,
              parties: [
                session.clientName,
                ...(session.witnessName ? [`${session.witnessName} (Witness)`] : []),
              ],
              enpName: session.enpName,
              enpCommissionNo: "MKT-ENP-2025-0418",
              enpRollNo: "68412",
              timestamp: "2026-12-30 13:14:22 PHT",
              location: "Makati City, Metro Manila",
              sha256Hash: session.sha256Hash,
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
