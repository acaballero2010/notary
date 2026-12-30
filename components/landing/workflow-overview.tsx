"use client";

import { motion } from "framer-motion";

const STEPS = [
  {
    step: "01",
    title: "Select ENP & Schedule",
    description:
      "Choose Remote (REN), In-Person (IEN), or Legal Consultation, then reserve a slot with an active Supreme Court-commissioned Electronic Notary Public.",
    meta: "Instant PHT Booking",
  },
  {
    step: "02",
    title: "Upload PDF & Verify ID",
    description:
      "Upload your PDF/PDF-A document (or generate a guided template), complete PhilSys eKYC liveness, and confirm Philippine territorial presence.",
    meta: "PhilSys eKYC + Geofence",
  },
  {
    step: "03",
    title: "Join Encrypted Video Room",
    description:
      "Meet your ENP in a recorded videoconference room. Sign live on-screen (mandatory for Jurats) as the ENP verifies identity and voluntariness.",
    meta: "Mandatory A/V Archive",
  },
  {
    step: "04",
    title: "Pay & Receive Sealed PDF-A",
    description:
      "Settle transparent PHP fees via GCash, Maya, or card. Download your sealed PDF certificate, BIR-ready e-OR, and public verification QR.",
    meta: "SHA-256 + ENB Logged",
  },
];

export function WorkflowOverview() {
  return (
    <section className="py-16 sm:py-22 bg-white border-b border-stone-200">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12 pb-6 border-b border-stone-200">
          <div className="max-w-xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#9A7B2C] mb-2">
              Procedure
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-medium tracking-[-0.02em] text-[#0B1220]">
              Four statutory steps from draft to sealed instrument
            </h2>
          </div>
          <p className="text-sm text-stone-500 max-w-sm leading-relaxed">
            Every session enforces the identity, recording, and Electronic Notarial Book safeguards mandated by A.M. No. 24-10-14-SC.
          </p>
        </div>

        {/* Architectural Horizontal Ledger (no boxed icon cards) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 divide-y md:divide-y-0 lg:divide-x divide-stone-200">
          {STEPS.map((item, idx) => (
            <motion.div
              key={item.step}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.4, delay: idx * 0.07 }}
              className="py-6 lg:py-2 lg:px-7 first:lg:pl-0 last:lg:pr-0 flex flex-col justify-between"
            >
              <div>
                <span className="font-editorial italic text-4xl font-light text-[#9A7B2C]/80 tabular-nums">
                  {item.step}
                </span>
                <h3 className="text-base font-semibold text-[#0B1220] mt-4 mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-stone-600 leading-relaxed">
                  {item.description}
                </p>
              </div>
              <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-stone-400 mt-6 pt-3 border-t border-stone-100">
                {item.meta}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
