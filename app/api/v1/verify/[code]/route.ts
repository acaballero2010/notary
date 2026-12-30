import { NextResponse } from "next/server";
import { ENB_ENTRIES } from "@/lib/mock-data";
import { maskName } from "@/lib/utils";

export async function GET(
  request: Request,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  const normalized = decodeURIComponent(code).trim().toUpperCase();
  const pinHeader = request.headers.get("x-verification-pin")?.trim();

  const record = ENB_ENTRIES.find(
    (e) => e.referenceCode.toUpperCase() === normalized
  );

  if (!record) {
    return NextResponse.json(
      {
        valid: false,
        status: "NOT_FOUND",
        referenceCode: normalized,
        message: "No Electronic Notarial Book record found for this reference code.",
      },
      { status: 404 }
    );
  }

  const pinMatched = Boolean(pinHeader && pinHeader === record.verificationPin);
  const isValid = record.status === "Sealed";

  return NextResponse.json({
    valid: isValid,
    status: isValid ? "AUTHENTIC_SEALED" : "TAMPERED_OR_REVOKED",
    referenceCode: record.referenceCode,
    enbRegistry: {
      entryNo: record.entryNo,
      pageNo: record.pageNo,
      bookNo: record.bookNo,
      seriesOf: record.seriesOf,
    },
    documentTitle: record.documentTitle,
    notarialAct: record.notarialAct,
    enp: {
      name: record.enpName,
      rollNo: record.enpRollNo,
      commissionNo: record.enpCommissionNo,
      location: record.location,
    },
    partiesMasked: !pinMatched,
    parties: pinMatched ? record.parties : record.parties.map(maskName),
    sha256Hash: record.sha256Hash,
    timestamp: record.timestamp,
    standard: "Supreme Court A.M. No. 24-10-14-SC",
    verifiedAt: new Date().toISOString(),
  });
}
