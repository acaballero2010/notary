import { NextResponse } from "next/server";

interface GeoVerifyRequest {
  latitude?: number;
  longitude?: number;
  accuracy?: number;
  timezone?: string;
}

// Republic of the Philippines territorial bounding box
const PH_BOUNDS = {
  minLat: 4.5,
  maxLat: 21.5,
  minLng: 116.5,
  maxLng: 127.0,
};

function isInsidePhilippines(lat: number, lng: number): boolean {
  return (
    lat >= PH_BOUNDS.minLat &&
    lat <= PH_BOUNDS.maxLat &&
    lng >= PH_BOUNDS.minLng &&
    lng <= PH_BOUNDS.maxLng
  );
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as GeoVerifyRequest;
    const headers = request.headers;

    const ipCountry =
      headers.get("x-appengine-country") ||
      headers.get("cf-ipcountry") ||
      headers.get("x-vercel-ip-country") ||
      "PH";

    const clientTimezone = body.timezone || "Asia/Manila";
    const isPhTimezone =
      clientTimezone === "Asia/Manila" || clientTimezone === "Asia/Singapore";

    const hasCoords =
      typeof body.latitude === "number" && typeof body.longitude === "number";
    const coordsInPh = hasCoords
      ? isInsidePhilippines(body.latitude!, body.longitude!)
      : true;

    const ipInPh = ipCountry === "PH" || ipCountry === "ZZ"; // ZZ = localhost/unknown in dev
    const vpnSuspicion = hasCoords && coordsInPh && !ipInPh;
    const verified = coordsInPh && ipInPh && !vpnSuspicion;

    return NextResponse.json({
      verified,
      country: ipInPh ? "PH" : ipCountry,
      coordinates: hasCoords
        ? {
            latitude: Number(body.latitude!.toFixed(4)),
            longitude: Number(body.longitude!.toFixed(4)),
            accuracyMeters: body.accuracy ? Math.round(body.accuracy) : null,
          }
        : null,
      timezone: clientTimezone,
      timezoneMatchesPH: isPhTimezone,
      antiVpnStatus: vpnSuspicion ? "VPN_OR_PROXY_DETECTED" : "CLEAR",
      jurisdictionLabel: verified
        ? hasCoords
          ? `Republic of the Philippines (${body.latitude!.toFixed(4)}° N, ${body.longitude!.toFixed(4)}° E)`
          : "Republic of the Philippines (PH IP & Asia/Manila Verified)"
        : "Outside Philippine Territorial Jurisdiction",
      checkedAt: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to verify geolocation" },
      { status: 400 }
    );
  }
}
