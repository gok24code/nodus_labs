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

const DEFAULT_INQUIRY_TO_EMAIL = "goktugtoyguc@gmail.com";
const DEFAULT_RESEND_FROM_EMAIL = "Nodus Labs <onboarding@resend.dev>";

export interface InquiryInput {
  name: string;
  organization: string;
  email?: string;
  phone?: string;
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
  phone?: string;
  track: InquiryTrack;
  message: string;
  source: "web_form" | "webmcp" | "mcp_api";
  delivery: {
    mode:
      | "email_delivered"
      | "webhook_delivered"
      | "email_and_webhook_delivered"
      | "delivery_failed"
      | "logged_local";
    emailConfigured: boolean;
    emailDelivered: boolean;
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
  const phone = typeof body.phone === "string" ? body.phone.trim() : "";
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
  if (phone) {
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 7 || digits.length > 16) {
      errors.phone =
        "Please enter a valid phone or WhatsApp number (include country code, e.g. +90 5XX ...).";
    }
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
      phone: phone || undefined,
      track: matchedTrack!,
      message,
      source,
    },
  };
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildWhatsAppUrl(phone: string, name: string, dispatchId: string): string | null {
  let digits = phone.replace(/\D/g, "");
  if (digits.startsWith("00")) {
    digits = digits.slice(2);
  }
  // If Turkish local mobile format 05XXXXXXXXX is provided, normalize to 905XXXXXXXXX
  if (digits.length === 11 && digits.startsWith("05")) {
    digits = `90${digits.slice(1)}`;
  } else if (digits.length === 10 && digits.startsWith("5")) {
    digits = `90${digits}`;
  }
  if (digits.length < 7) return null;

  const prefill = encodeURIComponent(
    `Hi ${name}, reaching out from Nodus Labs regarding your Basaltium (BSL-01) inquiry (${dispatchId}).`
  );
  return `https://wa.me/${digits}?text=${prefill}`;
}

function detectWebhookProvider(url: string): "slack" | "discord" | "generic" {
  if (url.includes("hooks.slack.com")) return "slack";
  if (
    url.includes("discord.com/api/webhooks") ||
    url.includes("discordapp.com/api/webhooks")
  ) {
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

export function isEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim());
}

export function isWebhookConfigured(): boolean {
  return Boolean(
    process.env.PARTNER_WEBHOOK_URL ||
      process.env.SLACK_WEBHOOK_URL ||
      process.env.DISCORD_WEBHOOK_URL
  );
}

async function sendInquiryEmailViaResend(params: {
  dispatchId: string;
  timestamp: string;
  input: InquiryInput;
  source: "web_form" | "webmcp" | "mcp_api";
}): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return false;

  const toEmail =
    process.env.INQUIRY_TO_EMAIL?.trim() || DEFAULT_INQUIRY_TO_EMAIL;
  const fromEmail =
    process.env.RESEND_FROM_EMAIL?.trim() || DEFAULT_RESEND_FROM_EMAIL;

  const { dispatchId, timestamp, input, source } = params;
  const whatsappUrl = input.phone
    ? buildWhatsAppUrl(input.phone, input.name, dispatchId)
    : null;

  const subject = `[Nodus Labs · ${dispatchId}] ${input.track} — ${input.name} (${input.organization})${
    input.phone ? " · Fast Response" : ""
  }`;

  const textLines = [
    `New Nodus Labs Inquiry (${dispatchId})`,
    `----------------------------------------`,
    `Track:        ${input.track}`,
    `Name:         ${input.name}`,
    `Organization: ${input.organization}`,
    `Phone/WA:     ${input.phone ?? "Not provided"}`,
    ...(whatsappUrl ? [`WhatsApp:     ${whatsappUrl}`] : []),
    `Email:        ${input.email ?? "Not provided"}`,
    `Source:       ${source}`,
    `Timestamp:    ${timestamp}`,
    ``,
    `Message:`,
    input.message,
  ];

  const html = `
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:600px;margin:0 auto;padding:24px;color:#1d1d1f;background:#ffffff;border:1px solid #e5e5ea;border-radius:12px;">
      <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #e5e5ea;padding-bottom:14px;margin-bottom:18px;">
        <span style="font-weight:700;letter-spacing:0.08em;font-size:13px;">NODUS LABS</span>
        <span style="font-family:monospace;font-size:12px;color:#6e6e73;">${escapeHtml(dispatchId)}</span>
      </div>

      <h2 style="margin:0 0 6px;font-size:20px;font-weight:600;color:#1d1d1f;">
        ${escapeHtml(input.track)}
      </h2>
      <p style="margin:0 0 18px;font-size:13px;color:#6e6e73;">
        ${escapeHtml(input.name)} · ${escapeHtml(input.organization)}
      </p>

      ${
        whatsappUrl
          ? `<div style="margin:0 0 20px;">
              <a href="${escapeHtml(whatsappUrl)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;background:#16794b;color:#ffffff;text-decoration:none;font-weight:600;font-size:14px;padding:11px 18px;border-radius:999px;">
                WhatsApp'tan Hızlı Dönüş Yap (${escapeHtml(input.phone ?? "")}) →
              </a>
            </div>`
          : ""
      }

      <table style="width:100%;border-collapse:collapse;font-size:14px;margin-bottom:18px;">
        <tr>
          <td style="padding:8px 0;border-bottom:1px solid #f0f0f3;color:#6e6e73;width:130px;">Name</td>
          <td style="padding:8px 0;border-bottom:1px solid #f0f0f3;font-weight:500;">${escapeHtml(input.name)}</td>
        </tr>
        <tr>
          <td style="padding:8px 0;border-bottom:1px solid #f0f0f3;color:#6e6e73;">Organization</td>
          <td style="padding:8px 0;border-bottom:1px solid #f0f0f3;font-weight:500;">${escapeHtml(input.organization)}</td>
        </tr>
        <tr>
          <td style="padding:8px 0;border-bottom:1px solid #f0f0f3;color:#6e6e73;">Phone / WhatsApp</td>
          <td style="padding:8px 0;border-bottom:1px solid #f0f0f3;font-family:monospace;font-weight:600;color:${input.phone ? "#16794b" : "#6e6e73"};">${escapeHtml(input.phone ?? "Not provided")}</td>
        </tr>
        <tr>
          <td style="padding:8px 0;border-bottom:1px solid #f0f0f3;color:#6e6e73;">Work Email</td>
          <td style="padding:8px 0;border-bottom:1px solid #f0f0f3;">${
            input.email
              ? `<a href="mailto:${escapeHtml(input.email)}" style="color:#0071e3;text-decoration:none;">${escapeHtml(input.email)}</a>`
              : "Not provided"
          }</td>
        </tr>
        <tr>
          <td style="padding:8px 0;border-bottom:1px solid #f0f0f3;color:#6e6e73;">Timestamp</td>
          <td style="padding:8px 0;border-bottom:1px solid #f0f0f3;font-family:monospace;font-size:12px;color:#6e6e73;">${escapeHtml(timestamp)}</td>
        </tr>
      </table>

      <div style="background:#f5f5f7;border-radius:10px;padding:14px 16px;">
        <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#6e6e73;margin-bottom:6px;">Message</div>
        <div style="font-size:14px;line-height:1.6;white-space:pre-wrap;color:#1d1d1f;">${escapeHtml(input.message)}</div>
      </div>
    </div>
  `;

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        ...(input.email ? { reply_to: input.email } : {}),
        subject,
        text: textLines.join("\n"),
        html,
      }),
      signal: AbortSignal.timeout(7000),
    });

    return response.ok;
  } catch {
    return false;
  }
}

export async function dispatchInquiryWebhook(
  input: InquiryInput
): Promise<InquiryReceipt> {
  const codeSuffix = crypto.randomInt(1000, 9999);
  const dispatchId = `BSL-TX-${codeSuffix}`;
  const timestamp = new Date().toISOString();
  const source = input.source ?? "web_form";

  const emailConfigured = isEmailConfigured();
  const webhookUrl =
    process.env.PARTNER_WEBHOOK_URL ||
    process.env.SLACK_WEBHOOK_URL ||
    process.env.DISCORD_WEBHOOK_URL;
  const webhookSecret = process.env.WEBHOOK_SECRET;
  const webhookConfigured = Boolean(webhookUrl);

  // 1. Send email via Resend (to goktugtoyguc@gmail.com / INQUIRY_TO_EMAIL)
  const emailPromise = emailConfigured
    ? sendInquiryEmailViaResend({ dispatchId, timestamp, input, source })
    : Promise.resolve(false);

  // 2. Optionally also dispatch to configured Slack/Discord/generic webhook
  let provider: "slack" | "discord" | "generic" | undefined;
  let signed = false;

  const webhookPromise = (async (): Promise<boolean> => {
    if (!webhookUrl) return false;
    provider = detectWebhookProvider(webhookUrl);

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
        phone: input.phone ?? null,
        track: input.track,
        message: input.message,
      },
    };

    let outboundPayload: unknown = baseEvent;

    if (provider === "slack") {
      outboundPayload = {
        text: `New Nodus Labs Inquiry (${dispatchId}) — ${input.track}`,
        blocks: [
          {
            type: "header",
            text: { type: "plain_text", text: `Nodus Labs Inquiry · ${dispatchId}` },
          },
          {
            type: "section",
            fields: [
              { type: "mrkdwn", text: `*Contact:*\n${input.name}` },
              { type: "mrkdwn", text: `*Organization:*\n${input.organization}` },
              { type: "mrkdwn", text: `*Track:*\n${input.track}` },
              { type: "mrkdwn", text: `*Phone/WA:*\n${input.phone ?? "Not provided"}` },
            ],
          },
          ...(input.email
            ? [{ type: "section", text: { type: "mrkdwn", text: `*Email:* ${input.email}` } }]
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
            color: 29155,
            fields: [
              { name: "Contact", value: input.name, inline: true },
              { name: "Phone / WhatsApp", value: input.phone ?? "Not provided", inline: true },
              { name: "Email", value: input.email ?? "Not provided", inline: true },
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
      signed = true;
    }

    try {
      const response = await fetch(webhookUrl, {
        method: "POST",
        headers,
        body: serialized,
        signal: AbortSignal.timeout(6000),
      });
      return response.ok;
    } catch {
      return false;
    }
  })();

  const [emailDelivered, webhookDelivered] = await Promise.all([
    emailPromise,
    webhookPromise,
  ]);

  let mode: InquiryReceipt["delivery"]["mode"] = "logged_local";
  if (emailDelivered && webhookDelivered) {
    mode = "email_and_webhook_delivered";
  } else if (emailDelivered) {
    mode = "email_delivered";
  } else if (webhookDelivered) {
    mode = "webhook_delivered";
  } else if (emailConfigured || webhookConfigured) {
    mode = "delivery_failed";
  }

  return {
    dispatchId,
    timestamp,
    name: input.name,
    organization: input.organization,
    email: input.email,
    phone: input.phone,
    track: input.track,
    message: input.message,
    source,
    delivery: {
      mode,
      emailConfigured,
      emailDelivered,
      webhookConfigured,
      signed,
      provider,
    },
  };
}
