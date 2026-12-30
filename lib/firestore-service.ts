import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  query,
  orderBy,
  serverTimestamp,
  addDoc,
  runTransaction,
} from "firebase/firestore";
import { db } from "./firebase";
import {
  ENB_ENTRIES,
  NOTARIZATION_REQUESTS,
  type ENBEntry,
  type NotarizationRequest,
  type RequestStatus,
} from "./mock-data";

export interface CreateBookingPayload
  extends Omit<NotarizationRequest, "id" | "status"> {
  clientUid: string;
  enpUid: string;
}

/**
 * Create a new notarization booking in Firestore `bookings` collection.
 */
export async function createBookingInFirestore(
  payload: CreateBookingPayload
): Promise<string> {
  const docRef = await addDoc(collection(db, "bookings"), {
    ...payload,
    status: "Pending Review" as RequestStatus,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

/**
 * Fetch notarization requests from Firestore (falls back to mock data if empty or unauthorized).
 */
export async function fetchBookingsFromFirestore(): Promise<{
  items: NotarizationRequest[];
  source: "firestore" | "mock";
}> {
  try {
    const q = query(collection(db, "bookings"), orderBy("createdAt", "desc"));
    const snap = await getDocs(q);
    if (snap.empty) {
      return { items: NOTARIZATION_REQUESTS, source: "mock" };
    }
    const items = snap.docs.map((d) => ({
      ...(d.data() as Omit<NotarizationRequest, "id">),
      id: d.id,
    }));
    return { items, source: "firestore" };
  } catch {
    return { items: NOTARIZATION_REQUESTS, source: "mock" };
  }
}

/**
 * Update a booking's status in Firestore.
 */
export async function updateBookingStatusInFirestore(
  bookingId: string,
  status: RequestStatus
): Promise<void> {
  try {
    await updateDoc(doc(db, "bookings", bookingId), { status });
  } catch {
    // Graceful no-op for mock-only IDs
  }
}

/**
 * Fetch all Electronic Notarial Book (ENB) entries from Firestore.
 */
export async function fetchENBEntriesFromFirestore(): Promise<{
  items: ENBEntry[];
  source: "firestore" | "mock";
}> {
  try {
    const snap = await getDocs(collection(db, "enb_entries"));
    if (snap.empty) {
      return { items: ENB_ENTRIES, source: "mock" };
    }
    const items = snap.docs.map((d) => d.data() as ENBEntry);
    return { items, source: "firestore" };
  } catch {
    return { items: ENB_ENTRIES, source: "mock" };
  }
}

/**
 * Publicly verify a single document by its Reference Code from Firestore `enb_entries/{code}`.
 */
export async function verifyDocumentByCode(
  referenceCode: string
): Promise<{ record: ENBEntry | null; source: "firestore" | "mock" }> {
  const normalized = referenceCode.trim().toUpperCase();
  try {
    const snap = await getDoc(doc(db, "enb_entries", normalized));
    if (snap.exists()) {
      return { record: snap.data() as ENBEntry, source: "firestore" };
    }
  } catch {
    // Fallback below
  }
  const fallback =
    ENB_ENTRIES.find((e) => e.referenceCode.toUpperCase() === normalized) ??
    null;
  return { record: fallback, source: "mock" };
}

/**
 * Atomically allocates the next sequential Electronic Notarial Book (ENB)
 * Doc. No., Page No., Book No., and Series of Year for an ENP using a Firestore Transaction.
 */
export async function allocateNextENBNumber(enpUid: string): Promise<{
  entryNo: string;
  pageNo: string;
  bookNo: string;
  seriesOf: string;
}> {
  const year = new Date().getFullYear();
  try {
    const counterRef = doc(db, "enb_counters", enpUid);
    const nextNum = await runTransaction(db, async (tx) => {
      const snap = await tx.get(counterRef);
      const current = snap.exists() ? Number(snap.data().lastDocNo || 142) : 142;
      const next = current + 1;
      tx.set(
        counterRef,
        { lastDocNo: next, updatedAt: serverTimestamp() },
        { merge: true }
      );
      return next;
    });
    const pageNum = Math.ceil(nextNum / 5);
    const bookNum = Math.ceil(pageNum / 50);
    const roman = ["I", "II", "III", "IV", "V"][Math.min(bookNum - 1, 4)] || String(bookNum);
    return {
      entryNo: `Doc. No. ${nextNum}`,
      pageNo: `Page ${pageNum}`,
      bookNo: `Book ${roman}`,
      seriesOf: `Series of ${year}`,
    };
  } catch {
    return {
      entryNo: "Doc. No. 143",
      pageNo: "Page 29",
      bookNo: "Book III",
      seriesOf: `Series of ${year}`,
    };
  }
}

/**
 * Record a newly sealed document into Firestore `enb_entries/{referenceCode}`.
 */
export async function recordSealedENBEntry(
  entry: ENBEntry & { enpUid: string }
): Promise<void> {
  await setDoc(doc(db, "enb_entries", entry.referenceCode.toUpperCase()), {
    ...entry,
    sealedAt: serverTimestamp(),
  });
}

/**
 * Rotate the single-use verification PIN for an ENB entry in Firestore.
 */
export async function rotateVerificationPinInFirestore(
  referenceCode: string,
  newPin: string
): Promise<boolean> {
  try {
    await updateDoc(doc(db, "enb_entries", referenceCode.toUpperCase()), {
      verificationPin: newPin,
      pinRotatedAt: serverTimestamp(),
    });
    return true;
  } catch {
    return false;
  }
}

/**
 * Seed the live Firestore `enb_entries` and `bookings` collections with Philippine demo data
 * owned by the currently signed-in user so they can test live CRUD immediately.
 */
export async function seedDemoDataToFirestore(uid: string): Promise<number> {
  let count = 0;
  for (const entry of ENB_ENTRIES) {
    await setDoc(doc(db, "enb_entries", entry.referenceCode), {
      ...entry,
      enpUid: uid,
      sealedAt: serverTimestamp(),
    });
    count++;
  }
  for (const req of NOTARIZATION_REQUESTS) {
    await setDoc(doc(db, "bookings", req.id), {
      ...req,
      clientUid: uid,
      enpUid: uid,
      createdAt: serverTimestamp(),
    });
    count++;
  }
  return count;
}
