import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

export interface ElectronicReceiptOptions {
  officialReceiptNo: string;
  transactionId: string;
  referenceCode: string;
  clientName: string;
  enpName: string;
  documentTitle: string;
  paymentChannel: string;
  enpFeePHP: number;
  platformFeePHP: number;
  vatPHP: number;
  totalPHP: number;
  paidAt: string;
}

/**
 * Generates a BIR-ready Electronic Official Receipt (e-OR) PDF in PHP
 * with VAT breakdown and ENP professional fee split.
 */
export async function generateElectronicReceiptPdf(
  opts: ElectronicReceiptOptions
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(`Electronic Official Receipt ${opts.officialReceiptNo}`);
  pdfDoc.setProducer("Selyo.PH Billing Engine");

  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontMono = await pdfDoc.embedFont(StandardFonts.Courier);

  const page = pdfDoc.addPage([595, 620]);
  const { width, height } = page.getSize();

  const navy = rgb(0.059, 0.09, 0.165);
  const emerald = rgb(0.02, 0.588, 0.412);
  const slate = rgb(0.392, 0.455, 0.545);
  const border = rgb(0.88, 0.91, 0.94);
  const lightBg = rgb(0.973, 0.98, 0.988);

  // Header
  page.drawRectangle({
    x: 40,
    y: height - 110,
    width: width - 80,
    height: 70,
    color: navy,
  });
  page.drawText("SELYO.PH LEGAL TECHNOLOGIES INC.", {
    x: 56,
    y: height - 64,
    size: 13,
    font: fontBold,
    color: rgb(1, 1, 1),
  });
  page.drawText("Ayala Ave., Makati City, Metro Manila · VAT Reg. TIN: 009-842-119-000", {
    x: 56,
    y: height - 81,
    size: 8.5,
    font: fontRegular,
    color: rgb(0.78, 0.84, 0.92),
  });
  page.drawText("ELECTRONIC OFFICIAL RECEIPT (BIR-READY)", {
    x: 56,
    y: height - 96,
    size: 8.5,
    font: fontBold,
    color: rgb(0.45, 0.9, 0.72),
  });

  // Receipt Meta Box
  page.drawRectangle({
    x: 40,
    y: height - 178,
    width: width - 80,
    height: 54,
    color: lightBg,
    borderColor: border,
    borderWidth: 1,
  });
  page.drawText(`OFFICIAL RECEIPT NO: ${opts.officialReceiptNo}`, {
    x: 56,
    y: height - 144,
    size: 9.5,
    font: fontMono,
    color: navy,
  });
  page.drawText(`TRANSACTION ID: ${opts.transactionId} (${opts.paymentChannel})`, {
    x: 56,
    y: height - 162,
    size: 8.5,
    font: fontMono,
    color: slate,
  });
  page.drawText("PAID", {
    x: width - 96,
    y: height - 154,
    size: 11,
    font: fontBold,
    color: emerald,
  });

  // Client & Document details
  let y = height - 210;
  const drawPair = (k: string, v: string) => {
    page.drawText(k, { x: 56, y, size: 8.5, font: fontBold, color: slate });
    page.drawText(v, { x: 200, y, size: 9.5, font: fontRegular, color: navy });
    y -= 20;
  };

  drawPair("Received From:", opts.clientName);
  drawPair("Commissioned ENP:", opts.enpName);
  drawPair("Document Title:", opts.documentTitle.slice(0, 56));
  drawPair("Reference Code:", opts.referenceCode);
  drawPair("Date & Time:", opts.paidAt);

  // Fee Breakdown Table
  y -= 16;
  page.drawLine({
    start: { x: 40, y: y + 12 },
    end: { x: width - 40, y: y + 12 },
    thickness: 1,
    color: border,
  });

  const fmt = (n: number) =>
    `PHP ${n.toLocaleString("en-PH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const drawRow = (label: string, amount: string, bold = false) => {
    page.drawText(label, {
      x: 56,
      y,
      size: bold ? 10.5 : 9.5,
      font: bold ? fontBold : fontRegular,
      color: navy,
    });
    page.drawText(amount, {
      x: width - 155,
      y,
      size: bold ? 10.5 : 9.5,
      font: bold ? fontBold : fontMono,
      color: navy,
    });
    y -= 22;
  };

  drawRow("ENP Professional Notarial Fee (Split Settlement)", fmt(opts.enpFeePHP));
  drawRow("Platform, eKYC, Encrypted Vault & ENB Seal Fee", fmt(opts.platformFeePHP));
  drawRow("VATable Sales", fmt(opts.enpFeePHP + opts.platformFeePHP));
  drawRow("12% Value-Added Tax (VAT)", fmt(opts.vatPHP));

  page.drawLine({
    start: { x: 40, y: y + 10 },
    end: { x: width - 40, y: y + 10 },
    thickness: 1.2,
    color: navy,
  });
  y -= 8;
  drawRow("TOTAL AMOUNT PAID", fmt(opts.totalPHP), true);

  // Footer
  page.drawText(
    "This is a system-generated Electronic Official Receipt. Valid for accounting and BIR reimbursement.",
    {
      x: 56,
      y: 44,
      size: 8,
      font: fontRegular,
      color: slate,
    }
  );

  return await pdfDoc.save();
}
