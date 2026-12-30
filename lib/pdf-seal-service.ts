import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

export interface SealPdfOptions {
  referenceCode: string;
  documentTitle: string;
  notarialAct: string;
  clientName: string;
  witnessName?: string;
  enpName: string;
  enpCommissionNo: string;
  enpRollNo: string;
  entryNo: string;
  pageNo: string;
  bookNo: string;
  seriesOf: string;
  timestamp: string;
  location: string;
  existingPdfBytes?: Uint8Array;
}

export interface SealedPdfResult {
  pdfBytes: Uint8Array;
  sha256Hex: string;
}

/**
 * Computes a real SHA-256 hex digest using the Web Crypto API.
 */
export async function computeSha256Hex(bytes: Uint8Array): Promise<string> {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const hashBuffer = await crypto.subtle.digest("SHA-256", copy.buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Generates or stamps a real PDF document with an A.M. No. 24-10-14-SC
 * Electronic Notarial Certificate, signature blocks, and ENB metadata.
 */
export async function generateSealedNotarialPdf(
  opts: SealPdfOptions
): Promise<SealedPdfResult> {
  const pdfDoc = opts.existingPdfBytes
    ? await PDFDocument.load(opts.existingPdfBytes)
    : await PDFDocument.create();

  pdfDoc.setTitle(`${opts.documentTitle} — Electronically Notarized`);
  pdfDoc.setAuthor(opts.enpName);
  pdfDoc.setSubject(`A.M. No. 24-10-14-SC Electronic Notarial Certificate (${opts.referenceCode})`);
  pdfDoc.setProducer("Selyo.PH Electronic Notarization Platform");

  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontItalic = await pdfDoc.embedFont(StandardFonts.TimesRomanItalic);
  const fontMono = await pdfDoc.embedFont(StandardFonts.Courier);

  // Append an official Electronic Notarial Certificate page (A4: 595 x 842 pt)
  const page = pdfDoc.addPage([595, 842]);
  const { width, height } = page.getSize();

  const navy = rgb(0.059, 0.09, 0.165); // #0F172A
  const blue = rgb(0.114, 0.306, 0.847); // #1D4ED8
  const emerald = rgb(0.02, 0.588, 0.412); // #059669
  const slate = rgb(0.392, 0.455, 0.545); // #64748B
  const border = rgb(0.886, 0.91, 0.941); // #E2E8F0
  const lightBg = rgb(0.973, 0.98, 0.988); // #F8FAFC

  // Outer institutional frame
  page.drawRectangle({
    x: 36,
    y: 36,
    width: width - 72,
    height: height - 72,
    borderColor: border,
    borderWidth: 1.5,
  });

  // Top Navy Banner
  page.drawRectangle({
    x: 36,
    y: height - 118,
    width: width - 72,
    height: 82,
    color: navy,
  });

  page.drawText("REPUBLIC OF THE PHILIPPINES", {
    x: 56,
    y: height - 66,
    size: 9,
    font: fontBold,
    color: rgb(0.58, 0.64, 0.72),
  });
  page.drawText("ELECTRONIC NOTARIAL CERTIFICATE", {
    x: 56,
    y: height - 88,
    size: 16,
    font: fontBold,
    color: rgb(1, 1, 1),
  });
  page.drawText("Issued pursuant to Supreme Court A.M. No. 24-10-14-SC (2025 Rules on Electronic Notarization)", {
    x: 56,
    y: height - 105,
    size: 8.5,
    font: fontRegular,
    color: rgb(0.8, 0.85, 0.92),
  });

  // Reference & Status strip
  page.drawRectangle({
    x: 56,
    y: height - 166,
    width: width - 112,
    height: 34,
    color: lightBg,
    borderColor: border,
    borderWidth: 1,
  });
  page.drawText(`REFERENCE CODE: ${opts.referenceCode}`, {
    x: 68,
    y: height - 153,
    size: 10,
    font: fontMono,
    color: navy,
  });
  page.drawText("STATUS: SEALED & VERIFIED", {
    x: width - 210,
    y: height - 153,
    size: 9.5,
    font: fontBold,
    color: emerald,
  });

  // Instrument details
  let y = height - 204;
  const drawField = (label: string, value: string) => {
    page.drawText(label.toUpperCase(), {
      x: 56,
      y,
      size: 8,
      font: fontBold,
      color: slate,
    });
    page.drawText(value, {
      x: 56,
      y: y - 14,
      size: 10.5,
      font: fontRegular,
      color: navy,
    });
    y -= 36;
  };

  drawField("Instrument / Document Title", opts.documentTitle);
  drawField("Notarial Act Performed", `${opts.notarialAct} — Remote Electronic Notarization (REN)`);
  drawField("Principal Signer", opts.clientName);
  if (opts.witnessName) {
    drawField("Instrumental Witness", opts.witnessName);
  }
  drawField("Date, Time & Jurisdiction", `${opts.timestamp} · ${opts.location}`);

  // Legal attestation paragraph
  y -= 6;
  const attestation = `BEFORE ME, a commissioned Electronic Notary Public for ${opts.location}, personally appeared via encrypted live videoconference the above-named Principal(s), identified through competent PhilSys/Government ID eKYC and confirmed physically within the Republic of the Philippines, who executed and acknowledged/swore to the foregoing instrument freely and voluntarily.`;

  const words = attestation.split(" ");
  let line = "";
  const maxChars = 84;
  for (const word of words) {
    if ((line + " " + word).trim().length > maxChars) {
      page.drawText(line.trim(), {
        x: 56,
        y,
        size: 9.5,
        font: fontRegular,
        color: navy,
      });
      y -= 14;
      line = word;
    } else {
      line = (line + " " + word).trim();
    }
  }
  if (line.trim()) {
    page.drawText(line.trim(), {
      x: 56,
      y,
      size: 9.5,
      font: fontRegular,
      color: navy,
    });
    y -= 28;
  }

  // Electronic Signatures Box
  page.drawRectangle({
    x: 56,
    y: y - 72,
    width: (width - 124) / 2,
    height: 72,
    borderColor: emerald,
    borderWidth: 1,
    color: lightBg,
  });
  page.drawText("PRINCIPAL E-SIGNATURE", {
    x: 66,
    y: y - 16,
    size: 7.5,
    font: fontBold,
    color: slate,
  });
  page.drawText(opts.clientName, {
    x: 66,
    y: y - 42,
    size: 14,
    font: fontItalic,
    color: navy,
  });
  page.drawText(`Signed: ${opts.timestamp}`, {
    x: 66,
    y: y - 60,
    size: 7.5,
    font: fontMono,
    color: emerald,
  });

  if (opts.witnessName) {
    const rightX = 56 + (width - 124) / 2 + 12;
    page.drawRectangle({
      x: rightX,
      y: y - 72,
      width: (width - 124) / 2,
      height: 72,
      borderColor: border,
      borderWidth: 1,
      color: lightBg,
    });
    page.drawText("INSTRUMENTAL WITNESS E-SIGNATURE", {
      x: rightX + 10,
      y: y - 16,
      size: 7.5,
      font: fontBold,
      color: slate,
    });
    page.drawText(opts.witnessName, {
      x: rightX + 10,
      y: y - 42,
      size: 14,
      font: fontItalic,
      color: navy,
    });
    page.drawText(`Signed: ${opts.timestamp}`, {
      x: rightX + 10,
      y: y - 60,
      size: 7.5,
      font: fontMono,
      color: slate,
    });
  }

  // ENP Electronic Notarial Seal Block
  const sealY = 128;
  page.drawRectangle({
    x: 56,
    y: sealY,
    width: width - 112,
    height: 112,
    borderColor: blue,
    borderWidth: 1.5,
    color: rgb(0.937, 0.965, 1),
  });

  page.drawText("OFFICIAL ELECTRONIC NOTARIAL SEAL", {
    x: 70,
    y: sealY + 90,
    size: 9,
    font: fontBold,
    color: blue,
  });
  page.drawText(opts.enpName, {
    x: 70,
    y: sealY + 70,
    size: 13,
    font: fontBold,
    color: navy,
  });
  page.drawText(`Roll of Attorneys No. ${opts.enpRollNo}  |  Commission No. ${opts.enpCommissionNo}`, {
    x: 70,
    y: sealY + 52,
    size: 9,
    font: fontRegular,
    color: navy,
  });
  page.drawText(
    `${opts.entryNo}  ·  ${opts.pageNo}  ·  ${opts.bookNo}  ·  ${opts.seriesOf}`,
    {
      x: 70,
      y: sealY + 34,
      size: 9.5,
      font: fontBold,
      color: navy,
    }
  );
  page.drawText(
    `Verify authenticity online: https://selyo-ph-web--selyo-ph-notary-2026.asia-east1.hosted.app/verify/${opts.referenceCode}`,
    {
      x: 70,
      y: sealY + 14,
      size: 7.5,
      font: fontMono,
      color: blue,
    }
  );

  // Footer
  page.drawText(
    "Tamper-evident electronic certificate generated by Selyo.PH · Verify SHA-256 digest on the public registry.",
    {
      x: 56,
      y: 56,
      size: 8,
      font: fontRegular,
      color: slate,
    }
  );

  const pdfBytes = await pdfDoc.save();
  const sha256Hex = await computeSha256Hex(pdfBytes);

  return { pdfBytes, sha256Hex };
}

/**
 * Triggers a browser download for a generated PDF Uint8Array.
 */
export function downloadPdfBytes(pdfBytes: Uint8Array, filename: string) {
  const copy = new Uint8Array(pdfBytes.byteLength);
  copy.set(pdfBytes);
  const blob = new Blob([copy.buffer], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
