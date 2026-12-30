import { ShieldCheck, QrCode, Lock, Scale } from "lucide-react";

const TRUST_ITEMS = [
  {
    icon: Scale,
    title: "A.M. No. 24-10-14-SC Aligned",
    description:
      "Built around Supreme Court workflows for Remote (REN) and In-Person (IEN) Electronic Notarization, including mandatory A/V capture and ENB logging.",
  },
  {
    icon: QrCode,
    title: "Tamper-Proof Hash & QR Verification",
    description:
      "Every sealed PDF-A carries an embedded SHA-256 cryptographic digest and public QR code verifiable instantaneously by Philippine banks and government agencies.",
  },
  {
    icon: Lock,
    title: "AES-256 Encrypted Notarial Vault",
    description:
      "Documents, PhilSys eKYC artifacts, and video session recordings are encrypted at rest and in transit in strict compliance with the Data Privacy Act (RA 10173).",
  },
  {
    icon: ShieldCheck,
    title: "Verified ENP Credentials",
    description:
      "Every notary is vetted against the Supreme Court Roll of Attorneys, IBP good standing, and active Electronic Notarial Commission records.",
  },
];

export function TrustStrip() {
  return (
    <section className="py-16 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-200 bg-slate-900 text-white p-6 sm:p-10">
          <div className="max-w-2xl mb-8">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-2">
              Institutional Security &amp; Compliance
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Trusted infrastructure for banks, enterprises, and Philippine law offices
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {TRUST_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="space-y-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 text-emerald-400 border border-white/10">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-sm font-semibold text-white">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
