"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, QrCode, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NotarialSealMark } from "@/components/brand/notarial-seal-mark";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-stone-200 bg-[#FAF9F6]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-14 pb-16 sm:pt-20 sm:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          {/* Left Editorial Column */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-7 space-y-7"
          >
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-[#9A7B2C]" aria-hidden="true" />
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-stone-600">
                Supreme Court A.M. No. 24-10-14-SC · Philippines
              </span>
            </div>

            <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[56px] font-medium tracking-[-0.025em] text-[#0B1220] leading-[1.06]">
              Legally binding{" "}
              <span className="italic text-[#1E3A8A]">
                electronic notarization
              </span>
              , built for the Philippines.
            </h1>

            <p className="text-[15.5px] sm:text-lg text-stone-600 max-w-xl leading-relaxed font-normal">
              Appear before a Supreme Court-commissioned Electronic Notary Public via encrypted video, verify identity with PhilSys eKYC, and receive a tamper-evident, QR-sealed PDF-A instrument in minutes.
            </p>

            {/* Dual CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <Button asChild size="xl" variant="default">
                <Link href="/book?service=REN">
                  Book a Notary (REN / IEN)
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="xl" variant="outline">
                <Link href="/book?service=CONSULTATION">
                  Book Legal Consultation
                </Link>
              </Button>
            </div>

            {/* Architectural Metrics Ledger */}
            <div className="grid grid-cols-3 divide-x divide-stone-200 pt-6 border-t border-stone-200 max-w-lg">
              <div className="pr-4">
                <p className="font-editorial text-2xl sm:text-3xl font-medium text-[#0B1220] tabular-nums">
                  15 min
                </p>
                <p className="text-[11.5px] text-stone-500 mt-0.5">
                  Avg. REN Session
                </p>
              </div>
              <div className="px-4">
                <p className="font-editorial text-2xl sm:text-3xl font-medium text-[#0B1220] tabular-nums">
                  ₱700+
                </p>
                <p className="text-[11.5px] text-stone-500 mt-0.5">
                  Transparent PHP Fees
                </p>
              </div>
              <div className="pl-4">
                <p className="font-editorial text-2xl sm:text-3xl font-medium text-[#0B1220] tabular-nums">
                  SHA-256
                </p>
                <p className="text-[11.5px] text-stone-500 mt-0.5">
                  Tamper-Evident Seal
                </p>
              </div>
            </div>
          </motion.div>

          {/* Right: Tactile Layered Notarial Certificate Specimen */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08 }}
            className="lg:col-span-5 relative"
          >
            {/* Subtle stacked archival sheet behind */}
            <div
              className="hidden sm:block absolute -inset-2 translate-x-2 translate-y-2 rounded-xl border border-stone-200/80 bg-[#F4F1EA]"
              aria-hidden="true"
            />

            <div className="relative rounded-xl border border-stone-200 bg-white p-6 sm:p-7 shadow-[0_20px_50px_-24px_rgba(11,18,32,0.16)]">
              {/* Certificate Masthead */}
              <div className="flex items-start justify-between gap-4 pb-5 border-b border-stone-200">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-stone-400">
                    Republic of the Philippines
                  </p>
                  <h2 className="font-editorial text-xl font-semibold text-[#0B1220] mt-0.5">
                    Electronic Notarial Certificate
                  </h2>
                  <p className="font-mono text-[11px] text-stone-500 tabular-nums mt-1">
                    SLY-2026-8841-PH
                  </p>
                </div>
                <NotarialSealMark
                  variant="brass"
                  className="h-12 w-12 shrink-0"
                />
              </div>

              {/* Ruled Ledger Rows */}
              <dl className="divide-y divide-stone-100 text-xs my-1">
                <div className="py-2.5 flex items-center justify-between gap-4">
                  <dt className="text-stone-500">Instrument</dt>
                  <dd className="font-medium text-[#0B1220] text-right">
                    Special Power of Attorney (BPI)
                  </dd>
                </div>
                <div className="py-2.5 flex items-center justify-between gap-4">
                  <dt className="text-stone-500">Notarial Act</dt>
                  <dd className="font-medium text-[#0B1220]">
                    Acknowledgment · REN
                  </dd>
                </div>
                <div className="py-2.5 flex items-center justify-between gap-4">
                  <dt className="text-stone-500">Commissioned ENP</dt>
                  <dd className="font-medium text-[#0B1220]">
                    Atty. Maria Clara S. Reyes
                  </dd>
                </div>
                <div className="py-2.5 flex items-center justify-between gap-4">
                  <dt className="text-stone-500">Notarial Book</dt>
                  <dd className="font-mono text-[11px] text-[#0B1220] tabular-nums">
                    Doc. 142 · Page 29 · Book III · S. 2026
                  </dd>
                </div>
                <div className="py-2.5 flex items-center justify-between gap-4">
                  <dt className="text-stone-500">Timestamp</dt>
                  <dd className="font-mono text-[11px] text-[#0B1220] tabular-nums">
                    2026-12-30 13:14:22 PHT
                  </dd>
                </div>
              </dl>

              {/* Cryptographic Verification Footer */}
              <div className="mt-4 rounded-lg border border-stone-200 bg-[#FAF9F6] p-3.5 flex items-center gap-3.5">
                <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-md bg-white border border-stone-200 text-[#0B1220]">
                  <QrCode className="h-8 w-8" />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#065F46]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Sealed &amp; Bit-for-Bit Verifiable
                  </div>
                  <p className="font-mono text-[10px] text-stone-500 truncate">
                    sha256:8f434346648f6b96df89dda901c5176b
                  </p>
                  <div className="flex items-center gap-3 pt-0.5">
                    <Link
                      href="/verify/SLY-2026-8841-PH"
                      className="inline-flex items-center gap-0.5 text-[11px] font-medium text-[#1E3A8A] hover:underline"
                    >
                      Verify on Registry
                      <ArrowUpRight className="h-3 w-3" />
                    </Link>
                    <Link
                      href="/session/SES-2026-0418"
                      className="text-[11px] font-medium text-stone-600 hover:text-[#0B1220] hover:underline"
                    >
                      Open Session Room
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
