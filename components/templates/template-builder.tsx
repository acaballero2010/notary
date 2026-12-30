"use client";

import React, { useState } from "react";
import Link from "next/link";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import {
  ArrowRight,
  CheckCircle2,
  Download,
  FileText,
  Sparkles,
  Scale,
} from "lucide-react";
import { downloadPdfBytes } from "@/lib/pdf-seal-service";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface TemplateDef {
  id: string;
  title: string;
  recommendedAct: "Acknowledgment" | "Jurat";
  subtitle: string;
  partyLabel: string;
  counterpartyLabel: string;
  purposePlaceholder: string;
}

const TEMPLATES: TemplateDef[] = [
  {
    id: "spa",
    title: "Special Power of Attorney (SPA)",
    recommendedAct: "Acknowledgment",
    subtitle: "Authorize a representative for BPI/BDO banking, Pag-IBIG, or property transactions.",
    partyLabel: "Principal's Full Legal Name",
    counterpartyLabel: "Attorney-in-Fact's Full Name",
    purposePlaceholder: "Process housing loan documents and claim Transfer Certificate of Title at BPI Makati",
  },
  {
    id: "affidavit-loss",
    title: "Affidavit of Loss",
    recommendedAct: "Jurat",
    subtitle: "Sworn statement for lost PhilSys ID, PRC Card, Passbook, or Land Title (unsigned draft for live Jurat).",
    partyLabel: "Affiant's Full Legal Name",
    counterpartyLabel: "Lost Item / ID Number",
    purposePlaceholder: "PRC Professional Identification Card No. 0148291 lost on December 20, 2026 in Makati City",
  },
  {
    id: "sec-cert",
    title: "Secretary's Certificate",
    recommendedAct: "Acknowledgment",
    subtitle: "Corporate Secretary certification of Board Resolutions for Philippine banks and SEC filings.",
    partyLabel: "Corporate Secretary's Full Name",
    counterpartyLabel: "Corporation Name & SEC Reg. No.",
    purposePlaceholder: "Opening of corporate payroll account and designation of authorized signatories with Metrobank",
  },
  {
    id: "travel-consent",
    title: "Affidavit of Support & Travel Consent",
    recommendedAct: "Jurat",
    subtitle: "Parental consent for a minor Filipino child traveling abroad (DSWD / Bureau of Immigration).",
    partyLabel: "Parent / Legal Guardian Full Name",
    counterpartyLabel: "Minor Child's Full Name & Destination",
    purposePlaceholder: "Authorizing minor child to travel to Tokyo, Japan from January 10 to 18, 2027",
  },
];

export function TemplateBuilder() {
  const [selectedId, setSelectedId] = useState(TEMPLATES[0].id);
  const [partyName, setPartyName] = useState("Juan Carlos M. Dela Cruz");
  const [counterparty, setCounterparty] = useState("Elena R. Dela Cruz");
  const [city, setCity] = useState("Quezon City, Metro Manila");
  const [purpose, setPurpose] = useState(TEMPLATES[0].purposePlaceholder);
  const [generated, setGenerated] = useState(false);

  const tpl = TEMPLATES.find((t) => t.id === selectedId) ?? TEMPLATES[0];

  const handleSelect = (next: TemplateDef) => {
    setSelectedId(next.id);
    setPurpose(next.purposePlaceholder);
    setGenerated(false);
  };

  const handleGeneratePdf = async (e: React.FormEvent) => {
    e.preventDefault();
    const pdfDoc = await PDFDocument.create();
    pdfDoc.setTitle(tpl.title);
    pdfDoc.setProducer("Selyo.PH Guided Philippine Legal Templates");

    const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);

    const page = pdfDoc.addPage([595, 842]);
    const { width, height } = page.getSize();
    const navy = rgb(0.059, 0.09, 0.165);
    const slate = rgb(0.39, 0.45, 0.54);

    page.drawText("REPUBLIC OF THE PHILIPPINES )", {
      x: 56,
      y: height - 72,
      size: 10,
      font: fontBold,
      color: navy,
    });
    page.drawText(`${city.toUpperCase()} ) S.S.`, {
      x: 56,
      y: height - 88,
      size: 10,
      font: fontBold,
      color: navy,
    });

    page.drawText(tpl.title.toUpperCase(), {
      x: 56,
      y: height - 134,
      size: 14,
      font: fontBold,
      color: navy,
    });

    const bodyParagraph =
      tpl.recommendedAct === "Jurat"
        ? `I, ${partyName}, of legal age, Filipino citizen, and resident of ${city}, Philippines, after having been duly sworn in accordance with law, hereby depose and state that: Regarding ${counterparty}, ${purpose}. I am executing this affidavit freely and voluntarily for all legal intents and purposes.`
        : `KNOW ALL MEN BY THESE PRESENTS: I, ${partyName}, of legal age, Filipino citizen, and resident of ${city}, Philippines, do hereby name, constitute, and appoint ${counterparty} to act on my behalf for the following specific purpose: ${purpose}.`;

    let y = height - 170;
    const words = bodyParagraph.split(" ");
    let line = "";
    for (const word of words) {
      if ((line + " " + word).trim().length > 82) {
        page.drawText(line.trim(), { x: 56, y, size: 10.5, font: fontRegular, color: navy });
        y -= 16;
        line = word;
      } else {
        line = (line + " " + word).trim();
      }
    }
    if (line.trim()) {
      page.drawText(line.trim(), { x: 56, y, size: 10.5, font: fontRegular, color: navy });
      y -= 36;
    }

    page.drawText(
      "IN WITNESS WHEREOF, I have hereunto set my hand via Remote Electronic Notarization under A.M. No. 24-10-14-SC.",
      { x: 56, y, size: 10, font: fontRegular, color: navy }
    );

    y -= 64;
    page.drawLine({
      start: { x: 56, y },
      end: { x: 260, y },
      thickness: 1,
      color: navy,
    });
    page.drawText(partyName, { x: 56, y: y - 16, size: 10, font: fontBold, color: navy });
    page.drawText(
      tpl.recommendedAct === "Jurat"
        ? "(Leave Unsigned — Sign Live During REN Video Session)"
        : "(Principal Signer)",
      { x: 56, y: y - 30, size: 8.5, font: fontRegular, color: slate }
    );

    y -= 86;
    page.drawText(tpl.recommendedAct.toUpperCase(), {
      x: 56,
      y,
      size: 11,
      font: fontBold,
      color: navy,
    });
    page.drawText(
      tpl.recommendedAct === "Jurat"
        ? "SUBSCRIBED AND SWORN to before me via Remote Electronic Notarization, affiant exhibiting competent proof of identity."
        : "BEFORE ME, an Electronic Notary Public, personally appeared the above-named Principal via encrypted videoconference and acknowledged this instrument as their free and voluntary act.",
      { x: 56, y: y - 18, size: 9, font: fontRegular, color: slate, maxWidth: width - 112 }
    );

    const bytes = await pdfDoc.save();
    const safeFilename = `${tpl.id}_${tpl.recommendedAct === "Jurat" ? "Unsigned_" : ""}Draft.pdf`;
    downloadPdfBytes(bytes, safeFilename);
    setGenerated(true);
  };

  return (
    <div className="mx-auto max-w-6xl w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <div className="max-w-2xl">
        <Badge variant="compliant" className="mb-2">
          <Scale className="h-3 w-3" />
          A.M. No. 24-10-14-SC Ready Drafts
        </Badge>
        <h1 className="font-editorial text-3xl sm:text-4xl font-medium tracking-[-0.02em] text-[#0B1220]">
          Guided Philippine Legal Templates
        </h1>
        <p className="text-sm sm:text-base text-stone-600 mt-1.5">
          Generate clean, properly formatted Philippine legal PDFs with compliant Acknowledgment or unsigned Jurat blocks—ready to upload into your REN session.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Template Selector */}
        <div className="lg:col-span-5 space-y-3">
          {TEMPLATES.map((t) => {
            const active = t.id === tpl.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => handleSelect(t)}
                className={cn(
                  "w-full text-left rounded-xl border p-4 transition-all cursor-pointer",
                  active
                    ? "border-[#0B1220] bg-[#FAF9F6] ring-1 ring-[#0B1220]"
                    : "border-stone-200 bg-white hover:border-stone-300"
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-sm font-bold text-[#0B1220]">
                    {t.title}
                  </span>
                  <Badge variant={t.recommendedAct === "Jurat" ? "warning" : "verified"} className="text-[10px] shrink-0">
                    {t.recommendedAct}
                  </Badge>
                </div>
                <p className="text-xs text-stone-600 mt-1 leading-relaxed">
                  {t.subtitle}
                </p>
              </button>
            );
          })}
        </div>

        {/* Form Builder */}
        <div className="lg:col-span-7 rounded-2xl border border-stone-200 bg-white p-6 shadow-2xs space-y-5">
          <div className="flex items-center justify-between border-b border-stone-100 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0B1220] text-white">
                <FileText className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#0B1220]">{tpl.title}</h2>
                <p className="text-xs text-stone-500">
                  Recommended Notarial Act: <strong>{tpl.recommendedAct}</strong>
                </p>
              </div>
            </div>
            <Sparkles className="h-4 w-4 text-[#1E3A8A]" />
          </div>

          <form onSubmit={handleGeneratePdf} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-stone-700 block mb-1">
                {tpl.partyLabel}
              </label>
              <Input
                required
                value={partyName}
                onChange={(e) => setPartyName(e.target.value)}
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-stone-700 block mb-1">
                {tpl.counterpartyLabel}
              </label>
              <Input
                required
                value={counterparty}
                onChange={(e) => setCounterparty(e.target.value)}
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-stone-700 block mb-1">
                City / Municipality (Philippines)
              </label>
              <Input
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-stone-700 block mb-1">
                Specific Purpose / Statement of Facts
              </label>
              <textarea
                required
                rows={3}
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                className="flex w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-[#0B1220] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]"
              />
            </div>

            {generated && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#065F46] shrink-0" />
                <span>
                  Clean PDF draft downloaded! Upload it directly into the Booking Wizard to schedule your REN session.
                </span>
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-2">
              <Button type="submit" size="lg" variant="default">
                <Download className="h-4 w-4" />
                Download Ready-to-Notarize PDF
              </Button>
              <Button asChild size="lg" variant="blue">
                <Link href={`/book?service=REN&act=${encodeURIComponent(tpl.recommendedAct)}`}>
                  Book REN with this Act
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
