import { NextResponse } from "next/server";
import { checkTelemetryRateLimit } from "@/lib/admin-security";
import { extractClientIpFromHeaders, recordTrafficPing } from "@/lib/traffic";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const ip = extractClientIpFromHeaders(request.headers);

  // Prevent log-flooding / storage DoS from abusive clients
  if (!checkTelemetryRateLimit(ip)) {
    return new NextResponse(null, { status: 429 });
  }

  let body: unknown = null;
  try {
    body = await request.json();
  } catch {
    return new NextResponse(null, { status: 400 });
  }

  const record =
    body && typeof body === "object"
      ? (body as Record<string, unknown>)
      : {};

  try {
    await recordTrafficPing({
      headers: request.headers,
      path: record.path,
      referer: record.referer,
    });
  } catch {
    // Telemetry must never break client navigation
  }

  return new NextResponse(null, {
    status: 204,
    headers: {
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
