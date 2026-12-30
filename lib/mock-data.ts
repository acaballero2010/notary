export type ServiceType = "REN" | "IEN" | "CONSULTATION";

export type NotarialActType =
  | "Acknowledgment"
  | "Jurat"
  | "Oath/Affirmation"
  | "Signature Witnessing";

export type RequestStatus = "Pending Review" | "Scheduled" | "In Session" | "Completed";

export type UserRole = "client" | "enp" | "enterprise";

export interface ENPProfile {
  id: string;
  name: string;
  title: string;
  rollNo: string;
  commissionNo: string;
  ibpChapter: string;
  location: string;
  region: "Metro Manila" | "Cebu" | "Cavite";
  specialties: string[];
  rating: number;
  completedActs: number;
  availableToday: boolean;
  nextSlot: string;
  timeSlots: string[];
  fees: {
    REN: number;
    IEN: number;
    CONSULTATION: number;
  };
  languages: string[];
  verified: boolean;
  initials: string;
  avatarBg: string;
}

export interface DocumentEligibilityItem {
  id: string;
  category: string;
  eligible: boolean;
  recommendedAct?: NotarialActType;
  description: string;
  examples: string[];
  ruleNote: string;
}

export interface NotarizationRequest {
  id: string;
  referenceCode: string;
  documentTitle: string;
  serviceType: ServiceType;
  notarialAct: NotarialActType;
  clientName: string;
  clientEmail: string;
  witnessName?: string;
  enpId: string;
  enpName: string;
  scheduledDate: string;
  scheduledTime: string;
  location: string;
  feePHP: number;
  status: RequestStatus;
  ekycVerified: boolean;
  phGeoVerified: boolean;
  idType: string;
  sha256Hash: string;
  notes?: string;
}

export interface ENBEntry {
  entryNo: string;
  bookNo: string;
  pageNo: string;
  seriesOf: string;
  referenceCode: string;
  documentTitle: string;
  notarialAct: NotarialActType;
  parties: string[];
  enpName: string;
  enpCommissionNo: string;
  enpRollNo: string;
  timestamp: string;
  location: string;
  sha256Hash: string;
  status: "Sealed" | "Revoked" | "Pending Seal";
  verificationPin: string;
  feePHP: number;
}

export interface ChatMessage {
  id: string;
  requestId: string;
  sender: "client" | "enp";
  senderName: string;
  text: string;
  timestamp: string;
}

export const ENP_LIST: ENPProfile[] = [
  {
    id: "enp-1",
    name: "Atty. Maria Clara S. Reyes",
    title: "Electronic Notary Public & Corporate Counsel",
    rollNo: "68412",
    commissionNo: "MKT-ENP-2025-0418",
    ibpChapter: "IBP Makati Chapter",
    location: "Ayala Ave., Makati City",
    region: "Metro Manila",
    specialties: ["Corporate & SEC", "Real Estate Deeds", "Powers of Attorney"],
    rating: 4.9,
    completedActs: 214,
    availableToday: true,
    nextSlot: "Today, 1:00 PM PHT",
    timeSlots: ["1:00 PM", "2:30 PM", "4:00 PM", "5:30 PM"],
    fees: { REN: 850, IEN: 1200, CONSULTATION: 1500 },
    languages: ["English", "Filipino"],
    verified: true,
    initials: "MR",
    avatarBg: "bg-slate-900 text-white",
  },
  {
    id: "enp-2",
    name: "Atty. Rafael D. Bautista",
    title: "Electronic Notary Public & Banking Specialist",
    rollNo: "64109",
    commissionNo: "TGG-ENP-2025-0192",
    ibpChapter: "IBP Taguig Chapter",
    location: "Bonifacio Global City, Taguig",
    region: "Metro Manila",
    specialties: ["Commercial Contracts", "Banking & Finance", "Corporate & SEC"],
    rating: 4.9,
    completedActs: 189,
    availableToday: true,
    nextSlot: "Today, 1:30 PM PHT",
    timeSlots: ["1:30 PM", "3:00 PM", "4:30 PM", "6:00 PM"],
    fees: { REN: 950, IEN: 1350, CONSULTATION: 1800 },
    languages: ["English", "Filipino"],
    verified: true,
    initials: "RB",
    avatarBg: "bg-blue-700 text-white",
  },
  {
    id: "enp-3",
    name: "Atty. Patricia Anne Lim-Santos",
    title: "Electronic Notary Public & Family Law Practitioner",
    rollNo: "71204",
    commissionNo: "CEB-ENP-2025-0881",
    ibpChapter: "IBP Cebu City Chapter",
    location: "Cebu IT Park, Cebu City",
    region: "Cebu",
    specialties: ["Affidavits & Jurats", "Powers of Attorney", "Academic & HR"],
    rating: 4.8,
    completedActs: 162,
    availableToday: true,
    nextSlot: "Today, 2:00 PM PHT",
    timeSlots: ["2:00 PM", "3:30 PM", "4:30 PM", "5:30 PM"],
    fees: { REN: 750, IEN: 1000, CONSULTATION: 1200 },
    languages: ["English", "Filipino", "Cebuano"],
    verified: true,
    initials: "PL",
    avatarBg: "bg-emerald-700 text-white",
  },
  {
    id: "enp-4",
    name: "Atty. Jose Miguel V. Villanueva",
    title: "Senior Electronic Notary Public & Conveyancing Counsel",
    rollNo: "61988",
    commissionNo: "PSG-ENP-2025-0305",
    ibpChapter: "IBP Rizal (RSM) Chapter",
    location: "Ortigas Center, Pasig City",
    region: "Metro Manila",
    specialties: ["Real Estate Deeds", "Powers of Attorney", "Commercial Contracts"],
    rating: 5.0,
    completedActs: 308,
    availableToday: false,
    nextSlot: "Tomorrow, 9:00 AM PHT",
    timeSlots: ["9:00 AM", "10:30 AM", "2:00 PM", "4:00 PM"],
    fees: { REN: 900, IEN: 1250, CONSULTATION: 1600 },
    languages: ["English", "Filipino"],
    verified: true,
    initials: "JV",
    avatarBg: "bg-slate-800 text-white",
  },
  {
    id: "enp-5",
    name: "Atty. Carmela Joy T. Mendoza",
    title: "Electronic Notary Public & Labor/Tech Counsel",
    rollNo: "73510",
    commissionNo: "CAV-ENP-2025-0114",
    ibpChapter: "IBP Cavite Chapter",
    location: "Imus / Bacoor, Cavite",
    region: "Cavite",
    specialties: ["Affidavits & Jurats", "Academic & HR", "Commercial Contracts"],
    rating: 4.8,
    completedActs: 94,
    availableToday: true,
    nextSlot: "Today, 3:00 PM PHT",
    timeSlots: ["3:00 PM", "4:00 PM", "5:00 PM", "6:30 PM"],
    fees: { REN: 700, IEN: 950, CONSULTATION: 1200 },
    languages: ["English", "Filipino"],
    verified: true,
    initials: "CM",
    avatarBg: "bg-indigo-700 text-white",
  },
  {
    id: "enp-6",
    name: "Atty. Lorenzo Emmanuel P. Cruz",
    title: "Electronic Notary Public & Corporate Secretary",
    rollNo: "66745",
    commissionNo: "MNL-ENP-2025-0529",
    ibpChapter: "IBP PPLM Chapter",
    location: "Filinvest City, Alabang, Muntinlupa",
    region: "Metro Manila",
    specialties: ["Corporate & SEC", "Banking & Finance", "Affidavits & Jurats"],
    rating: 4.9,
    completedActs: 147,
    availableToday: true,
    nextSlot: "Today, 2:30 PM PHT",
    timeSlots: ["2:30 PM", "4:00 PM", "5:30 PM"],
    fees: { REN: 850, IEN: 1150, CONSULTATION: 1500 },
    languages: ["English", "Filipino"],
    verified: true,
    initials: "LC",
    avatarBg: "bg-slate-700 text-white",
  },
];

export const DOCUMENT_ELIGIBILITY: DocumentEligibilityItem[] = [
  {
    id: "poa",
    category: "Powers of Attorney",
    eligible: true,
    recommendedAct: "Acknowledgment",
    description:
      "Authorize a representative for banking, property management, Pag-IBIG/SSS, or government filings.",
    examples: [
      "Special Power of Attorney (SPA)",
      "General Power of Attorney (GPA)",
      "Bank / Loan Representative Authorization",
    ],
    ruleNote: "Requires valid PhilSys/Gov ID and live videoconference appearance (REN).",
  },
  {
    id: "affidavits",
    category: "Affidavits & Jurats",
    eligible: true,
    recommendedAct: "Jurat",
    description:
      "Sworn statements of fact subscribed and sworn to live before an Electronic Notary Public.",
    examples: [
      "Affidavit of Loss (ID, Title, Passbook)",
      "Affidavit of Support & Consent",
      "Affidavit of Undertaking / One and the Same Person",
    ],
    ruleNote: "Must NOT be pre-signed. Principal must sign live during the recorded session.",
  },
  {
    id: "commercial",
    category: "Commercial Contracts & Deeds",
    eligible: true,
    recommendedAct: "Acknowledgment",
    description:
      "Bilateral or multilateral agreements, conveyances, and binding commercial instruments.",
    examples: [
      "Deed of Absolute Sale (Motor Vehicle / Property)",
      "Contract of Lease & Sublease",
      "Memorandum of Agreement (MOA) / Loan Agreement",
    ],
    ruleNote: "Supports multi-signer & witness remote rooms with individual eKYC verification.",
  },
  {
    id: "corporate",
    category: "Corporate & SEC Docs",
    eligible: true,
    recommendedAct: "Acknowledgment",
    description:
      "Board approvals, corporate certifications, and regulatory filings for Philippine corporations.",
    examples: [
      "Secretary's Certificate",
      "Board Resolution",
      "GIS Sworn Declaration & Deed of Assignment of Shares",
    ],
    ruleNote: "Accepted by SEC, BIR, and major Philippine banks via QR & SHA-256 verification.",
  },
  {
    id: "academic-hr",
    category: "Academic & Employment Records",
    eligible: true,
    recommendedAct: "Oath/Affirmation",
    description:
      "Employment undertakings, non-disclosure agreements, oaths, and parental travel consents.",
    examples: [
      "DSWD Parental Travel Consent Affidavit",
      "Oath of Office / PRC Undertaking",
      "Employment Bond & Confidentiality Agreement",
    ],
    ruleNote: "Fast-track 15-minute REN sessions with instant PDF-A sealed output.",
  },
  {
    id: "wills",
    category: "Notarial Wills",
    eligible: false,
    description:
      "Last Wills and Testaments requiring solemn testamentary execution under the Civil Code.",
    examples: [
      "Notarial Last Will & Testament",
      "Codicils to a Notarial Will",
    ],
    ruleNote:
      "Explicitly EXCLUDED under Supreme Court A.M. No. 24-10-14-SC (2025 Rules on Electronic Notarization).",
  },
  {
    id: "depositions",
    category: "Depositions",
    eligible: false,
    description:
      "Judicial or extrajudicial depositions taken for court proceedings.",
    examples: [
      "Rule 23 Oral Depositions",
      "Written Interrogatory Depositions",
    ],
    ruleNote:
      "Explicitly EXCLUDED under A.M. No. 24-10-14-SC. Must follow Rules of Court procedures.",
  },
];

export const NOTARIZATION_REQUESTS: NotarizationRequest[] = [
  {
    id: "SES-2026-0418",
    referenceCode: "SLY-2026-8841-PH",
    documentTitle: "Special Power of Attorney — BPI Housing Loan Representative",
    serviceType: "REN",
    notarialAct: "Acknowledgment",
    clientName: "Juan Carlos M. Dela Cruz",
    clientEmail: "jc.delacruz@gmail.com",
    witnessName: "Elena R. Dela Cruz",
    enpId: "enp-1",
    enpName: "Atty. Maria Clara S. Reyes",
    scheduledDate: "Dec 30, 2026",
    scheduledTime: "1:00 PM PHT",
    location: "Quezon City, Metro Manila (Verified PH IP)",
    feePHP: 850,
    status: "In Session",
    ekycVerified: true,
    phGeoVerified: true,
    idType: "PhilSys National ID (ePhilID)",
    sha256Hash: "8f434346648f6b96df89dda901c5176b10a6d83961dd3c1ac88b59b2dc327aa4",
    notes: "Client and 1 witness joining from Quezon City. PDF-A verified.",
  },
  {
    id: "SES-2026-0419",
    referenceCode: "SLY-2026-8842-PH",
    documentTitle: "Affidavit of Loss — PRC Professional Identification Card",
    serviceType: "REN",
    notarialAct: "Jurat",
    clientName: "Kristine Mae P. Soriano",
    clientEmail: "kristine.soriano@outlook.ph",
    enpId: "enp-1",
    enpName: "Atty. Maria Clara S. Reyes",
    scheduledDate: "Dec 30, 2026",
    scheduledTime: "2:30 PM PHT",
    location: "Cebu City, Cebu (Verified PH IP)",
    feePHP: 850,
    status: "Pending Review",
    ekycVerified: true,
    phGeoVerified: true,
    idType: "Philippine Passport",
    sha256Hash: "4e07408562bedb8b60ce05c1decfe3ad16b72230967de01f640b7e4729b49fce",
    notes: "Jurat warning acknowledged — document uploaded unsigned.",
  },
  {
    id: "SES-2026-0420",
    referenceCode: "SLY-2026-8843-PH",
    documentTitle: "Secretary's Certificate — Opening of Corporate Payroll Account",
    serviceType: "REN",
    notarialAct: "Acknowledgment",
    clientName: "Marco Antonio G. Tan",
    clientEmail: "mtan@pacificventures.ph",
    witnessName: "Bea Clarisse L. Sy",
    enpId: "enp-1",
    enpName: "Atty. Maria Clara S. Reyes",
    scheduledDate: "Dec 30, 2026",
    scheduledTime: "4:00 PM PHT",
    location: "Makati City, Metro Manila (Verified PH IP)",
    feePHP: 850,
    status: "Scheduled",
    ekycVerified: true,
    phGeoVerified: true,
    idType: "UMID Card",
    sha256Hash: "6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b",
    notes: "Enterprise account — Pacific Ventures Corp. Requires BDO verification QR.",
  },
  {
    id: "SES-2026-0415",
    referenceCode: "SLY-2026-8835-PH",
    documentTitle: "Deed of Absolute Sale — 2023 Toyota Vios 1.3 XLE",
    serviceType: "IEN",
    notarialAct: "Acknowledgment",
    clientName: "Roberto L. Aquino",
    clientEmail: "r.aquino@yahoo.com.ph",
    witnessName: "Danilo S. Mercado",
    enpId: "enp-1",
    enpName: "Atty. Maria Clara S. Reyes",
    scheduledDate: "Dec 29, 2026",
    scheduledTime: "3:30 PM PHT",
    location: "Ayala Ave., Makati City (In-Person)",
    feePHP: 1200,
    status: "Completed",
    ekycVerified: true,
    phGeoVerified: true,
    idType: "LTO Driver's License",
    sha256Hash: "d4735e3a265e16eee03f59718b9b5d03019c07d8b6c51f90da3a666eec13ab35",
  },
  {
    id: "SES-2026-0412",
    referenceCode: "SLY-2026-8829-PH",
    documentTitle: "Affidavit of Support and Consent to Travel (Minor)",
    serviceType: "REN",
    notarialAct: "Jurat",
    clientName: "Marisol D. Evangelista",
    clientEmail: "marisol.evangelista@gmail.com",
    enpId: "enp-3",
    enpName: "Atty. Patricia Anne Lim-Santos",
    scheduledDate: "Dec 29, 2026",
    scheduledTime: "10:15 AM PHT",
    location: "Bacoor, Cavite (Verified PH IP)",
    feePHP: 750,
    status: "Completed",
    ekycVerified: true,
    phGeoVerified: true,
    idType: "Philippine Passport",
    sha256Hash: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
  },
];

export const ENB_ENTRIES: ENBEntry[] = [
  {
    entryNo: "Doc. No. 142",
    bookNo: "Book III",
    pageNo: "Page 29",
    seriesOf: "Series of 2026",
    referenceCode: "SLY-2026-8841-PH",
    documentTitle: "Special Power of Attorney — BPI Housing Loan Representative",
    notarialAct: "Acknowledgment",
    parties: ["Juan Carlos M. Dela Cruz", "Elena R. Dela Cruz (Witness)"],
    enpName: "Atty. Maria Clara S. Reyes",
    enpCommissionNo: "MKT-ENP-2025-0418",
    enpRollNo: "68412",
    timestamp: "2026-12-30 13:14:22 PHT",
    location: "Makati City, Metro Manila",
    sha256Hash: "8f434346648f6b96df89dda901c5176b10a6d83961dd3c1ac88b59b2dc327aa4",
    status: "Sealed",
    verificationPin: "241014",
    feePHP: 850,
  },
  {
    entryNo: "Doc. No. 141",
    bookNo: "Book III",
    pageNo: "Page 29",
    seriesOf: "Series of 2026",
    referenceCode: "SLY-2026-8835-PH",
    documentTitle: "Deed of Absolute Sale — 2023 Toyota Vios 1.3 XLE",
    notarialAct: "Acknowledgment",
    parties: ["Roberto L. Aquino", "Danilo S. Mercado"],
    enpName: "Atty. Maria Clara S. Reyes",
    enpCommissionNo: "MKT-ENP-2025-0418",
    enpRollNo: "68412",
    timestamp: "2026-12-29 15:48:09 PHT",
    location: "Makati City, Metro Manila",
    sha256Hash: "d4735e3a265e16eee03f59718b9b5d03019c07d8b6c51f90da3a666eec13ab35",
    status: "Sealed",
    verificationPin: "241014",
    feePHP: 1200,
  },
  {
    entryNo: "Doc. No. 140",
    bookNo: "Book III",
    pageNo: "Page 28",
    seriesOf: "Series of 2026",
    referenceCode: "SLY-2026-8829-PH",
    documentTitle: "Affidavit of Support and Consent to Travel (Minor)",
    notarialAct: "Jurat",
    parties: ["Marisol D. Evangelista"],
    enpName: "Atty. Patricia Anne Lim-Santos",
    enpCommissionNo: "CEB-ENP-2025-0881",
    enpRollNo: "71204",
    timestamp: "2026-12-29 10:29:44 PHT",
    location: "Cebu City, Cebu",
    sha256Hash: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    status: "Sealed",
    verificationPin: "241014",
    feePHP: 750,
  },
  {
    entryNo: "Doc. No. 139",
    bookNo: "Book III",
    pageNo: "Page 28",
    seriesOf: "Series of 2026",
    referenceCode: "SLY-2026-8821-PH",
    documentTitle: "Secretary's Certificate — Authorized Signatories (Metrobank)",
    notarialAct: "Acknowledgment",
    parties: ["Atty. Gabriel S. Lim", "Pacific Ventures Corp."],
    enpName: "Atty. Rafael D. Bautista",
    enpCommissionNo: "TGG-ENP-2025-0192",
    enpRollNo: "64109",
    timestamp: "2026-12-28 16:05:11 PHT",
    location: "Bonifacio Global City, Taguig",
    sha256Hash: "2c26b46b68ffc68ff99b453c1d30413413422d706483bfa0f98a5e886266e7ae",
    status: "Sealed",
    verificationPin: "241014",
    feePHP: 950,
  },
  {
    entryNo: "Doc. No. 138",
    bookNo: "Book III",
    pageNo: "Page 28",
    seriesOf: "Series of 2026",
    referenceCode: "SLY-2026-0000-TAMPER",
    documentTitle: "Contract of Lease — Unit 14B Salcedo Village (Altered Copy)",
    notarialAct: "Acknowledgment",
    parties: ["Alfonso V. Navarro", "Ramon T. Gomez"],
    enpName: "Atty. Maria Clara S. Reyes",
    enpCommissionNo: "MKT-ENP-2025-0418",
    enpRollNo: "68412",
    timestamp: "2026-12-27 11:42:19 PHT",
    location: "Makati City, Metro Manila",
    sha256Hash: "0000000000000000deadbeef9912a34b56c78d90e12f34a56b78c90d12e34f56",
    status: "Revoked",
    verificationPin: "241014",
    feePHP: 850,
  },
];

export const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: "m-1",
    requestId: "SES-2026-0418",
    sender: "client",
    senderName: "Juan Carlos M. Dela Cruz",
    text: "Good afternoon Atty. Reyes! I uploaded the PDF-A of our Special Power of Attorney for BPI. My wife Elena will join as witness.",
    timestamp: "12:42 PM",
  },
  {
    id: "m-2",
    requestId: "SES-2026-0418",
    sender: "enp",
    senderName: "Atty. Maria Clara S. Reyes",
    text: "Good afternoon Juan Carlos! Received and reviewed. Your PhilSys eKYC is green. Please have your physical ID ready on camera at 1:00 PM.",
    timestamp: "12:48 PM",
  },
  {
    id: "m-3",
    requestId: "SES-2026-0419",
    sender: "client",
    senderName: "Kristine Mae P. Soriano",
    text: "Hello Attorney, confirming I left the Affidavit of Loss unsigned as required for Jurat.",
    timestamp: "1:15 PM",
  },
];

export const PLATFORM_FEE_PHP = 150;
export const VAT_RATE = 0.12;
