export interface GeoVerificationResult {
  verified: boolean;
  country: string;
  coordinates: {
    latitude: number;
    longitude: number;
    accuracyMeters: number | null;
  } | null;
  timezone: string;
  timezoneMatchesPH: boolean;
  antiVpnStatus: "CLEAR" | "VPN_OR_PROXY_DETECTED";
  jurisdictionLabel: string;
  checkedAt: string;
}

/**
 * Captures real browser GPS coordinates (with graceful fallback to IP/Timezone)
 * and verifies Philippine territorial presence via `/api/geo/verify`.
 */
export async function verifyPhilippineGeolocation(): Promise<GeoVerificationResult> {
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Manila";

  let coords: { latitude: number; longitude: number; accuracy?: number } | null = null;

  if (typeof navigator !== "undefined" && "geolocation" in navigator) {
    try {
      const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 5000,
          maximumAge: 60000,
        });
      });
      coords = {
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
        accuracy: pos.coords.accuracy,
      };
    } catch {
      // User declined GPS or desktop without GPS — server verifies via IP + Timezone
      coords = null;
    }
  }

  const res = await fetch("/api/geo/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      latitude: coords?.latitude,
      longitude: coords?.longitude,
      accuracy: coords?.accuracy,
      timezone,
    }),
  });

  if (!res.ok) {
    throw new Error("Geolocation verification failed");
  }

  return (await res.json()) as GeoVerificationResult;
}
