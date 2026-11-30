import { NextResponse } from "next/server";
import {
  VALID_INQUIRY_TRACKS,
  dispatchInquiryWebhook,
  isEmailConfigured,
  isWebhookConfigured,
  validateInquiryInput,
} from "@/lib/webhooks";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({
    service: "Nodus Labs Partner & Investor Inquiry API",
    product: "BSL-01",
    emailConfigured: isEmailConfigured(),
    webhookConfigured: isWebhookConfigured(),
    signedDeliverySupported: Boolean(process.env.WEBHOOK_SECRET),
    tracks: VALID_INQUIRY_TRACKS,
  });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const validation = validateInquiryInput(body);
  if (!validation.valid || !validation.data) {
    return NextResponse.json(
      { error: "Validation failed.", errors: validation.errors },
      { status: 422 }
    );
  }

  const receipt = await dispatchInquiryWebhook(validation.data);

  if (
    receipt.delivery.mode === "delivery_failed" ||
    receipt.delivery.mode === "logged_local"
  ) {
    const status =
      receipt.delivery.emailConfigured || receipt.delivery.webhookConfigured
        ? 502
        : 503;

    console.error("[API /api/inquiries] Delivery failed:", {
      dispatchId: receipt.dispatchId,
      delivery: receipt.delivery,
    });

    return NextResponse.json(
      {
        error:
          status === 503
            ? "Inquiry email delivery is not configured on the server yet. Please try again later."
            : "We could not deliver your inquiry right now. Please try again in a moment.",
        dispatchId: receipt.dispatchId,
        delivery: receipt.delivery,
      },
      { status }
    );
  }

  return NextResponse.json(receipt, { status: 201 });
}
