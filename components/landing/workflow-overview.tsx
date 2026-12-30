"use client";

import { motion } from "framer-motion";
import { CalendarCheck, FileUp, Video, ShieldCheck } from "lucide-react";

const STEPS = [
  {
    step: "01",
    title: "Choose ENP & Schedule",
    description:
      "Select Remote (REN), In-Person (IEN), or Legal Consultation, then pick an available Supreme Court-commissioned Electronic Notary Public.",
    icon: CalendarCheck,
    badge: "Instant Booking",
  },
  {
    step: "02",
    title: "Upload PDF & Verify ID",
    description:
      "Upload your PDF/PDF-A document, add signers or witnesses, and complete PhilSys/Government ID eKYC with Philippine geolocation confirmation.",
    icon: FileUp,
    badge: "PhilSys eKYC",
  },
  {
    step: "03",
    title: "Join Built-in Video Session",
    description:
      "Meet your ENP in an encrypted, recorded video room. Sign live on-screen (mandatory for Jurats) as the ENP verifies identity and voluntariness.",
    icon: Video,
    badge: "Recorded A/V",
  },
  {
    step: "04",
    title: "Pay & Receive QR-Sealed Document",
    description:
      "Settle transparent PHP fees via GCash, Maya, or card. Download your PDF-A with electronic seal, ENB entry number, and public verification QR.",
    icon: ShieldCheck,
    badge: "SHA-256 Sealed",
  },
];

export function WorkflowOverview() {
  return (
    <section className="py-16 sm:py-20 bg-slate-50 border-b border-slate-200">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-700 mb-2">
            How eNotarization Works
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Four compliant steps from upload to sealed PDF-A
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-slate-600">
            Every step enforces the identity, recording, and Electronic Notarial Book safeguards mandated by A.M. No. 24-10-14-SC.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {STEPS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                className="relative rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xs hover:shadow-md hover:border-slate-300 transition-all flex flex-col"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-900 text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="text-xs font-bold text-slate-300 tabular-nums">
                    STEP {item.step}
                  </span>
                </div>
                <h3 className="text-base font-semibold text-slate-900 mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed flex-1">
                  {item.description}
                </p>
                <div className="mt-4 pt-3 border-t border-slate-100">
                  <span className="inline-flex items-center rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700">
                    {item.badge}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
