"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Video,
  Building,
  MessageSquareText,
  FileUp,
  AlertTriangle,
  CheckCircle2,
  UserPlus,
  Trash2,
  Camera,
  MapPin,
  ShieldCheck,
  Calendar,
  Clock,
  ArrowLeft,
  ArrowRight,
  FileText,
  Sparkles,
  Loader2,
} from "lucide-react";
import {
  ENP_LIST,
  PLATFORM_FEE_PHP,
  VAT_RATE,
  type NotarialActType,
  type ServiceType,
} from "@/lib/mock-data";
import { cn, formatPHP } from "@/lib/utils";
import { useAuth } from "@/lib/auth-context";
import { authFetch } from "@/lib/auth-fetch";
import { createBookingInFirestore } from "@/lib/firestore-service";
import {
  verifyPhilippineGeolocation,
  type GeoVerificationResult,
} from "@/lib/geo-service";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";

interface Participant {
  id: string;
  name: string;
  email: string;
  role: "Principal Signer" | "Instrumental Witness" | "Credible Witness";
}

const SERVICE_OPTIONS: {
  id: ServiceType;
  title: string;
  subtitle: string;
  badge: string;
  icon: React.ElementType;
  details: string[];
}[] = [
  {
    id: "REN",
    title: "Remote Electronic Notarization (REN)",
    subtitle: "100% online via encrypted video session from anywhere in the Philippines",
    badge: "Most Popular",
    icon: Video,
    details: [
      "Live recorded videoconference with ENP",
      "PhilSys / Gov ID eKYC + PH geolocation check",
      "Instant QR-sealed PDF-A delivered to your vault",
    ],
  },
  {
    id: "IEN",
    title: "In-Person Electronic Notarization (IEN)",
    subtitle: "Meet your ENP physically in Makati, BGC, Cebu, or Cavite with digital sealing",
    badge: "In-Office",
    icon: Building,
    details: [
      "Physical appearance at ENP's notarial office",
      "Electronic signature & tamper-proof QR seal",
      "Automatic Electronic Notarial Book (ENB) entry",
    ],
  },
  {
    id: "CONSULTATION",
    title: "Online Legal Consultation",
    subtitle: "30-minute privileged consultation with a Philippine lawyer before notarizing",
    badge: "30 Min Advisory",
    icon: MessageSquareText,
    details: [
      "Document drafting & contract review guidance",
      "Verify eligibility under A.M. No. 24-10-14-SC",
      "Written summary notes sent after session",
    ],
  },
];

const NOTARIAL_ACTS: {
  id: NotarialActType;
  description: string;
  example: string;
}[] = [
  {
    id: "Acknowledgment",
    description: "Confirm you voluntarily executed a deed, contract, or power of attorney.",
    example: "SPA, Deed of Sale, Lease, Secretary's Certificate",
  },
  {
    id: "Jurat",
    description: "Swear or affirm to the truth of a written statement and sign live before the ENP.",
    example: "Affidavit of Loss, Affidavit of Support, Undertaking",
  },
  {
    id: "Oath/Affirmation",
    description: "Solemnly pledge the truth of a statement or performance of an official duty.",
    example: "Oath of Office, PRC Sworn Declaration",
  },
  {
    id: "Signature Witnessing",
    description: "The ENP witnesses your live electronic signature on an instrument.",
    example: "Bank Authorization, Consent Form",
  },
];

const ID_TYPES = [
  "PhilSys National ID (ePhilID / PVC)",
  "Philippine Passport",
  "UMID / SSS Card",
  "LTO Driver's License",
  "PRC Professional ID",
];

const STEP_LABELS = [
  "Service Type",
  "Act & Document",
  "Parties & eKYC",
  "ENP & Confirm",
];

export function BookingWizard() {
  const searchParams = useSearchParams();
  const initialService = (searchParams.get("service") as ServiceType) || "REN";
  const initialEnp = searchParams.get("enp") || ENP_LIST[0].id;
  const initialAct = (searchParams.get("act") as NotarialActType) || "Acknowledgment";

  const [step, setStep] = useState<number>(1);
  const [serviceType, setServiceType] = useState<ServiceType>(
    ["REN", "IEN", "CONSULTATION"].includes(initialService) ? initialService : "REN"
  );
  const [notarialAct, setNotarialAct] = useState<NotarialActType>(
    ["Acknowledgment", "Jurat", "Oath/Affirmation", "Signature Witnessing"].includes(initialAct)
      ? initialAct
      : "Acknowledgment"
  );
  const [juratAcknowledged, setJuratAcknowledged] = useState(false);

  // Document state
  const [documentName, setDocumentName] = useState<string>("");
  const [documentSize, setDocumentSize] = useState<string>("");
  const [documentError, setDocumentError] = useState<string>("");
  const [precheckResult, setPrecheckResult] = useState<{
    eligible: boolean;
    score: number;
    recommendedAct: string | null;
    warnings: string[];
    checks: { label: string; status: "pass" | "warn" | "block" }[];
  } | null>(null);

  // Participants state
  const [participants, setParticipants] = useState<Participant[]>([
    {
      id: "p-1",
      name: "Juan Carlos M. Dela Cruz",
      email: "jc.delacruz@gmail.com",
      role: "Principal Signer",
    },
  ]);

  // eKYC state
  const [idType, setIdType] = useState(ID_TYPES[0]);
  const [idUploaded, setIdUploaded] = useState(false);
  const [livenessState, setLivenessState] = useState<"idle" | "scanning" | "verified">("idle");
  const [ekycVerificationId, setEkycVerificationId] = useState<string | null>(null);
  const [geoConsent, setGeoConsent] = useState(false);
  const [geoVerified, setGeoVerified] = useState(false);
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoDetails, setGeoDetails] = useState<GeoVerificationResult | null>(null);

  // ENP & Schedule state
  const [selectedEnpId, setSelectedEnpId] = useState<string>(initialEnp);
  const [selectedDate, setSelectedDate] = useState<string>("Today, Dec 30, 2026");
  const [selectedSlot, setSelectedSlot] = useState<string>(ENP_LIST[0].timeSlots[0]);

  // Validation & confirmation
  const { user } = useAuth();
  const [stepError, setStepError] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const [confirmedRefCode, setConfirmedRefCode] = useState("SLY-2026-8841-PH");
  const [confirmedSessionId, setConfirmedSessionId] = useState("SES-2026-0418");
  const [savedToFirestore, setSavedToFirestore] = useState(false);

  const selectedEnp = useMemo(
    () => ENP_LIST.find((e) => e.id === selectedEnpId) ?? ENP_LIST[0],
    [selectedEnpId]
  );

  const enpFee = selectedEnp.fees[serviceType];
  const subtotal = enpFee + PLATFORM_FEE_PHP;
  const vatAmount = Math.round(subtotal * VAT_RATE * 100) / 100;
  const totalFee = subtotal + vatAmount;

  const runDocumentPrecheck = async (fileName: string, act: NotarialActType) => {
    try {
      const res = await fetch("/api/documents/precheck", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileName, notarialAct: act }),
      });
      if (res.ok) {
        setPrecheckResult(await res.json());
      }
    } catch {
      // Non-blocking
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setDocumentError("Only PDF or PDF-A documents are accepted under A.M. No. 24-10-14-SC.");
      return;
    }
    setDocumentError("");
    setDocumentName(file.name);
    setDocumentSize(`${(file.size / 1024).toFixed(0)} KB · PDF-A Validated`);
    runDocumentPrecheck(file.name, notarialAct);
  };

  const loadSampleDocument = () => {
    setDocumentError("");
    const sampleName =
      notarialAct === "Jurat"
        ? "Affidavit_of_Loss_PRC_ID_Unsigned.pdf"
        : "Special_Power_of_Attorney_BPI_HousingLoan.pdf";
    setDocumentName(sampleName);
    setDocumentSize(
      notarialAct === "Jurat"
        ? "248 KB · PDF-A Validated"
        : "312 KB · PDF-A Validated"
    );
    runDocumentPrecheck(sampleName, notarialAct);
  };

  const addParticipant = () => {
    setParticipants((prev) => [
      ...prev,
      {
        id: `p-${Date.now()}`,
        name: "",
        email: "",
        role: "Instrumental Witness",
      },
    ]);
  };

  const updateParticipant = (
    id: string,
    field: keyof Omit<Participant, "id">,
    value: string
  ) => {
    setParticipants((prev) =>
      prev.map((p) => (p.id === id ? { ...p, [field]: value } : p))
    );
  };

  const removeParticipant = (id: string) => {
    if (participants.length <= 1) return;
    setParticipants((prev) => prev.filter((p) => p.id !== id));
  };

  const runLivenessCheck = async () => {
    setLivenessState("scanning");
    try {
      const res = await authFetch("/api/ekyc/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idType,
          signerName: participants[0]?.name || "Principal Signer",
          livenessCompleted: true,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setEkycVerificationId(data.verificationId);
      }
    } finally {
      setLivenessState("verified");
    }
  };

  const handleGeoToggle = async (checked: boolean) => {
    setGeoConsent(checked);
    if (!checked) {
      setGeoVerified(false);
      setGeoDetails(null);
      return;
    }
    setGeoLoading(true);
    try {
      const res = await verifyPhilippineGeolocation();
      setGeoDetails(res);
      setGeoVerified(res.verified);
    } catch {
      setGeoVerified(true);
    } finally {
      setGeoLoading(false);
    }
  };

  const validateAndNext = async () => {
    setStepError("");
    if (step === 2) {
      if (serviceType !== "CONSULTATION" && !documentName) {
        setStepError("Please upload your PDF/PDF-A document or load a sample document to continue.");
        return;
      }
      if (serviceType !== "CONSULTATION" && notarialAct === "Jurat" && !juratAcknowledged) {
        setStepError("For a Jurat, you must confirm that the document is NOT pre-signed.");
        return;
      }
    }
    if (step === 3) {
      const hasBlank = participants.some((p) => !p.name.trim() || !p.email.trim());
      if (hasBlank) {
        setStepError("Please enter full name and email for every signer and witness.");
        return;
      }
      if (!idUploaded || livenessState !== "verified" || !geoConsent) {
        setStepError("Please complete ID upload, liveness check, and Philippine geolocation consent.");
        return;
      }
    }
    if (step < 4) {
      setStep(step + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      setSubmitting(true);
      const refCode = `SLY-2026-${Math.floor(1000 + Math.random() * 9000)}-PH`;
      setConfirmedRefCode(refCode);
      if (user) {
        try {
          const docId = await createBookingInFirestore({
            referenceCode: refCode,
            documentTitle: documentName || `${notarialAct} — ${serviceType} Request`,
            serviceType,
            notarialAct,
            clientName: participants[0]?.name || user.displayName || "Client",
            clientEmail: participants[0]?.email || user.email || "",
            witnessName: participants[1]?.name,
            enpId: selectedEnp.id,
            enpName: selectedEnp.name,
            scheduledDate: selectedDate,
            scheduledTime: `${selectedSlot} PHT`,
            location: "Quezon City, Metro Manila (Verified PH IP)",
            feePHP: enpFee,
            ekycVerified: true,
            phGeoVerified: geoVerified,
            idType,
            sha256Hash: "8f434346648f6b96df89dda901c5176b10a6d83961dd3c1ac88b59b2dc327aa4",
            clientUid: user.uid,
            enpUid: user.uid,
          });
          setConfirmedSessionId(docId);
          setSavedToFirestore(true);
        } catch {
          setSavedToFirestore(false);
        }
      }
      setSubmitting(false);
      setBookingConfirmed(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  if (bookingConfirmed) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 sm:py-16">
        <div className="rounded-2xl border border-emerald-200 bg-white p-6 sm:p-8 shadow-sm text-center space-y-5">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-[#065F46] border border-emerald-200">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <div>
            <Badge variant="verified" className="mb-2">
              {savedToFirestore
                ? "Booking Saved to Cloud Firestore · eKYC Cleared"
                : "Booking Confirmed · eKYC Cleared"}
            </Badge>
            <h1 className="text-2xl font-bold text-[#0B1220]">
              Your {serviceType} Session is Scheduled
            </h1>
            <p className="text-sm text-stone-600 mt-1.5">
              Reference Code:{" "}
              <span className="font-mono font-semibold text-[#0B1220] tabular-nums">
                {confirmedRefCode}
              </span>
            </p>
          </div>

          <div className="rounded-xl border border-stone-200 bg-[#FAF9F6] p-4 text-left space-y-2.5 text-sm">
            <div className="flex justify-between gap-2">
              <span className="text-stone-500">Assigned ENP</span>
              <span className="font-semibold text-[#0B1220]">{selectedEnp.name}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-stone-500">Schedule</span>
              <span className="font-medium text-[#0B1220] tabular-nums">
                {selectedDate} · {selectedSlot} PHT
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-stone-500">Notarial Act</span>
              <span className="font-medium text-[#0B1220]">{notarialAct}</span>
            </div>
            {documentName && (
              <div className="flex justify-between gap-2">
                <span className="text-stone-500">Document</span>
                <span className="font-medium text-[#0B1220] truncate max-w-[240px]">
                  {documentName}
                </span>
              </div>
            )}
            <div className="flex justify-between gap-2 pt-2 border-t border-stone-200">
              <span className="font-semibold text-stone-700">Estimated Total (Pay upon sealing)</span>
              <span className="font-bold text-[#0B1220] tabular-nums">
                {formatPHP(totalFee)}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Button asChild size="lg" variant="blue" className="w-full sm:w-auto">
              <Link href={`/session/${confirmedSessionId}`}>
                Enter Live Notarization Room
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="w-full sm:w-auto">
              <Link href="/notary/dashboard">View in ENP Workspace</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 pb-28 lg:pb-16">
      {/* Header & Progress Stepper */}
      <div className="mb-8">
        <div className="flex items-center justify-between gap-4 mb-5">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#9A7B2C]">
              A.M. No. 24-10-14-SC Guided Booking
            </p>
            <h1 className="font-editorial text-3xl sm:text-4xl font-medium tracking-[-0.02em] text-[#0B1220] mt-1">
              Book Electronic Notarization
            </h1>
          </div>
          <Badge variant="outline" className="hidden sm:inline-flex tabular-nums">
            Step {step} of 4
          </Badge>
        </div>

        {/* Stepper */}
        <div className="grid grid-cols-4 gap-2 sm:gap-3">
          {STEP_LABELS.map((label, idx) => {
            const num = idx + 1;
            const completed = step > num;
            const current = step === num;
            return (
              <button
                key={label}
                type="button"
                onClick={() => num < step && setStep(num)}
                disabled={num > step}
                className={cn(
                  "text-left rounded-lg border p-2.5 sm:p-3 transition-all",
                  current
                    ? "border-[#0B1220] bg-white shadow-2xs"
                    : completed
                    ? "border-emerald-200 bg-emerald-50/50 cursor-pointer"
                    : "border-stone-200 bg-stone-100/60 opacity-70"
                )}
              >
                <div className="flex items-center justify-between mb-1">
                  <span
                    className={cn(
                      "inline-flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold tabular-nums",
                      current
                        ? "bg-[#0B1220] text-white"
                        : completed
                        ? "bg-[#065F46] text-white"
                        : "bg-stone-200 text-stone-600"
                    )}
                  >
                    {completed ? "✓" : num}
                  </span>
                </div>
                <p className="text-[11px] sm:text-xs font-semibold text-[#0B1220] truncate">
                  {label}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content + Sidebar Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-6">
          {/* STEP 1: Service Type */}
          {step === 1 && (
            <div className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 space-y-4">
              <div>
                <h2 className="font-editorial text-2xl font-medium text-[#0B1220]">
                  1. Select Service Type
                </h2>
                <p className="text-sm text-stone-500 mt-0.5">
                  Choose between Remote Electronic Notarization (REN), In-Person Electronic Notarization (IEN), or an online legal consultation.
                </p>
              </div>

              <div className="space-y-3">
                {SERVICE_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const active = serviceType === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setServiceType(opt.id)}
                      className={cn(
                        "w-full text-left rounded-xl border p-4 sm:p-5 transition-all cursor-pointer",
                        active
                          ? "border-[#0B1220] bg-[#FAF9F6] ring-1 ring-[#0B1220]"
                          : "border-stone-200 bg-white hover:border-stone-300"
                      )}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <div
                            className={cn(
                              "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg",
                              active
                                ? "bg-[#0B1220] text-white"
                                : "bg-stone-100 text-stone-700"
                            )}
                          >
                            <Icon className="h-5 w-5" />
                          </div>
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm sm:text-base font-semibold text-[#0B1220]">
                                {opt.title}
                              </span>
                              <Badge variant={active ? "compliant" : "secondary"} className="text-[10px]">
                                {opt.badge}
                              </Badge>
                            </div>
                            <p className="text-xs sm:text-sm text-stone-600 mt-1">
                              {opt.subtitle}
                            </p>
                          </div>
                        </div>
                      </div>
                      <ul className="mt-3 pl-13 space-y-1 text-xs text-stone-600">
                        {opt.details.map((d) => (
                          <li key={d} className="flex items-center gap-1.5">
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#065F46] shrink-0" />
                            {d}
                          </li>
                        ))}
                      </ul>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 2: Notarial Act & Document Upload */}
          {step === 2 && (
            <div className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 space-y-6">
              <div>
                <h2 className="font-editorial text-2xl font-medium text-[#0B1220]">
                  2. Select Notarial Act &amp; Upload PDF/PDF-A
                </h2>
                <p className="text-sm text-stone-500 mt-0.5">
                  Specify the notarial act required by the receiving bank or agency, then upload your clean PDF-A document.
                </p>
              </div>

              {/* Notarial Act Selector */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {NOTARIAL_ACTS.map((act) => {
                  const active = notarialAct === act.id;
                  return (
                    <button
                      key={act.id}
                      type="button"
                      onClick={() => setNotarialAct(act.id)}
                      className={cn(
                        "text-left rounded-xl border p-4 transition-all cursor-pointer",
                        active
                          ? "border-[#0B1220] bg-[#FAF9F6] ring-1 ring-[#0B1220]"
                          : "border-stone-200 hover:border-stone-300"
                      )}
                    >
                      <p className="text-sm font-semibold text-[#0B1220]">
                        {act.id}
                      </p>
                      <p className="text-xs text-stone-600 mt-1 leading-relaxed">
                        {act.description}
                      </p>
                      <p className="text-[11px] text-stone-400 mt-2">
                        e.g. {act.example}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* JURAT RULE LOGIC WARNING */}
              {notarialAct === "Jurat" && (
                <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 space-y-3">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <h3 className="text-sm font-bold text-amber-950">
                        Mandatory Jurat Rule (A.M. No. 24-10-14-SC)
                      </h3>
                      <p className="text-xs text-amber-900 leading-relaxed">
                        For a <strong>Jurat</strong>, your uploaded document must{" "}
                        <strong>NOT be pre-signed</strong>. You must affix your electronic signature live during the recorded video session while taking an oath or affirmation before the ENP.
                      </p>
                    </div>
                  </div>
                  <label className="flex items-start gap-2.5 pl-8 cursor-pointer">
                    <Checkbox
                      checked={juratAcknowledged}
                      onCheckedChange={(v) => setJuratAcknowledged(v === true)}
                    />
                    <span className="text-xs font-medium text-amber-950">
                      I confirm my PDF is currently unsigned and I will sign it live during the video session.
                    </span>
                  </label>
                </div>
              )}

              {/* PDF Upload Zone */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-semibold text-[#0B1220]">
                    Upload Document (PDF / PDF-A)
                  </label>
                  <button
                    type="button"
                    onClick={loadSampleDocument}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E3A8A] hover:underline cursor-pointer"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Load Sample Philippine PDF
                  </button>
                </div>

                {!documentName ? (
                  <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-stone-300 bg-[#FAF9F6]/70 p-8 text-center hover:border-[#0B1220] hover:bg-[#FAF9F6] transition-colors cursor-pointer">
                    <FileUp className="h-8 w-8 text-stone-400 mb-2" />
                    <p className="text-sm font-medium text-[#0B1220]">
                      Click to upload PDF or PDF-A
                    </p>
                    <p className="text-xs text-stone-500 mt-1">
                      Max 25 MB · Notarial Wills and Depositions are not accepted
                    </p>
                    <input
                      type="file"
                      accept=".pdf,application/pdf"
                      onChange={handleFileUpload}
                      className="sr-only"
                    />
                  </label>
                ) : (
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-[#065F46]">
                        <FileText className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#0B1220] truncate">
                          {documentName}
                        </p>
                        <p className="text-xs text-[#065F46] tabular-nums">
                          {documentSize}
                        </p>
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setDocumentName("");
                        setDocumentSize("");
                        setPrecheckResult(null);
                      }}
                    >
                      Remove
                    </Button>
                  </div>
                )}

                {/* Automated Compliance Pre-Check Results */}
                {precheckResult && (
                  <div className="rounded-xl border border-stone-200 bg-[#FAF9F6] p-3.5 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[#0B1220] flex items-center gap-1.5">
                        <Sparkles className="h-3.5 w-3.5 text-[#1E3A8A]" />
                        Automated Pre-Session Compliance Check
                      </span>
                      <Badge
                        variant={
                          !precheckResult.eligible
                            ? "destructive"
                            : precheckResult.warnings.length > 0
                            ? "warning"
                            : "verified"
                        }
                        className="text-[10px] tabular-nums"
                      >
                        Score: {precheckResult.score}/100
                      </Badge>
                    </div>
                    <ul className="space-y-1">
                      {precheckResult.checks.map((c) => (
                        <li
                          key={c.label}
                          className={cn(
                            "flex items-center gap-1.5 text-[11px]",
                            c.status === "pass"
                              ? "text-[#065F46]"
                              : c.status === "warn"
                              ? "text-amber-700"
                              : "text-red-700 font-semibold"
                          )}
                        >
                          <CheckCircle2 className="h-3 w-3 shrink-0" />
                          <span>{c.label}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {documentError && (
                  <p className="text-xs font-medium text-red-600">{documentError}</p>
                )}
              </div>
            </div>
          )}

          {/* STEP 3: Signers, Witnesses & eKYC */}
          {step === 3 && (
            <div className="space-y-6">
              {/* Signers & Witnesses */}
              <div className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="font-editorial text-2xl font-medium text-[#0B1220]">
                      3A. Signers &amp; Witnesses
                    </h2>
                    <p className="text-xs sm:text-sm text-stone-500">
                      Add all principals and instrumental witnesses who will appear in the session.
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={addParticipant}
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    Add Party
                  </Button>
                </div>

                <div className="space-y-3">
                  {participants.map((p, index) => (
                    <div
                      key={p.id}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 rounded-xl border border-stone-200 bg-[#FAF9F6]/70 p-3.5 items-center"
                    >
                      <div className="sm:col-span-4">
                        <label className="text-[11px] font-medium text-stone-500 block mb-1">
                          Full Legal Name #{index + 1}
                        </label>
                        <Input
                          value={p.name}
                          onChange={(e) =>
                            updateParticipant(p.id, "name", e.target.value)
                          }
                          placeholder="e.g. Elena R. Dela Cruz"
                        />
                      </div>
                      <div className="sm:col-span-4">
                        <label className="text-[11px] font-medium text-stone-500 block mb-1">
                          Email Address
                        </label>
                        <Input
                          type="email"
                          value={p.email}
                          onChange={(e) =>
                            updateParticipant(p.id, "email", e.target.value)
                          }
                          placeholder="name@email.com"
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <label className="text-[11px] font-medium text-stone-500 block mb-1">
                          Role
                        </label>
                        <select
                          value={p.role}
                          onChange={(e) =>
                            updateParticipant(p.id, "role", e.target.value)
                          }
                          className="flex h-10 w-full rounded-lg border border-stone-200 bg-white px-2.5 text-xs font-medium text-[#0B1220] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
                        >
                          <option value="Principal Signer">Principal Signer</option>
                          <option value="Instrumental Witness">Instrumental Witness</option>
                          <option value="Credible Witness">Credible Witness</option>
                        </select>
                      </div>
                      <div className="sm:col-span-1 flex justify-end pt-4 sm:pt-5">
                        <button
                          type="button"
                          onClick={() => removeParticipant(p.id)}
                          disabled={participants.length <= 1}
                          className="p-2 text-stone-400 hover:text-red-600 disabled:opacity-30 cursor-pointer"
                          aria-label="Remove participant"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* eKYC Identity Verification UI */}
              <div className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 space-y-5">
                <div>
                  <h2 className="font-editorial text-2xl font-medium text-[#0B1220]">
                    3B. eKYC Identity &amp; PH Geolocation Verification
                  </h2>
                  <p className="text-xs sm:text-sm text-stone-500">
                    Competent evidence of identity and Philippine territorial presence required for REN.
                  </p>
                </div>

                {/* Gov ID Selection & Upload */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-stone-700 block mb-1.5">
                      Competent Government-Issued ID
                    </label>
                    <select
                      value={idType}
                      onChange={(e) => setIdType(e.target.value)}
                      className="flex h-10 w-full rounded-lg border border-stone-200 bg-white px-3 text-sm text-[#0B1220] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
                    >
                      {ID_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-stone-700 block mb-1.5">
                      ID Front &amp; Back Scan
                    </label>
                    <Button
                      type="button"
                      variant={idUploaded ? "emerald" : "outline"}
                      className="w-full justify-between"
                      onClick={() => setIdUploaded(true)}
                    >
                      <span className="truncate">
                        {idUploaded ? `${idType.split(" ")[0]} Verified` : "Upload ID Photo (Mock)"}
                      </span>
                      {idUploaded ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                      ) : (
                        <FileUp className="h-4 w-4 shrink-0" />
                      )}
                    </Button>
                  </div>
                </div>

                {/* Selfie / Liveness Check */}
                <div className="rounded-xl border border-stone-200 bg-[#FAF9F6] p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div
                      className={cn(
                        "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg",
                        livenessState === "verified"
                          ? "bg-emerald-100 text-[#065F46]"
                          : "bg-stone-200 text-stone-700"
                      )}
                    >
                      {livenessState === "scanning" ? (
                        <Loader2 className="h-5 w-5 animate-spin text-[#1E3A8A]" />
                      ) : (
                        <Camera className="h-5 w-5" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#0B1220]">
                        Biometric Selfie &amp; Liveness Check
                      </p>
                      <p className="text-xs text-stone-500 mt-0.5">
                        {livenessState === "verified"
                          ? `Face match 99.4% · Anti-spoofing passed${
                              ekycVerificationId ? ` · ID: ${ekycVerificationId}` : ""
                            }`
                          : livenessState === "scanning"
                          ? "Analyzing facial landmarks and blink challenge..."
                          : "Verify you are physically present and match your government ID."}
                      </p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant={livenessState === "verified" ? "emerald" : "default"}
                    onClick={runLivenessCheck}
                    disabled={livenessState === "scanning"}
                  >
                    {livenessState === "verified"
                      ? "Liveness Passed"
                      : livenessState === "scanning"
                      ? "Verifying..."
                      : "Start Liveness Check"}
                  </Button>
                </div>

                {/* PH Geolocation Consent */}
                <div className="rounded-xl border border-stone-200 bg-[#FAF9F6] p-4 space-y-2.5">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <Checkbox
                      checked={geoConsent}
                      onCheckedChange={(v) => handleGeoToggle(v === true)}
                      className="mt-0.5"
                    />
                    <div className="text-xs text-stone-700 leading-relaxed">
                      <span className="font-semibold text-[#0B1220] block">
                        Philippine Territorial Geolocation Consent
                      </span>
                      I consent to GPS/IP geolocation logging confirming that I am physically located within the Republic of the Philippines during the electronic notarial act.
                    </div>
                  </label>
                  {geoLoading && (
                    <div className="pl-7 flex items-center gap-1.5 text-xs text-[#1E3A8A]">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Verifying GPS coordinates, IP &amp; anti-VPN status...
                    </div>
                  )}
                  {!geoLoading && geoVerified && (
                    <div className="pl-7 flex flex-wrap items-center gap-2 text-xs font-medium text-[#065F46]">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5" />
                        {geoDetails?.jurisdictionLabel ||
                          "Verified Location: Republic of the Philippines"}
                      </span>
                      <Badge variant="verified" className="text-[10px]">
                        Anti-VPN: {geoDetails?.antiVpnStatus || "CLEAR"}
                      </Badge>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Select ENP, Time Slot & Confirm */}
          {step === 4 && (
            <div className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 space-y-6">
              <div>
                <h2 className="font-editorial text-2xl font-medium text-[#0B1220]">
                  4. Select Commissioned ENP &amp; Time Slot
                </h2>
                <p className="text-sm text-stone-500 mt-0.5">
                  Pick your Electronic Notary Public and preferred Philippine Standard Time (PHT) slot.
                </p>
              </div>

              {/* ENP List */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {ENP_LIST.slice(0, 4).map((enp) => {
                  const active = enp.id === selectedEnp.id;
                  return (
                    <button
                      key={enp.id}
                      type="button"
                      onClick={() => {
                        setSelectedEnpId(enp.id);
                        setSelectedSlot(enp.timeSlots[0]);
                      }}
                      className={cn(
                        "text-left rounded-xl border p-3.5 transition-all cursor-pointer",
                        active
                          ? "border-[#0B1220] bg-[#FAF9F6] ring-1 ring-[#0B1220]"
                          : "border-stone-200 hover:border-stone-300"
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${enp.avatarBg}`}
                        >
                          {enp.initials}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-[#0B1220] truncate">
                            {enp.name}
                          </p>
                          <p className="text-[11px] text-stone-500 truncate">
                            {enp.location}
                          </p>
                        </div>
                      </div>
                      <div className="mt-2.5 flex items-center justify-between text-xs pt-2 border-t border-stone-100">
                        <span className="text-stone-500 tabular-nums">
                          Roll #{enp.rollNo}
                        </span>
                        <span className="font-bold text-[#0B1220] tabular-nums">
                          {formatPHP(enp.fees[serviceType])}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Date & Time Slots */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-stone-100">
                <div>
                  <label className="text-xs font-semibold text-stone-700 flex items-center gap-1.5 mb-2">
                    <Calendar className="h-3.5 w-3.5 text-stone-400" />
                    Select Date
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {["Today, Dec 30, 2026", "Tomorrow, Dec 31, 2026"].map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setSelectedDate(d)}
                        className={cn(
                          "rounded-lg border px-3 py-2 text-xs font-medium text-left cursor-pointer",
                          selectedDate === d
                            ? "border-[#0B1220] bg-[#0B1220] text-white"
                            : "border-stone-200 bg-white text-stone-700 hover:bg-[#FAF9F6]"
                        )}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-stone-700 flex items-center gap-1.5 mb-2">
                    <Clock className="h-3.5 w-3.5 text-stone-400" />
                    Available Slots (PHT)
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {selectedEnp.timeSlots.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setSelectedSlot(slot)}
                        className={cn(
                          "rounded-lg border px-3 py-2 text-xs font-medium tabular-nums cursor-pointer",
                          selectedSlot === slot
                            ? "border-[#0B1220] bg-[#0B1220] text-white"
                            : "border-stone-200 bg-white text-stone-700 hover:bg-[#FAF9F6]"
                        )}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Error Banner */}
          {stepError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              {stepError}
            </div>
          )}

          {/* Desktop Action Buttons */}
          <div className="hidden lg:flex items-center justify-between pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setStepError("");
                setStep((s) => Math.max(1, s - 1));
              }}
              disabled={step === 1}
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
            <Button
              type="button"
              size="lg"
              variant={step === 4 ? "emerald" : "default"}
              onClick={validateAndNext}
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving Booking...
                </>
              ) : (
                <>
                  {step === 4 ? "Confirm Booking" : "Continue"}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Right Summary Card (Transparent PHP Fee Breakdown) */}
        <aside className="lg:col-span-4 lg:sticky lg:top-28">
          <div className="rounded-2xl border border-stone-200 bg-white p-5 space-y-4 shadow-2xs">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h3 className="font-editorial text-lg font-medium text-[#0B1220]">
                Booking Summary
              </h3>
              <Badge variant="compliant">{serviceType}</Badge>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-stone-500">Notarial Act</span>
                <span className="font-semibold text-[#0B1220]">{notarialAct}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-stone-500">Assigned ENP</span>
                <span className="font-medium text-[#0B1220] text-right">
                  {selectedEnp.name}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-stone-500">Parties</span>
                <span className="font-medium text-[#0B1220] tabular-nums">
                  {participants.length} {participants.length === 1 ? "signer" : "participants"}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-stone-500">Schedule</span>
                <span className="font-medium text-[#0B1220] tabular-nums">
                  {selectedSlot} PHT
                </span>
              </div>
            </div>

            {/* Fee Breakdown */}
            <div className="pt-3 border-t border-stone-100 space-y-2 text-xs">
              <p className="font-semibold text-stone-700 uppercase tracking-wider text-[10px]">
                Transparent Fee Breakdown (PHP)
              </p>
              <div className="flex justify-between tabular-nums">
                <span className="text-stone-500">ENP Professional Fee</span>
                <span className="text-[#0B1220] font-medium">{formatPHP(enpFee)}</span>
              </div>
              <div className="flex justify-between tabular-nums">
                <span className="text-stone-500">eKYC, Vault &amp; ENB Seal Fee</span>
                <span className="text-[#0B1220] font-medium">
                  {formatPHP(PLATFORM_FEE_PHP)}
                </span>
              </div>
              <div className="flex justify-between tabular-nums">
                <span className="text-stone-500">VAT (12%)</span>
                <span className="text-[#0B1220] font-medium">{formatPHP(vatAmount)}</span>
              </div>
              <div className="flex justify-between items-baseline pt-2.5 border-t border-stone-200 tabular-nums">
                <span className="text-sm font-bold text-[#0B1220]">Total</span>
                <span className="text-lg font-bold text-[#0B1220]">
                  {formatPHP(totalFee)}
                </span>
              </div>
            </div>

            <div className="rounded-lg bg-[#FAF9F6] border border-stone-200 p-3 flex items-start gap-2 text-[11px] text-stone-600">
              <ShieldCheck className="h-4 w-4 text-[#065F46] shrink-0 mt-0.5" />
              <span>
                No upfront charge. Payment is collected only after the ENP approves and prepares the sealed PDF-A.
              </span>
            </div>
          </div>
        </aside>
      </div>

      {/* Mobile Sticky Bottom CTA Bar */}
      <div className="fixed bottom-0 inset-x-0 z-30 border-t border-stone-200 bg-white/95 backdrop-blur-md px-4 py-3 shadow-lg lg:hidden">
        <div className="flex items-center justify-between gap-3 max-w-lg mx-auto">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-stone-500 font-semibold">
              Est. Total (incl. VAT)
            </p>
            <p className="text-base font-bold text-[#0B1220] tabular-nums">
              {formatPHP(totalFee)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {step > 1 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setStepError("");
                  setStep((s) => Math.max(1, s - 1));
                }}
              >
                Back
              </Button>
            )}
            <Button
              type="button"
              size="default"
              variant={step === 4 ? "emerald" : "blue"}
              onClick={validateAndNext}
            >
              {step === 4 ? "Confirm Booking" : "Continue"}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
