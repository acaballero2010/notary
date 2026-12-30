import { NotarialSealMark } from "@/components/brand/notarial-seal-mark";

const TRUST_ITEMS = [
  {
    code: "01 / STATUTORY",
    title: "A.M. No. 24-10-14-SC Aligned",
    description:
      "Architected around Supreme Court Remote (REN) and In-Person (IEN) rules, mandatory live A/V capture, and sequential Electronic Notarial Book logging.",
  },
  {
    code: "02 / INTEGRITY",
    title: "SHA-256 & Public QR Registry",
    description:
      "Every sealed PDF-A carries an embedded cryptographic digest verifiable bit-for-bit by Philippine banks, SEC, and receiving government agencies.",
  },
  {
    code: "03 / PRIVACY",
    title: "RA 10173 Encrypted Vault",
    description:
      "Server-enforced party masking with rate-limited single-use PINs, AES-256 encrypted storage, and WORM audio-video archival.",
  },
  {
    code: "04 / STANDING",
    title: "Verified ENP Commissions",
    description:
      "Active Roll of Attorneys standing, IBP good standing, PTR/MCLE tracking, and automatic commission-expiry sealing lockouts.",
  },
];

export function TrustStrip() {
  return (
    <section className="bg-[#0B1220] text-[#FAF9F6] border-b border-stone-800">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-white/10">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#D4B45C] mb-2">
              Institutional Infrastructure
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-medium tracking-[-0.02em] text-white">
              Built for Philippine law offices, banks, and corporate secretaries.
            </h2>
          </div>
          <NotarialSealMark
            variant="light"
            className="h-12 w-12 opacity-80 shrink-0"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-white/10 pt-8">
          {TRUST_ITEMS.map((item) => (
            <div
              key={item.code}
              className="py-5 lg:py-0 lg:px-6 first:lg:pl-0 last:lg:pr-0 space-y-2.5"
            >
              <p className="font-mono text-[10px] tracking-[0.14em] text-[#D4B45C]">
                {item.code}
              </p>
              <h3 className="text-sm font-semibold text-white">
                {item.title}
              </h3>
              <p className="text-xs text-stone-400 leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
