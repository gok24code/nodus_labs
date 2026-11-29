import crypto from "crypto";

export type InquiryTrack =
  | "BSL-01 Early Access"
  | "Investment & Strategic"
  | "Custom Hardware & PCB";

export const VALID_INQUIRY_TRACKS: InquiryTrack[] = [
  "BSL-01 Early Access",
  "Investment & Strategic",
  "Custom Hardware & PCB",
];

export interface InquiryInput {
  name: string;
  organization: string;
  email?: string;
  track: InquiryTrack;
  message: string;
  source?: "web_form" | "webmcp" | "mcp_api";
}

export interface InquiryReceipt {
  dispatchId: string;
  timestamp: string;
  name: string;
  organization: string;
  email?: string;
  track: InquiryTrack;
  message: string;
  source: "web_form" | "webmcp" | "mcp_api";
  delivery: {
    mode: "webhook_delivered" | "webhook_failed" | "logged_local";
    webhookConfigured: boolean;
    signed: boolean;
    provider?: "slack" | "discord" | "generic";
  };
}

export function validateInquiryInput(raw: unknown): {
  valid: boolean;
  data?: InquiryInput;
  errors?: Record<string, string>;
} {
  if (!raw || typeof raw !== "object") {
    return { valid: false, errors: { form: "Request body must be a JSON object." } };
  }

  const body = raw as Record<string, unknown>;
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const organization =
    typeof body.organization === "string" ? body.organization.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";
  const trackRaw = typeof body.track === "string" ? body.track.trim() : "";
  const sourceRaw = typeof body.source === "string" ? body.source.trim() : "web_form";

  const errors: Record<string, string> = {};

  if (name.length < 2) {
    errors.name = "Please enter your name (at least 2 characters).";
  }
  if (organization.length < 2) {
    errors.organization = "Please enter your company, lab, or fund name.";
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Please enter a valid work email address.";
  }
  if (message.length < 12) {
    errors.message =
      "Please share a short summary of your goals or technical requirements (min 12 chars).";
  }

  const matchedTrack = VALID_INQUIRY_TRACKS.find(
    (t) => t.toLowerCase() === trackRaw.toLowerCase()
  );
  if (!matchedTrack) {
    errors.track = `Track must be one of: ${VALID_INQUIRY_TRACKS.join(", ")}.`;
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  const source: InquiryInput["source"] =
    sourceRaw === "webmcp" || sourceRaw === "mcp_api" ? sourceRaw : "web_form";

  return {
    valid: true,
    data: {
      name,
      organization,
      email: email || undefined,
      track: matchedTrack!,
      message,
      source,
    },
  };
}

function detectWebhookProvider(url: string): "slack" | "discord" | "generic" {
  if (url.includes("hooks.slack.com")) return "slack";
  if (url.includes("discord.com/api/webhooks") || url.includes("discordapp.com/api/webhooks")) {
    return "discord";
  }
  return "generic";
}

export function signWebhookPayload(rawBody: string, secret: string): string {
  const digest = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  return `sha256=${digest}`;
}

export function verifyWebhookSignature(
  rawBody: string,
  signatureHeader: string | null,
  secret: string
): boolean {
  if (!signatureHeader) return false;
  const expected = signWebhookPayload(rawBody, secret);
  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(signatureHeader, "utf8");
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

export function isWebhookConfigured(): boolean {
  return Boolean(
    process.env.PARTNER_WEBHOOK_URL ||
      process.env.SLACK_WEBHOOK_URL ||
      process.env.DISCORD_WEBHOOK_URL
  );
}

export async function dispatchInquiryWebhook(
  input: InquiryInput
): Promise<InquiryReceipt> {
  const codeSuffix = crypto.randomInt(1000, 9999);
  const dispatchId = `BSL-TX-${codeSuffix}`;
  const timestamp = new Date().toISOString();
  const source = input.source ?? "web_form";

  const webhookUrl =
    process.env.PARTNER_WEBHOOK_URL ||
    process.env.SLACK_WEBHOOK_URL ||
    process.env.DISCORD_WEBHOOK_URL;
  const webhookSecret = process.env.WEBHOOK_SECRET;

  const baseEvent = {
    event: "nodus.partner_inquiry.created",
    version: "1.0",
    product: "BSL-01",
    dispatchId,
    timestamp,
    source,
    data: {
      name: input.name,
      organization: input.organization,
      email: input.email ?? null,
      track: input.track,
      message: input.message,
    },
  };

  if (!webhookUrl) {
    return {
      dispatchId,
      timestamp,
      name: input.name,
      organization: input.organization,
      email: input.email,
      track: input.track,
      message: input.message,
      source,
      delivery: {
        mode: "logged_local",
        webhookConfigured: false,
        signed: false,
      },
    };
  }

  const provider = detectWebhookProvider(webhookUrl);
  let outboundPayload: unknown = baseEvent;

  if (provider === "slack") {
    outboundPayload = {
      text: `New Nodus Labs Inquiry (${dispatchId}) — ${input.track}`,
      blocks: [
        {
          type: "header",
          text: {
            type: "plain_text",
            text: `Nodus Labs Inquiry · ${dispatchId}`,
          },
        },
        {
          type: "section",
          fields: [
            { type: "mrkdwn", text: `*Contact:*\n${input.name}` },
            { type: "mrkdwn", text: `*Organization:*\n${input.organization}` },
            { type: "mrkdwn", text: `*Track:*\n${input.track}` },
            { type: "mrkdwn", text: `*Source:*\n${source}` },
          ],
        },
        ...(input.email
          ? [
              {
                type: "section",
                text: { type: "mrkdwn", text: `*Email:* ${input.email}` },
              },
            ]
          : []),
        {
          type: "section",
          text: { type: "mrkdwn", text: `*Message:*\n${input.message}` },
        },
      ],
    };
  } else if (provider === "discord") {
    outboundPayload = {
      content: `**New Nodus Labs Inquiry (${dispatchId})**`,
      embeds: [
        {
          title: `${input.track} — ${input.organization}`,
          color: 14830098,
          fields: [
            { name: "Contact", value: input.name, inline: true },
            { name: "Email", value: input.email ?? "Not provided", inline: true },
            { name: "Source", value: source, inline: true },
            { name: "Brief", value: input.message },
          ],
          timestamp,
        },
      ],
    };
  }

  const serialized = JSON.stringify(outboundPayload);
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "X-Nodus-Event": "nodus.partner_inquiry.created",
    "X-Nodus-Delivery": dispatchId,
  };

  if (webhookSecret && provider === "generic") {
    headers["X-Nodus-Signature"] = signWebhookPayload(serialized, webhookSecret);
  }

  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers,
      body: serialized,
      signal: AbortSignal.timeout(6000),
    });

    return {
      dispatchId,
      timestamp,
      name: input.name,
      organization: input.organization,
      email: input.email,
      track: input.track,
      message: input.message,
      source,
      delivery: {
        mode: response.ok ? "webhook_delivered" : "webhook_failed",
        webhookConfigured: true,
        signed: Boolean(webhookSecret && provider === "generic"),
        provider,
      },
    };
  } catch {
    return {
      dispatchId,
      timestamp,
      name: input.name,
      organization: input.organization,
      email: input.email,
      track: input.track,
      message: input.message,
      source,
      delivery: {
        mode: "webhook_failed",
        webhookConfigured: true,
        signed: Boolean(webhookSecret && provider === "generic"),
        provider,
      },
    };
  }
}
