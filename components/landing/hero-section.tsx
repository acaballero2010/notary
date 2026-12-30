"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  FileCheck2,
  Lock,
  QrCode,
  ShieldCheck,
  Video,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-slate-200 bg-white">
      {/* Subtle architectural grid background */}
      <div
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:48px_48px] opacity-[0.28]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-blue-50/60 to-transparent"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Copy */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="compliant" className="px-3 py-1 text-xs">
                <ShieldCheck className="h-3.5 w-3.5" />
                Supreme Court A.M. No. 24-10-14-SC Compliant
              </Badge>
              <Badge variant="verified" className="px-3 py-1 text-xs">
                <CheckCircle2 className="h-3.5 w-3.5" />
                REN &amp; IEN Ready
              </Badge>
            </div>

            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.12]">
              Legally binding{" "}
              <span className="text-blue-700">Electronic Notarization</span>{" "}
              anywhere in the Philippines.
            </h1>

            <p className="text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
              Connect with commissioned Philippine Electronic Notaries Public (ENPs) via encrypted video, verify your identity with PhilSys eKYC, and receive tamper-proof, QR-sealed PDF-A documents in minutes.
            </p>

            {/* Dual CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <Button asChild size="xl" variant="default" className="shadow-sm">
                <Link href="/book?service=REN">
                  Book a Notary (REN / IEN)
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="xl" variant="outline">
                <Link href="/book?service=CONSULTATION">
                  <Calendar className="h-4 w-4 text-blue-700" />
                  Book Legal Consultation
                </Link>
              </Button>
            </div>

            {/* Key metrics strip */}
            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-100 max-w-lg">
              <div>
                <p className="text-lg sm:text-xl font-bold text-slate-900 tabular-nums">
                  15 min
                </p>
                <p className="text-xs text-slate-500">Avg. REN Turnaround</p>
              </div>
              <div>
                <p className="text-lg sm:text-xl font-bold text-slate-900 tabular-nums">
                  ₱700+
                </p>
                <p className="text-xs text-slate-500">Transparent PHP Fees</p>
              </div>
              <div>
                <p className="text-lg sm:text-xl font-bold text-slate-900 tabular-nums">
                  SHA-256
                </p>
                <p className="text-xs text-slate-500">Tamper-Proof Seal</p>
              </div>
            </div>
          </motion.div>

          {/* Right Institutional Document Preview Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-5"
          >
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xl shadow-slate-900/5">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <FileCheck2 className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-900">
                      Electronic Notarial Certificate
                    </p>
                    <p className="text-[11px] text-slate-500 tabular-nums">
                      Ref: SLY-2026-8841-PH
                    </p>
                  </div>
                </div>
                <Badge variant="verified">
                  <CheckCircle2 className="h-3 w-3" />
                  Sealed
                </Badge>
              </div>

              <div className="py-4 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Document</span>
                  <span className="font-medium text-slate-900 text-right">
                    Special Power of Attorney (BPI)
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Notarial Act</span>
                  <span className="font-medium text-slate-900">
                    Acknowledgment (REN)
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Commissioned ENP</span>
                  <span className="font-medium text-slate-900">
                    Atty. Maria Clara S. Reyes
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">ENB Registry</span>
                  <span className="font-medium text-slate-900 tabular-nums">
                    Doc. 142 · Page 29 · Book III · S. 2026
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Timestamp</span>
                  <span className="font-medium text-slate-900 tabular-nums">
                    2026-12-30 13:14:22 PHT
                  </span>
                </div>
              </div>

              {/* Cryptographic Seal Strip */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 flex items-center gap-3.5">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-white border border-slate-200 text-slate-900 shadow-2xs">
                  <QrCode className="h-9 w-9" />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700">
                    <Lock className="h-3 w-3" />
                    Cryptographic Integrity Verified
                  </div>
                  <p className="font-mono text-[10px] text-slate-500 truncate">
                    SHA-256: 8f434346648f6b96df89dda901c5176b...
                  </p>
                  <Link
                    href="/verify/SLY-2026-8841-PH"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 hover:underline"
                  >
                    Verify on Public Registry
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <Video className="h-3.5 w-3.5 text-blue-700" />
                  Encrypted A/V Recording Archived
                </span>
                <Link
                  href="/session/SES-2026-0418"
                  className="font-medium text-slate-700 hover:text-slate-900 underline underline-offset-2"
                >
                  Preview Session Room
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
