import { NextResponse } from "next/server";
import { getAdminAuth } from "./firebase-admin";

export interface VerifiedCaller {
  uid: string;
  email?: string;
  role?: string;
  verified: boolean;
}

/**
 * Verifies the Firebase ID token from `Authorization: Bearer <token>`.
 * - If a Bearer token is provided and invalid/expired -> returns 401 NextResponse.
 * - If `REQUIRE_STRICT_AUTH=true` and no token is provided -> returns 401 NextResponse.
 * - Otherwise (staging demo mode without signed-in user) returns an unverified guest caller
 *   so interactive evaluation still works until strict auth is enforced via App Hosting env.
 */
export async function verifyApiAuth(
  request: Request
): Promise<{ caller: VerifiedCaller | null; errorResponse: NextResponse | null }> {
  const authHeader = request.headers.get("authorization") || "";
  const strictMode = process.env.REQUIRE_STRICT_AUTH === "true";

  if (!authHeader.startsWith("Bearer ")) {
    if (strictMode) {
      return {
        caller: null,
        errorResponse: NextResponse.json(
          { error: "Authentication required. Missing Bearer ID token." },
          { status: 401 }
        ),
      };
    }
    return { caller: null, errorResponse: null };
  }

  const idToken = authHeader.slice(7).trim();
  if (!idToken) {
    return {
      caller: null,
      errorResponse: NextResponse.json(
        { error: "Invalid Bearer token." },
        { status: 401 }
      ),
    };
  }

  try {
    const decoded = await getAdminAuth().verifyIdToken(idToken);
    return {
      caller: {
        uid: decoded.uid,
        email: decoded.email,
        role: (decoded.role as string | undefined) || "client",
        verified: true,
      },
      errorResponse: null,
    };
  } catch {
    return {
      caller: null,
      errorResponse: NextResponse.json(
        { error: "Invalid or expired Firebase ID token." },
        { status: 401 }
      ),
    };
  }
}
