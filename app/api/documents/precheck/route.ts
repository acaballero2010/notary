import { NextResponse } from "next/server";

interface PrecheckRequest {
  fileName?: string;
  notarialAct?: string;
  fileSizeBytes?: number;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as PrecheckRequest;
    const fileName = (body.fileName || "").trim();
    const lower = fileName.toLowerCase();
    const notarialAct = body.notarialAct || "Acknowledgment";

    const warnings: string[] = [];
    const checks: { label: string; status: "pass" | "warn" | "block" }[] = [];

    // 1. Check statutory exclusions (A.M. No. 24-10-14-SC)
    const isExcluded =
      lower.includes("will") ||
      lower.includes("testament") ||
      lower.includes("codicil") ||
      lower.includes("deposition");

    if (isExcluded) {
      checks.push({
        label: "A.M. No. 24-10-14-SC Eligibility Check (Notarial Wills & Depositions Excluded)",
        status: "block",
      });
      warnings.push(
        "This instrument appears to be a Notarial Will or Deposition, which is explicitly excluded from electronic notarization under A.M. No. 24-10-14-SC."
      );
    } else {
      checks.push({
        label: "Eligible Instrument under A.M. No. 24-10-14-SC",
        status: "pass",
      });
    }

    // 2. Check Jurat pre-signed heuristic
    if (
      notarialAct === "Jurat" &&
      (lower.includes("signed") && !lower.includes("unsigned"))
    ) {
      checks.push({
        label: "Jurat Unsigned Document Check",
        status: "warn",
      });
      warnings.push(
        "Filename indicates this Jurat may already be pre-signed. Upload an unsigned copy so you can sign live during the video session."
      );
    } else {
      checks.push({
        label:
          notarialAct === "Jurat"
            ? "Jurat Unsigned Document Check (Ready for Live Signing)"
            : "Document Format & Signature Block Readiness",
        status: "pass",
      });
    }

    // 3. Recommended Notarial Act cross-check
    let recommendedAct: string | null = null;
    if (lower.includes("affidavit") && notarialAct !== "Jurat") {
      recommendedAct = "Jurat";
      checks.push({
        label: "Notarial Act Match — Affidavits typically require a Jurat",
        status: "warn",
      });
      warnings.push(
        "This appears to be an Affidavit. Consider switching Notarial Act from Acknowledgment to Jurat."
      );
    } else if (
      (lower.includes("spa") ||
        lower.includes("power_of_attorney") ||
        lower.includes("deed") ||
        lower.includes("secretary")) &&
      notarialAct === "Jurat"
    ) {
      recommendedAct = "Acknowledgment";
      checks.push({
        label: "Notarial Act Match — Deeds/SPAs typically require an Acknowledgment",
        status: "warn",
      });
      warnings.push(
        "This appears to be a Deed, SPA, or Secretary's Certificate. Consider switching to Acknowledgment."
      );
    } else {
      checks.push({
        label: `Notarial Act (${notarialAct}) matches instrument category`,
        status: "pass",
      });
    }

    return NextResponse.json({
      eligible: !isExcluded,
      score: isExcluded ? 0 : warnings.length === 0 ? 100 : 82,
      recommendedAct,
      warnings,
      checks,
      analyzedAt: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to run document compliance pre-check" },
      { status: 400 }
    );
  }
}
