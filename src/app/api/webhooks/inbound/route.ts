import { NextResponse } from "next/server";
import { verifyWebhookSignature } from "@/lib/webhooks";

export async function GET() {
  return NextResponse.json({
    endpoint: "/api/webhooks/inbound",
    product: "BSL-01",
    verification: process.env.WEBHOOK_SECRET
      ? "HMAC-SHA256 required via X-Nodus-Signature"
      : "Open dev mode (set WEBHOOK_SECRET to enforce HMAC-SHA256)",
    supportedEvents: [
      "partner.nda_signed",
      "partner.eval_kit_requested",
      "crm.lead_synced",
      "ping",
    ],
  });
}

export async function POST(request: Request) {
  const rawBody = await request.text();
  const secret = process.env.WEBHOOK_SECRET;

  if (secret) {
    const signature = request.headers.get("x-nodus-signature");
    const verified = verifyWebhookSignature(rawBody, signature, secret);
    if (!verified) {
      return NextResponse.json(
        { error: "Invalid or missing X-Nodus-Signature header." },
        { status: 401 }
      );
    }
  }

  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(rawBody) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Webhook payload must be valid JSON." },
      { status: 400 }
    );
  }

  const event = typeof parsed.event === "string" ? parsed.event : "unknown";

  return NextResponse.json(
    {
      received: true,
      verified: Boolean(secret),
      event,
      timestamp: new Date().toISOString(),
    },
    { status: 200 }
  );
}
