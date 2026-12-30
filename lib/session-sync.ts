import { doc, onSnapshot, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "./firebase";

export interface LiveSessionState {
  principalSigned: boolean;
  witnessSigned: boolean;
  enpSealed: boolean;
  isPaid: boolean;
  checkedItems: Record<string, boolean>;
  sealPosition: { x: number; y: number };
  sealedSha256?: string;
}

export const DEFAULT_SESSION_STATE: LiveSessionState = {
  principalSigned: false,
  witnessSigned: false,
  enpSealed: false,
  isPaid: false,
  checkedItems: {
    "id-match": true,
    "geo-ph": true,
    voluntary: false,
    "act-rule": false,
  },
  sealPosition: { x: 50, y: 80 },
};

/**
 * Subscribes to real-time updates for `sessions/{sessionId}` via Firestore onSnapshot.
 * Returns an unsubscribe function.
 */
export function subscribeToSessionState(
  sessionId: string,
  onUpdate: (state: LiveSessionState, isLive: boolean) => void
): () => void {
  try {
    const ref = doc(db, "sessions", sessionId);
    return onSnapshot(
      ref,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as Partial<LiveSessionState>;
          onUpdate(
            {
              ...DEFAULT_SESSION_STATE,
              ...data,
              checkedItems: {
                ...DEFAULT_SESSION_STATE.checkedItems,
                ...(data.checkedItems || {}),
              },
            },
            true
          );
        } else {
          onUpdate(DEFAULT_SESSION_STATE, true);
        }
      },
      () => {
        onUpdate(DEFAULT_SESSION_STATE, false);
      }
    );
  } catch {
    onUpdate(DEFAULT_SESSION_STATE, false);
    return () => {};
  }
}

/**
 * Persists a partial update to `sessions/{sessionId}` so all connected participants
 * (ENP, Principal, Witness) see signatures, checklist ticks, and seals in real time.
 */
export async function syncSessionState(
  sessionId: string,
  patch: Partial<LiveSessionState>
): Promise<void> {
  try {
    await setDoc(
      doc(db, "sessions", sessionId),
      {
        ...patch,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch {
    // Graceful no-op when unauthenticated / demo mode
  }
}
