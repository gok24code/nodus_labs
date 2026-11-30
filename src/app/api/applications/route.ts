import crypto from "crypto";
import { NextResponse } from "next/server";
import { COLLABORATION_TYPES, OPEN_ROLES } from "@/lib/careers";
import { isEmailConfigured, sendResendEmail } from "@/lib/email";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({
    service: "Nodus Labs Careers & Collaborations API",
    product: "BSL-01",
    emailConfigured: isEmailConfigured(),
    roles: OPEN_ROLES.map((r) => r.title),
    collaborationTypes: COLLABORATION_TYPES,
  });
}

interface ApplicationPayload {
  name: string;
  role: string;
  collaborationType: string;
  email: string;
  phone?: string;
  profileUrl?: string;
  note: string;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildWhatsAppUrl(phone: string, name: string, role: string, appId: string): string | null {
  let digits = phone.replace(/\D/g, "");
  if (digits.startsWith("00")) {
    digits = digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith("05")) {
    digits = `90${digits.slice(1)}`;
  } else if (digits.length === 10 && digits.startsWith("5")) {
    digits = `90${digits}`;
  }
  if (digits.length < 7) return null;

  const text = encodeURIComponent(
    `Hi ${name}, reaching out from Nodus Labs regarding your ${role} application (${appId}).`
  );
  return `https://wa.me/${digits}?text=${text}`;
}

export async function POST(request: Request) {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  if (!raw || typeof raw !== "object") {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const body = raw as Record<string, unknown>;
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const role = typeof body.role === "string" ? body.role.trim() : "";
  const collaborationType =
    typeof body.collaborationType === "string"
      ? body.collaborationType.trim()
      : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const phone = typeof body.phone === "string" ? body.phone.trim() : "";
  const profileUrl =
    typeof body.profileUrl === "string" ? body.profileUrl.trim() : "";
  const note = typeof body.note === "string" ? body.note.trim() : "";

  const errors: Record<string, string> = {};

  if (name.length < 2) {
    errors.name = "Please enter your name (at least 2 characters).";
  }

  const validRoles = OPEN_ROLES.map((r) => r.title);
  if (!validRoles.includes(role)) {
    errors.role = "Please select a role or collaboration track.";
  }

  if (!COLLABORATION_TYPES.includes(collaborationType as (typeof COLLABORATION_TYPES)[number])) {
    errors.collaborationType = "Please choose a collaboration type.";
  }

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Please enter a valid email address.";
  }

  if (phone) {
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 7 || digits.length > 16) {
      errors.phone =
        "Please enter a valid phone or WhatsApp number (include country code).";
    }
  }

  if (profileUrl) {
    try {
      const parsed = new URL(
        profileUrl.startsWith("http://") || profileUrl.startsWith("https://")
          ? profileUrl
          : `https://${profileUrl}`
      );
      if (!parsed.hostname.includes(".")) {
        errors.profileUrl = "Please enter a valid GitHub, LinkedIn, or website URL.";
      }
    } catch {
      errors.profileUrl = "Please enter a valid GitHub, LinkedIn, or website URL.";
    }
  }

  if (note.length < 20) {
    errors.note =
      "Tell us briefly about something you have built or want to work on (min 20 chars).";
  }

  if (Object.keys(errors).length > 0) {
    return NextResponse.json(
      { error: "Validation failed.", errors },
      { status: 422 }
    );
  }

  const normalizedProfileUrl = profileUrl
    ? profileUrl.startsWith("http://") || profileUrl.startsWith("https://")
      ? profileUrl
      : `https://${profileUrl}`
    : undefined;

  const payload: ApplicationPayload = {
    name,
    role,
    collaborationType,
    email,
    phone: phone || undefined,
    profileUrl: normalizedProfileUrl,
    note,
  };

  const appId = `BSL-APP-${crypto.randomInt(1000, 9999)}`;
  const timestamp = new Date().toISOString();
  const whatsappUrl = payload.phone
    ? buildWhatsAppUrl(payload.phone, payload.name, payload.role, appId)
    : null;

  const subject = `[Nodus Labs · Join · ${appId}] ${payload.role} — ${payload.name}${
    payload.phone ? " · Fast Response" : ""
  }`;

  const textLines = [
    `New Nodus Labs Builder / Collaborator Application (${appId})`,
    `------------------------------------------------------------`,
    `Role:          ${payload.role}`,
    `Engagement:    ${payload.collaborationType}`,
    `Name:          ${payload.name}`,
    `Email:         ${payload.email}`,
    `Phone/WA:      ${payload.phone ?? "Not provided"}`,
    ...(whatsappUrl ? [`WhatsApp:      ${whatsappUrl}`] : []),
    `Profile/Link:  ${payload.profileUrl ?? "Not provided"}`,
    `Timestamp:     ${timestamp}`,
    ``,
    `What they have built / note:`,
    payload.note,
  ];

  const html = `
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:600px;margin:0 auto;padding:24px;color:#1d1d1f;background:#ffffff;border:1px solid #e5e5ea;border-radius:12px;">
      <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #e5e5ea;padding-bottom:14px;margin-bottom:18px;">
        <span style="font-weight:700;letter-spacing:0.08em;font-size:13px;">NODUS LABS · JOIN</span>
        <span style="font-family:monospace;font-size:12px;color:#6e6e73;">${escapeHtml(appId)}</span>
      </div>

      <h2 style="margin:0 0 6px;font-size:20px;font-weight:600;color:#1d1d1f;">
        ${escapeHtml(payload.role)}
      </h2>
      <p style="margin:0 0 18px;font-size:13px;color:#6e6e73;">
        ${escapeHtml(payload.name)} · ${escapeHtml(payload.collaborationType)}
      </p>

      ${
        whatsappUrl
          ? `<div style="margin:0 0 20px;">
              <a href="${escapeHtml(whatsappUrl)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;background:#16794b;color:#ffffff;text-decoration:none;font-weight:600;font-size:14px;padding:11px 18px;border-radius:999px;">
                WhatsApp'tan Hızlı Dönüş Yap (${escapeHtml(payload.phone ?? "")}) →
              </a>
            </div>`
          : ""
      }

      <table style="width:100%;border-collapse:collapse;font-size:14px;margin-bottom:18px;">
        <tr>
          <td style="padding:8px 0;border-bottom:1px solid #f0f0f3;color:#6e6e73;width:130px;">Name</td>
          <td style="padding:8px 0;border-bottom:1px solid #f0f0f3;font-weight:500;">${escapeHtml(payload.name)}</td>
        </tr>
        <tr>
          <td style="padding:8px 0;border-bottom:1px solid #f0f0f3;color:#6e6e73;">Engagement</td>
          <td style="padding:8px 0;border-bottom:1px solid #f0f0f3;">${escapeHtml(payload.collaborationType)}</td>
        </tr>
        <tr>
          <td style="padding:8px 0;border-bottom:1px solid #f0f0f3;color:#6e6e73;">Phone / WhatsApp</td>
          <td style="padding:8px 0;border-bottom:1px solid #f0f0f3;font-family:monospace;font-weight:600;color:${payload.phone ? "#16794b" : "#6e6e73"};">${escapeHtml(payload.phone ?? "Not provided")}</td>
        </tr>
        <tr>
          <td style="padding:8px 0;border-bottom:1px solid #f0f0f3;color:#6e6e73;">Email</td>
          <td style="padding:8px 0;border-bottom:1px solid #f0f0f3;">
            <a href="mailto:${escapeHtml(payload.email)}" style="color:#0071e3;text-decoration:none;">${escapeHtml(payload.email)}</a>
          </td>
        </tr>
        <tr>
          <td style="padding:8px 0;border-bottom:1px solid #f0f0f3;color:#6e6e73;">GitHub / Profile</td>
          <td style="padding:8px 0;border-bottom:1px solid #f0f0f3;">${
            payload.profileUrl
              ? `<a href="${escapeHtml(payload.profileUrl)}" target="_blank" rel="noopener noreferrer" style="color:#0071e3;text-decoration:none;">${escapeHtml(payload.profileUrl)}</a>`
              : "Not provided"
          }</td>
        </tr>
      </table>

      <div style="background:#f5f5f7;border-radius:10px;padding:14px 16px;">
        <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#6e6e73;margin-bottom:6px;">What they have built</div>
        <div style="font-size:14px;line-height:1.6;white-space:pre-wrap;color:#1d1d1f;">${escapeHtml(payload.note)}</div>
      </div>
    </div>
  `;

  const emailResult = await sendResendEmail({
    subject,
    text: textLines.join("\n"),
    html,
    replyTo: payload.email,
  });

  if (!emailResult.delivered) {
    const status = emailResult.configured ? 502 : 503;

    console.error("[API /api/applications] Delivery failed:", {
      applicationId: appId,
      configured: emailResult.configured,
      status: emailResult.status,
      error: emailResult.error,
    });

    return NextResponse.json(
      {
        error:
          status === 503
            ? "Application email delivery is not configured on the server yet. Please try again later."
            : "We could not deliver your application right now. Please try again in a moment.",
        applicationId: appId,
        delivery: {
          emailConfigured: emailResult.configured,
          emailDelivered: false,
        },
      },
      { status }
    );
  }

  return NextResponse.json(
    {
      applicationId: appId,
      timestamp,
      ...payload,
      delivery: {
        emailConfigured: emailResult.configured,
        emailDelivered: true,
      },
    },
    { status: 201 }
  );
}
