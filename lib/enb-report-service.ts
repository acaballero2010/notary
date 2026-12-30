import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import type { ENBEntry } from "./mock-data";

export interface MonthlyReportOptions {
  enpName: string;
  enpRollNo: string;
  enpCommissionNo: string;
  ibpChapter: string;
  location: string;
  periodLabel: string;
  entries: ENBEntry[];
}

/**
 * Generates an official Supreme Court A.M. No. 24-10-14-SC Monthly
 * Electronic Notarial Book (ENB) Report PDF for submission to the
 * Office of the Clerk of Court / Executive Judge.
 */
export async function generateMonthlyENBReportPdf(
  opts: MonthlyReportOptions
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(`Monthly Electronic Notarial Book Report — ${opts.periodLabel}`);
  pdfDoc.setAuthor(opts.enpName);
  pdfDoc.setProducer("Selyo.PH Electronic Notarization Platform");

  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontMono = await pdfDoc.embedFont(StandardFonts.Courier);

  // Landscape A4 (842 x 595 pt) for clean tabular ENB register
  const page = pdfDoc.addPage([842, 595]);
  const { width, height } = page.getSize();

  const navy = rgb(0.059, 0.09, 0.165);
  const blue = rgb(0.114, 0.306, 0.847);
  const slate = rgb(0.392, 0.455, 0.545);
  const border = rgb(0.85, 0.88, 0.92);
  const rowAlt = rgb(0.973, 0.98, 0.988);

  // Header
  page.drawRectangle({
    x: 32,
    y: height - 96,
    width: width - 64,
    height: 64,
    color: navy,
  });
  page.drawText("SUPREME COURT OF THE PHILIPPINES · OFFICE OF THE CLERK OF COURT", {
    x: 48,
    y: height - 52,
    size: 8.5,
    font: fontBold,
    color: rgb(0.65, 0.72, 0.82),
  });
  page.drawText("MONTHLY ELECTRONIC NOTARIAL BOOK (ENB) REPORT — A.M. NO. 24-10-14-SC", {
    x: 48,
    y: height - 70,
    size: 13,
    font: fontBold,
    color: rgb(1, 1, 1),
  });
  page.drawText(
    `ENP: ${opts.enpName}  |  Roll #${opts.enpRollNo}  |  Commission: ${opts.enpCommissionNo}  |  Period: ${opts.periodLabel}`,
    {
      x: 48,
      y: height - 86,
      size: 8.5,
      font: fontRegular,
      color: rgb(0.82, 0.87, 0.94),
    }
  );

  // Summary KPIs
  const sealedCount = opts.entries.filter((e) => e.status === "Sealed").length;
  const totalFees = opts.entries.reduce((sum, e) => sum + e.feePHP, 0);

  page.drawText(
    `Jurisdiction: ${opts.location} (${opts.ibpChapter})   ·   Total Entries: ${opts.entries.length}   ·   Sealed: ${sealedCount}   ·   Gross Notarial Fees: PHP ${totalFees.toLocaleString("en-PH", { minimumFractionDigits: 2 })}`,
    {
      x: 36,
      y: height - 116,
      size: 9,
      font: fontBold,
      color: navy,
    }
  );

  // Table Header
  let y = height - 144;
  page.drawRectangle({
    x: 32,
    y: y - 4,
    width: width - 64,
    height: 22,
    color: rgb(0.93, 0.95, 0.98),
    borderColor: border,
    borderWidth: 0.8,
  });

  const cols = [
    { label: "ENTRY / PAGE / BOOK", x: 40 },
    { label: "DOCUMENT TITLE", x: 155 },
    { label: "ACT", x: 385 },
    { label: "PARTIES", x: 465 },
    { label: "TIMESTAMP (PHT)", x: 605 },
    { label: "SHA-256 DIGEST", x: 710 },
  ];

  for (const col of cols) {
    page.drawText(col.label, {
      x: col.x,
      y: y + 3,
      size: 7.5,
      font: fontBold,
      color: navy,
    });
  }

  y -= 24;

  // Table Rows
  opts.entries.slice(0, 12).forEach((entry, idx) => {
    if (idx % 2 === 1) {
      page.drawRectangle({
        x: 32,
        y: y - 6,
        width: width - 64,
        height: 24,
        color: rowAlt,
      });
    }

    const trunc = (s: string, max: number) =>
      s.length > max ? s.slice(0, max - 1) + "…" : s;

    page.drawText(`${entry.entryNo} (${entry.pageNo}, ${entry.bookNo})`, {
      x: 40,
      y: y + 3,
      size: 7.5,
      font: fontBold,
      color: navy,
    });
    page.drawText(trunc(entry.documentTitle, 42), {
      x: 155,
      y: y + 3,
      size: 7.5,
      font: fontRegular,
      color: navy,
    });
    page.drawText(entry.notarialAct, {
      x: 385,
      y: y + 3,
      size: 7.5,
      font: fontRegular,
      color: blue,
    });
    page.drawText(trunc(entry.parties.join(", "), 26), {
      x: 465,
      y: y + 3,
      size: 7.5,
      font: fontRegular,
      color: slate,
    });
    page.drawText(entry.timestamp, {
      x: 605,
      y: y + 3,
      size: 7,
      font: fontMono,
      color: slate,
    });
    page.drawText(`${entry.sha256Hash.slice(0, 14)}…`, {
      x: 710,
      y: y + 3,
      size: 7,
      font: fontMono,
      color: slate,
    });

    page.drawLine({
      start: { x: 32, y: y - 6 },
      end: { x: width - 32, y: y - 6 },
      thickness: 0.4,
      color: border,
    });

    y -= 24;
  });

  // Sworn Certification Footer
  const certY = 58;
  page.drawRectangle({
    x: 32,
    y: certY,
    width: width - 64,
    height: 54,
    color: rowAlt,
    borderColor: border,
    borderWidth: 1,
  });
  page.drawText("SWORN CERTIFICATION OF ELECTRONIC NOTARY PUBLIC", {
    x: 44,
    y: certY + 38,
    size: 8,
    font: fontBold,
    color: navy,
  });
  page.drawText(
    `I hereby certify under oath that the foregoing is a true, complete, and tamper-evident extract of my Electronic Notarial Book for ${opts.periodLabel}, submitted pursuant to Supreme Court A.M. No. 24-10-14-SC.`,
    {
      x: 44,
      y: certY + 23,
      size: 7.5,
      font: fontRegular,
      color: slate,
    }
  );
  page.drawText(
    `Electronically Certified by: ${opts.enpName} (Roll #${opts.enpRollNo} · Commission ${opts.enpCommissionNo})   |   Generated: ${new Date().toISOString()}`,
    {
      x: 44,
      y: certY + 9,
      size: 7.5,
      font: fontMono,
      color: blue,
    }
  );

  return await pdfDoc.save();
}
