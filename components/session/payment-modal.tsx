"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  CreditCard,
  Download,
  ExternalLink,
  Loader2,
  Lock,
  QrCode,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn, formatPHP } from "@/lib/utils";
import { PLATFORM_FEE_PHP, VAT_RATE } from "@/lib/mock-data";

interface PaymentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  enpFee: number;
  documentTitle: string;
  referenceCode: string;
  sha256Hash: string;
  onPaid: () => void;
}

const PAYMENT_METHODS = [
  { id: "gcash", label: "GCash", sub: "Instant e-Wallet", icon: Smartphone },
  { id: "maya", label: "Maya", sub: "Wallet / QRPh", icon: QrCode },
  { id: "card", label: "Visa / Mastercard", sub: "PH Debit or Credit", icon: CreditCard },
];

export function PaymentModal({
  open,
  onOpenChange,
  enpFee,
  documentTitle,
  referenceCode,
  sha256Hash,
  onPaid,
}: PaymentModalProps) {
  const [method, setMethod] = useState("gcash");
  const [status, setStatus] = useState<"review" | "processing" | "paid">("review");

  const subtotal = enpFee + PLATFORM_FEE_PHP;
  const vat = Math.round(subtotal * VAT_RATE * 100) / 100;
  const total = subtotal + vat;

  const handlePay = () => {
    setStatus("processing");
    setTimeout(() => {
      setStatus("paid");
      onPaid();
    }, 1100);
  };

  const handleDownloadMock = () => {
    const content = [
      "SELYO.PH — ELECTRONICALLY NOTARIZED DOCUMENT RECEIPT",
      "Compliant with Supreme Court A.M. No. 24-10-14-SC",
      `Reference Code: ${referenceCode}`,
      `Document: ${documentTitle}`,
      `SHA-256 Digest: ${sha256Hash}`,
      `Status: SEALED & VERIFIED`,
      `Verify online at: /verify/${referenceCode}`,
    ].join("\n");
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${referenceCode}_Sealed_Certificate.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        {status !== "paid" ? (
          <>
            <DialogHeader>
              <div className="flex items-center gap-2 mb-1">
                <Badge variant="compliant">Payment Gate</Badge>
                <span className="text-xs text-slate-400 tabular-nums">
                  {referenceCode}
                </span>
              </div>
              <DialogTitle>Release QR-Sealed PDF-A</DialogTitle>
              <DialogDescription>
                Complete payment to unlock and download your tamper-proof electronically notarized document.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              {/* Fee Breakdown */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2 text-xs">
                <p className="font-semibold text-slate-900 truncate mb-2">
                  {documentTitle}
                </p>
                <div className="flex justify-between tabular-nums">
                  <span className="text-slate-500">ENP Notarial Fee</span>
                  <span className="font-medium text-slate-900">{formatPHP(enpFee)}</span>
                </div>
                <div className="flex justify-between tabular-nums">
                  <span className="text-slate-500">Platform, ENB &amp; Vault Fee</span>
                  <span className="font-medium text-slate-900">
                    {formatPHP(PLATFORM_FEE_PHP)}
                  </span>
                </div>
                <div className="flex justify-between tabular-nums">
                  <span className="text-slate-500">VAT (12%)</span>
                  <span className="font-medium text-slate-900">{formatPHP(vat)}</span>
                </div>
                <div className="flex justify-between items-baseline pt-2 border-t border-slate-200 tabular-nums">
                  <span className="text-sm font-bold text-slate-900">Amount Due</span>
                  <span className="text-lg font-bold text-slate-900">
                    {formatPHP(total)}
                  </span>
                </div>
              </div>

              {/* Payment Methods */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-700">
                  Select Philippine Payment Channel
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {PAYMENT_METHODS.map((m) => {
                    const Icon = m.icon;
                    const active = method === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setMethod(m.id)}
                        className={cn(
                          "rounded-xl border p-3 text-left transition-all cursor-pointer",
                          active
                            ? "border-blue-600 bg-blue-50/50 ring-1 ring-blue-600"
                            : "border-slate-200 hover:border-slate-300"
                        )}
                      >
                        <Icon className="h-4 w-4 text-slate-700 mb-1.5" />
                        <p className="text-xs font-semibold text-slate-900">
                          {m.label}
                        </p>
                        <p className="text-[10px] text-slate-500">{m.sub}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <Button
                type="button"
                size="lg"
                variant="emerald"
                className="w-full"
                onClick={handlePay}
                disabled={status === "processing"}
              >
                {status === "processing" ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Processing Payment &amp; Hashing PDF-A...
                  </>
                ) : (
                  <>
                    <Lock className="h-4 w-4" />
                    Pay {formatPHP(total)} &amp; Release Document
                  </>
                )}
              </Button>
            </div>
          </>
        ) : (
          <div className="text-center space-y-4 py-2">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <Badge variant="verified" className="mb-2">
                <ShieldCheck className="h-3 w-3" />
                Sealed &amp; Logged in ENB
              </Badge>
              <DialogTitle className="text-center">
                Document Ready for Download
              </DialogTitle>
              <DialogDescription className="text-center mt-1">
                Logged as Doc. No. 142 · Page 29 · Book III · Series of 2026
              </DialogDescription>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-left space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">Verification Code</span>
                <span className="font-mono font-bold text-slate-900 tabular-nums">
                  {referenceCode}
                </span>
              </div>
              <p className="font-mono text-[10px] text-slate-500 break-all">
                SHA-256: {sha256Hash}
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <Button
                type="button"
                variant="default"
                size="lg"
                className="w-full"
                onClick={handleDownloadMock}
              >
                <Download className="h-4 w-4" />
                Download Sealed PDF-A Certificate
              </Button>
              <Button asChild variant="outline" size="default" className="w-full">
                <Link href={`/verify/${referenceCode}`}>
                  Open Public Verification Page
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
