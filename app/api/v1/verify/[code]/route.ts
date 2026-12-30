import { NextResponse } from "next/server";
import { ENB_ENTRIES, type ENBEntry } from "@/lib/mock-data";
import { getAdminDb } from "@/lib/firebase-admin";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { maskName } from "@/lib/utils";

export async function GET(
  request: Request,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  const normalized = decodeURIComponent(code).trim().toUpperCase();
  const pinHeader = request.headers.get("x-verification-pin")?.trim();
  const ip = getClientIp(request);

  // 1. Rate-limit general lookups (25/min per IP)
  const lookupLimit = checkRateLimit(`verify:${ip}`, 25, 60_000);
  if (!lookupLimit.allowed) {
    return NextResponse.json(
      { error: "Too many verification requests. Please retry shortly." },
      {
        status: 429,
        headers: { "Retry-After": String(lookupLimit.retryAfterSec) },
      }
    );
  }

  // 2. Stricter rate-limit on PIN unmasking attempts (5 per 5 minutes per IP+code)
  if (pinHeader) {
    const pinLimit = checkRateLimit(`pin:${ip}:${normalized}`, 5, 5 * 60_000);
    if (!pinLimit.allowed) {
      return NextResponse.json(
        {
          error:
            "Too many PIN verification attempts. Locked temporarily for DPA privacy protection.",
        },
        {
          status: 429,
          headers: { "Retry-After": String(pinLimit.retryAfterSec) },
        }
      );
    }
  }

  // 3. Query live Firestore via Admin SDK first (server-side strips verificationPin)
  let record: ENBEntry | null = null;
  let source: "firestore" | "mock" = "mock";

  try {
    const snap = await getAdminDb().collection("enb_entries").doc(normalized).get();
    if (snap.exists) {
      record = snap.data() as ENBEntry;
      source = "firestore";
    }
  } catch {
    // Fallback to mock registry if Admin SDK ADC is unavailable in local dev
  }

  if (!record) {
    record =
      ENB_ENTRIES.find((e) => e.referenceCode.toUpperCase() === normalized) ??
      null;
  }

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

  const pinProvided = Boolean(pinHeader);
  const pinMatched = Boolean(pinHeader && pinHeader === record.verificationPin);
  const isValid = record.status === "Sealed";

  return NextResponse.json({
    valid: isValid,
    status: isValid ? "AUTHENTIC_SEALED" : "TAMPERED_OR_REVOKED",
    source,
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
    pinValid: pinProvided ? pinMatched : null,
    partiesMasked: !pinMatched,
    parties: pinMatched ? record.parties : record.parties.map(maskName),
    sha256Hash: record.sha256Hash,
    timestamp: record.timestamp,
    standard: "Supreme Court A.M. No. 24-10-14-SC",
    verifiedAt: new Date().toISOString(),
  });
}
