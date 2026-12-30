import Link from "next/link";
import { NotarialSealMark } from "@/components/brand/notarial-seal-mark";

export function Footer() {
  return (
    <footer className="border-t border-stone-200 bg-[#FAF9F6] mt-auto">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-3.5">
            <div className="flex items-center gap-2.5">
              <NotarialSealMark className="h-7 w-7" />
              <span className="font-editorial text-lg font-semibold text-[#0B1220]">
                Selyo<span className="italic text-[#9A7B2C]">.ph</span>
              </span>
            </div>
            <p className="text-sm text-stone-600 max-w-md leading-relaxed">
              Electronic Notarization (REN &amp; IEN) and online legal consultation infrastructure designed for Philippine Electronic Notaries Public, banks, enterprises, and citizens pursuant to Supreme Court A.M. No. 24-10-14-SC.
            </p>
            <p className="font-mono text-[11px] text-stone-500 uppercase tracking-wider">
              AES-256 Vault · PDF-A / SHA-256 · RA 10173 DPA
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h4 className="font-mono text-[11px] uppercase tracking-[0.14em] text-stone-500">
              Platform
            </h4>
            <ul className="space-y-2 text-sm text-stone-700">
              <li>
                <Link href="/book" className="hover:text-[#0B1220] transition-colors">
                  Book REN / IEN Session
                </Link>
              </li>
              <li>
                <Link href="/templates" className="hover:text-[#0B1220] transition-colors">
                  Philippine Legal Templates
                </Link>
              </li>
              <li>
                <Link href="/vault" className="hover:text-[#0B1220] transition-colors">
                  Client Document Vault
                </Link>
              </li>
              <li>
                <Link href="/notary/dashboard" className="hover:text-[#0B1220] transition-colors">
                  ENP Workspace &amp; ENB
                </Link>
              </li>
              <li>
                <Link href="/verify" className="hover:text-[#0B1220] transition-colors">
                  Public Registry Verification
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h4 className="font-mono text-[11px] uppercase tracking-[0.14em] text-stone-500">
              Statutory Notice
            </h4>
            <p className="text-xs text-stone-500 leading-relaxed">
              Electronic notarial acts are performed exclusively by commissioned Philippine Electronic Notaries Public (ENPs). Notarial wills and depositions are explicitly excluded under Supreme Court A.M. No. 24-10-14-SC (2025 Rules on Electronic Notarization).
            </p>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-stone-200/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-stone-500">
          <p>© 2026 Selyo.PH Legal Technologies Inc. All rights reserved.</p>
          <p className="font-mono text-[11px] tabular-nums">
            Makati · BGC · Cebu · Cavite · UTC+8
          </p>
        </div>
      </div>
    </footer>
  );
}
