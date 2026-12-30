import Link from "next/link";
import { ShieldCheck, Lock, FileCheck2, Scale } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white mt-auto">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <span className="text-base font-bold tracking-tight text-slate-900">
                Selyo<span className="text-blue-700">.PH</span>
              </span>
            </div>
            <p className="text-sm text-slate-500 max-w-md leading-relaxed">
              Institutional electronic notarization (REN &amp; IEN) and online legal consultation infrastructure built for Philippine Electronic Notaries Public, banks, enterprises, and citizens under Supreme Court A.M. No. 24-10-14-SC.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 text-emerald-600" />
                AES-256 Encrypted Vault
              </span>
              <span className="inline-flex items-center gap-1.5">
                <FileCheck2 className="h-3.5 w-3.5 text-blue-700" />
                PDF-A &amp; SHA-256 Sealed
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Scale className="h-3.5 w-3.5 text-slate-700" />
                DPA (RA 10173) Compliant
              </span>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 mb-3">
              Portals
            </h4>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>
                <Link href="/book" className="hover:text-slate-900 transition-colors">
                  Book REN / IEN Session
                </Link>
              </li>
              <li>
                <Link href="/session/SES-2026-0418" className="hover:text-slate-900 transition-colors">
                  Live Notarization Room
                </Link>
              </li>
              <li>
                <Link href="/notary/dashboard" className="hover:text-slate-900 transition-colors">
                  ENP Workspace &amp; ENB
                </Link>
              </li>
              <li>
                <Link href="/verify" className="hover:text-slate-900 transition-colors">
                  Public QR Verification
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 mb-3">
              Regulatory Notice
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Electronic notarial acts are performed exclusively by commissioned Philippine Electronic Notaries Public (ENPs). Notarial wills and depositions are excluded pursuant to A.M. No. 24-10-14-SC.
            </p>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <p>© 2026 Selyo.PH Legal Technologies Inc. (Demo Application). All rights reserved.</p>
          <p className="tabular-nums">Makati · BGC · Cebu · Cavite, Philippines</p>
        </div>
      </div>
    </footer>
  );
}
