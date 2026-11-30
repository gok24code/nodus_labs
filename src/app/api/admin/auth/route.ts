import {
  adminJsonResponse,
  checkLoginRateLimit,
  clearAdminSessionCookie,
  clearLoginFailures,
  createAdminSessionToken,
  isAdminAuthenticated,
  isAdminConfigured,
  recordAdminSecurityEvent,
  recordFailedLoginAttempt,
  revokeCurrentAdminSession,
  setAdminSessionCookie,
  sleepRandomAuthJitter,
  verifyAdminPassword,
  verifySameOriginCsrf,
} from "@/lib/admin-security";
import { extractClientIpFromHeaders } from "@/lib/traffic";

export const runtime = "nodejs";

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  return adminJsonResponse({
    authenticated,
    configured: isAdminConfigured(),
  });
}

export async function POST(request: Request) {
  const ip = extractClientIpFromHeaders(request.headers);

  const csrf = verifySameOriginCsrf(request);
  if (!csrf.ok) {
    recordAdminSecurityEvent({
      ip,
      action: "Admin login CSRF rejected",
      outcome: "blocked",
    });
    return adminJsonResponse({ error: "Forbidden." }, 403);
  }

  if (!isAdminConfigured()) {
    return adminJsonResponse(
      {
        error:
          "Admin credentials are not configured on the server. Set ADMIN_PASSWORD in environment variables.",
      },
      503
    );
  }

  const rate = checkLoginRateLimit(ip);
  if (!rate.allowed) {
    recordAdminSecurityEvent({
      ip,
      action: "Admin login brute-force lockout",
      outcome: "blocked",
    });
    return adminJsonResponse(
      {
        authenticated: false,
        error: `Too many failed attempts. Try again in ${rate.retryAfterSec}s.`,
        retryAfterSec: rate.retryAfterSec,
      },
      429,
      { "Retry-After": String(rate.retryAfterSec) }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return adminJsonResponse({ error: "Invalid request payload." }, 400);
  }

  const password =
    body &&
    typeof body === "object" &&
    typeof (body as Record<string, unknown>).password === "string"
      ? ((body as Record<string, unknown>).password as string)
      : "";

  if (!verifyAdminPassword(password)) {
    recordFailedLoginAttempt(ip);
    recordAdminSecurityEvent({
      ip,
      action: "Admin login failed",
      outcome: "denied",
    });
    await sleepRandomAuthJitter();
    return adminJsonResponse(
      { authenticated: false, error: "Invalid credentials." },
      401
    );
  }

  const session = createAdminSessionToken();
  if (!session) {
    return adminJsonResponse(
      { error: "Unable to initialize admin session." },
      503
    );
  }

  clearLoginFailures(ip);
  recordAdminSecurityEvent({
    ip,
    action: "Admin login succeeded",
    outcome: "ok",
  });

  const response = adminJsonResponse({
    authenticated: true,
    expiresAt: session.expiresAt,
  });
  setAdminSessionCookie(response, session.token);
  return response;
}

export async function DELETE(request: Request) {
  const ip = extractClientIpFromHeaders(request.headers);
  const csrf = verifySameOriginCsrf(request);
  if (!csrf.ok) {
    return adminJsonResponse({ error: "Forbidden." }, 403);
  }

  await revokeCurrentAdminSession();
  recordAdminSecurityEvent({
    ip,
    action: "Admin session revoked (logout)",
    outcome: "ok",
  });

  const response = adminJsonResponse({ authenticated: false });
  clearAdminSessionCookie(response);
  return response;
}
