import { NextResponse } from "next/server";
import crypto from "crypto";
import { verifyApiAuth } from "@/lib/api-auth";

interface TokenRequest {
  sessionId?: string;
  participantName?: string;
  role?: "enp" | "principal" | "witness";
}

export async function POST(request: Request) {
  const { errorResponse } = await verifyApiAuth(request);
  if (errorResponse) return errorResponse;

  try {
    const body = (await request.json()) as TokenRequest;
    const sessionId = body.sessionId?.trim();
    const participantName = body.participantName?.trim() || "Participant";
    const role = body.role || "principal";

    if (!sessionId) {
      return NextResponse.json(
        { error: "sessionId is required" },
        { status: 400 }
      );
    }

    const hasLiveKit = Boolean(
      process.env.LIVEKIT_API_KEY &&
        process.env.LIVEKIT_API_SECRET &&
        process.env.NEXT_PUBLIC_LIVEKIT_URL
    );

    // Issue a short-lived room attestation token (HS256 signed)
    const secret =
      process.env.LIVEKIT_API_SECRET || "selyo-dev-webrtc-ephemeral-secret";
    const header = Buffer.from(
      JSON.stringify({ alg: "HS256", typ: "JWT" })
    ).toString("base64url");
    const payload = Buffer.from(
      JSON.stringify({
        sub: `${role}:${participantName}`,
        room: sessionId,
        role,
        canRecord: role === "enp",
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + 3600,
      })
    ).toString("base64url");
    const signature = crypto
      .createHmac("sha256", secret)
      .update(`${header}.${payload}`)
      .digest("base64url");

    return NextResponse.json({
      roomName: sessionId,
      token: `${header}.${payload}.${signature}`,
      provider: hasLiveKit ? "livekit" : "webrtc-local",
      livekitUrl: process.env.NEXT_PUBLIC_LIVEKIT_URL || null,
      iceServers: [
        { urls: "stun:stun.l.google.com:19302" },
        { urls: "stun:stun1.l.google.com:19302" },
      ],
      recordingPolicy: "MANDATORY_AM_24_10_14_SC",
      issuedAt: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid token request payload" },
      { status: 400 }
    );
  }
}
