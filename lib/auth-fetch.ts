"use client";

import { auth } from "./firebase";

/**
 * Wrapper around `fetch` that automatically attaches the signed-in user's
 * Firebase ID token in the `Authorization: Bearer <token>` header.
 */
export async function authFetch(
  input: RequestInfo | URL,
  init: RequestInit = {}
): Promise<Response> {
  const headers = new Headers(init.headers);
  const currentUser = auth.currentUser;
  if (currentUser) {
    try {
      const token = await currentUser.getIdToken();
      headers.set("Authorization", `Bearer ${token}`);
    } catch {
      // Proceed without token if refresh fails
    }
  }
  return fetch(input, { ...init, headers });
}
