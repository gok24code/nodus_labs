export const DEFAULT_INQUIRY_TO_EMAIL = "noxonninen@gmail.com";
export const DEFAULT_RESEND_FROM_EMAIL = "Nodus Labs <onboarding@resend.dev>";

export interface EmailSendParams {
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
  to?: string[];
}

export interface EmailSendResult {
  delivered: boolean;
  configured: boolean;
  id?: string;
  status?: number;
  error?: string;
  fallbackTo?: string;
}

export function isEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim());
}

export function getConfiguredRecipients(): string[] {
  const raw = process.env.INQUIRY_TO_EMAIL?.trim() || DEFAULT_INQUIRY_TO_EMAIL;
  const parsed = raw
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  return parsed.length > 0 ? parsed : [DEFAULT_INQUIRY_TO_EMAIL];
}

export function getConfiguredFromEmail(): string {
  return process.env.RESEND_FROM_EMAIL?.trim() || DEFAULT_RESEND_FROM_EMAIL;
}

function extractResendAccountEmail(errorText: string): string | null {
  const match = errorText.match(
    /your own email address\s*\(([^\s()]+@[^\s()]+)\)/i
  );
  return match?.[1]?.trim() || null;
}

async function postToResend(params: {
  apiKey: string;
  from: string;
  to: string[];
  replyTo?: string;
  subject: string;
  text: string;
  html: string;
}): Promise<{ ok: boolean; status: number; bodyText: string; id?: string }> {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${params.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: params.from,
      to: params.to,
      ...(params.replyTo ? { reply_to: params.replyTo } : {}),
      subject: params.subject,
      text: params.text,
      html: params.html,
    }),
    signal: AbortSignal.timeout(8000),
  });

  const bodyText = await response.text();
  let id: string | undefined;
  if (response.ok) {
    try {
      const parsed = JSON.parse(bodyText) as { id?: string };
      id = parsed.id;
    } catch {
      // Ignore non-JSON success body
    }
  }

  return { ok: response.ok, status: response.status, bodyText, id };
}

export async function sendResendEmail(
  params: EmailSendParams
): Promise<EmailSendResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    console.error("[Resend] RESEND_API_KEY is not configured.");
    return {
      delivered: false,
      configured: false,
      error: "RESEND_API_KEY is not configured.",
    };
  }

  const from = getConfiguredFromEmail();
  const recipients = params.to && params.to.length > 0 ? params.to : getConfiguredRecipients();

  try {
    const attempt = await postToResend({
      apiKey,
      from,
      to: recipients,
      replyTo: params.replyTo,
      subject: params.subject,
      text: params.text,
      html: params.html,
    });

    if (attempt.ok) {
      return {
        delivered: true,
        configured: true,
        id: attempt.id,
        status: attempt.status,
      };
    }

    // If using Resend's testing sender (onboarding@resend.dev) and INQUIRY_TO_EMAIL
    // doesn't match the Resend account email, retry directly to the account owner email
    // reported by Resend so submissions are never silently lost.
    if (
      attempt.status === 403 &&
      from.toLowerCase().includes("onboarding@resend.dev")
    ) {
      const accountEmail = extractResendAccountEmail(attempt.bodyText);
      if (
        accountEmail &&
        !recipients.some((r) => r.toLowerCase() === accountEmail.toLowerCase())
      ) {
        console.warn(
          `[Resend] Recipient(s) [${recipients.join(", ")}] rejected under onboarding@resend.dev. Retrying with Resend account owner email (${accountEmail}). Verify a custom domain at resend.com/domains to send to other recipients.`
        );
        const fallbackAttempt = await postToResend({
          apiKey,
          from,
          to: [accountEmail],
          replyTo: params.replyTo,
          subject: params.subject,
          text: params.text,
          html: params.html,
        });

        if (fallbackAttempt.ok) {
          return {
            delivered: true,
            configured: true,
            id: fallbackAttempt.id,
            status: fallbackAttempt.status,
            fallbackTo: accountEmail,
          };
        }

        console.error("[Resend] Fallback delivery also failed:", {
          status: fallbackAttempt.status,
          body: fallbackAttempt.bodyText,
        });
        return {
          delivered: false,
          configured: true,
          status: fallbackAttempt.status,
          error: fallbackAttempt.bodyText,
        };
      }
    }

    console.error("[Resend] Email delivery failed:", {
      status: attempt.status,
      from,
      to: recipients,
      body: attempt.bodyText,
    });

    return {
      delivered: false,
      configured: true,
      status: attempt.status,
      error: attempt.bodyText,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[Resend] Email request threw an error:", message);
    return {
      delivered: false,
      configured: true,
      error: message,
    };
  }
}
