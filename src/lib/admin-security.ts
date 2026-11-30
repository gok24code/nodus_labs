import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { extractClientIpFromHeaders } from "./traffic";

export const ADMIN_COOKIE_NAME =
  process.env.NODE_ENV === "production"
    ? "__Host-nodus_admin_session"
    : "nodus_admin_session";

const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours
const LOGIN_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const LOGIN_MAX_FAILURES = 5;

interface RateBucket {
  timestamps: number[];
  blockedUntil: number;
}

const LOGIN_RATE_MAP = new Map<string, RateBucket>();
const MUTATION_RATE_MAP = new Map<string, number[]>();
const TELEMETRY_RATE_MAP = new Map<string, number[]>();
const REVOKED_JTIS = new Map<string, number>();

export interface AdminSecurityEvent {
  timestamp: string;
  ip: string;
  action: string;
  outcome: "ok" | "blocked" | "denied";
}

const SECURITY_AUDIT_LOG: AdminSecurityEvent[] = [];

export function recordAdminSecurityEvent(event: Omit<AdminSecurityEvent, "timestamp">) {
  SECURITY_AUDIT_LOG.unshift({
    ...event,
    timestamp: new Date().toISOString(),
  });
  if (SECURITY_AUDIT_LOG.length > 50) {
    SECURITY_AUDIT_LOG.length = 50;
  }
}

export function getRecentAdminSecurityEvents(): AdminSecurityEvent[] {
  return SECURITY_AUDIT_LOG.slice(0, 20);
}

function sha256(value: string): Buffer {
  return crypto.createHash("sha256").update(value, "utf8").digest();
}

export function isAdminConfigured(): boolean {
  const pw = process.env.ADMIN_PASSWORD?.trim() || "";
  if (process.env.NODE_ENV === "production") {
    return pw.length >= 10;
  }
  return pw.length >= 4;
}

function getSigningKey(): string | null {
  const dedicated = process.env.ADMIN_SESSION_SECRET?.trim() || "";
  if (dedicated.length >= 16) return dedicated;
  const pw = process.env.ADMIN_PASSWORD?.trim() || "";
  if (!pw) return null;
  if (process.env.NODE_ENV === "production") {
    // Still derive deterministic strong HMAC key if user only set ADMIN_PASSWORD
    return crypto.createHash("sha256").update(`nodus-admin-hmac:${pw}`).digest("hex");
  }
  return `dev-admin-hmac:${pw}`;
}

export function verifyAdminPassword(candidate: string): boolean {
  const configured = process.env.ADMIN_PASSWORD?.trim() || "";
  if (!configured || !isAdminConfigured()) return false;
  const trimmed = candidate.trim();
  if (!trimmed || trimmed.length > 256) return false;
  return crypto.timingSafeEqual(sha256(trimmed), sha256(configured));
}

export function createAdminSessionToken(): {
  token: string;
  expiresAt: string;
} | null {
  const key = getSigningKey();
  if (!key) return null;

  const nowSec = Math.floor(Date.now() / 1000);
  const expSec = nowSec + SESSION_TTL_SECONDS;
  const jti = crypto.randomBytes(16).toString("hex");
  const payload = `v1.${nowSec}.${expSec}.${jti}`;
  const sig = crypto
    .createHmac("sha256", key)
    .update(payload)
    .digest("hex");

  return {
    token: `${payload}.${sig}`,
    expiresAt: new Date(expSec * 1000).toISOString(),
  };
}

function pruneRevokedJtis() {
  const nowSec = Math.floor(Date.now() / 1000);
  for (const [jti, exp] of REVOKED_JTIS.entries()) {
    if (exp <= nowSec) {
      REVOKED_JTIS.delete(jti);
    }
  }
}

export function verifyAdminSessionToken(
  token: string | undefined
): { valid: true; jti: string; expSec: number } | { valid: false } {
  if (!token) return { valid: false };
  const key = getSigningKey();
  if (!key) return { valid: false };

  const parts = token.split(".");
  if (parts.length !== 5 || parts[0] !== "v1") return { valid: false };

  const [version, iatStr, expStr, jti, sig] = parts;
  if (!/^\d+$/.test(iatStr) || !/^\d+$/.test(expStr) || !/^[a-f0-9]{32}$/.test(jti)) {
    return { valid: false };
  }

  const expSec = Number(expStr);
  const nowSec = Math.floor(Date.now() / 1000);
  if (expSec <= nowSec) return { valid: false };

  pruneRevokedJtis();
  if (REVOKED_JTIS.has(jti)) return { valid: false };

  const payload = `${version}.${iatStr}.${expStr}.${jti}`;
  const expectedSig = crypto
    .createHmac("sha256", key)
    .update(payload)
    .digest("hex");

  if (
    sig.length !== expectedSig.length ||
    !crypto.timingSafeEqual(Buffer.from(sig, "utf8"), Buffer.from(expectedSig, "utf8"))
  ) {
    return { valid: false };
  }

  return { valid: true, jti, expSec };
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminSessionToken(token).valid;
}

export async function revokeCurrentAdminSession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  const parsed = verifyAdminSessionToken(token);
  if (parsed.valid) {
    REVOKED_JTIS.set(parsed.jti, parsed.expSec);
  }
}

export function checkLoginRateLimit(ip: string): {
  allowed: boolean;
  retryAfterSec: number;
} {
  const now = Date.now();
  const bucket = LOGIN_RATE_MAP.get(ip);
  if (!bucket) return { allowed: true, retryAfterSec: 0 };

  if (bucket.blockedUntil > now) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((bucket.blockedUntil - now) / 1000)),
    };
  }

  bucket.timestamps = bucket.timestamps.filter((ts) => now - ts < LOGIN_WINDOW_MS);
  if (bucket.timestamps.length >= LOGIN_MAX_FAILURES) {
    bucket.blockedUntil = now + LOGIN_WINDOW_MS;
    return {
      allowed: false,
      retryAfterSec: Math.ceil(LOGIN_WINDOW_MS / 1000),
    };
  }

  return { allowed: true, retryAfterSec: 0 };
}

export function recordFailedLoginAttempt(ip: string) {
  const now = Date.now();
  const existing = LOGIN_RATE_MAP.get(ip) ?? { timestamps: [], blockedUntil: 0 };
  existing.timestamps = existing.timestamps.filter(
    (ts) => now - ts < LOGIN_WINDOW_MS
  );
  existing.timestamps.push(now);
  if (existing.timestamps.length >= LOGIN_MAX_FAILURES) {
    existing.blockedUntil = now + LOGIN_WINDOW_MS;
  }
  LOGIN_RATE_MAP.set(ip, existing);
}

export function clearLoginFailures(ip: string) {
  LOGIN_RATE_MAP.delete(ip);
}

export function checkSlidingWindowRateLimit(
  store: Map<string, number[]>,
  key: string,
  maxRequests: number,
  windowMs: number
): boolean {
  const now = Date.now();
  const hits = (store.get(key) ?? []).filter((ts) => now - ts < windowMs);
  if (hits.length >= maxRequests) {
    store.set(key, hits);
    return false;
  }
  hits.push(now);
  store.set(key, hits);
  return true;
}

export function checkAdminMutationRateLimit(ip: string): boolean {
  return checkSlidingWindowRateLimit(MUTATION_RATE_MAP, ip, 60, 60 * 1000);
}

export function checkTelemetryRateLimit(ip: string): boolean {
  return checkSlidingWindowRateLimit(TELEMETRY_RATE_MAP, ip, 45, 60 * 1000);
}

export function verifySameOriginCsrf(request: Request): {
  ok: boolean;
  reason?: string;
} {
  // Mandatory custom intent header prevents simple cross-site form/fetch CSRF
  const intent = request.headers.get("x-nodus-admin-intent");
  if (intent !== "1") {
    return { ok: false, reason: "Missing CSRF protection header." };
  }

  const host = (
    request.headers.get("x-forwarded-host") ||
    request.headers.get("host") ||
    ""
  )
    .trim()
    .toLowerCase();

  const origin = request.headers.get("origin");
  if (origin) {
    try {
      const originHost = new URL(origin).host.toLowerCase();
      if (host && originHost !== host) {
        return { ok: false, reason: "Cross-origin request rejected." };
      }
    } catch {
      return { ok: false, reason: "Malformed Origin header." };
    }
  } else {
    const referer = request.headers.get("referer");
    if (referer) {
      try {
        const refHost = new URL(referer).host.toLowerCase();
        if (host && refHost !== host) {
          return { ok: false, reason: "Cross-origin Referer rejected." };
        }
      } catch {
        return { ok: false, reason: "Malformed Referer header." };
      }
    }
  }

  return { ok: true };
}

export async function requireAdminApiAccess(
  request: Request,
  options: { requireCsrf?: boolean } = {}
): Promise<
  | { ok: true; ip: string }
  | { ok: false; response: NextResponse }
> {
  const ip = extractClientIpFromHeaders(request.headers);

  if (options.requireCsrf) {
    const csrf = verifySameOriginCsrf(request);
    if (!csrf.ok) {
      recordAdminSecurityEvent({
        ip,
        action: `CSRF blocked (${request.method})`,
        outcome: "blocked",
      });
      return {
        ok: false,
        response: adminJsonResponse({ error: csrf.reason || "Forbidden" }, 403),
      };
    }

    if (!checkAdminMutationRateLimit(ip)) {
      recordAdminSecurityEvent({
        ip,
        action: "Admin mutation rate limit",
        outcome: "blocked",
      });
      return {
        ok: false,
        response: adminJsonResponse(
          { error: "Rate limit exceeded. Slow down." },
          429
        ),
      };
    }
  }

  const authed = await isAdminAuthenticated();
  if (!authed) {
    return {
      ok: false,
      response: adminJsonResponse({ error: "Unauthorized." }, 401),
    };
  }

  return { ok: true, ip };
}

export function adminJsonResponse(
  body: unknown,
  status = 200,
  extraHeaders?: Record<string, string>
): NextResponse {
  const response = NextResponse.json(body, { status });
  response.headers.set(
    "Cache-Control",
    "no-store, no-cache, must-revalidate, private"
  );
  response.headers.set("Pragma", "no-cache");
  response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive, nosnippet");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "no-referrer");
  if (extraHeaders) {
    for (const [k, v] of Object.entries(extraHeaders)) {
      response.headers.set(k, v);
    }
  }
  return response;
}

export function setAdminSessionCookie(response: NextResponse, token: string) {
  response.cookies.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export function clearAdminSessionCookie(response: NextResponse) {
  response.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

/**
 * Validates uploaded image buffers strictly via binary magic bytes.
 * Intentionally blocks SVG/HTML/JS to prevent Stored XSS.
 */
export function detectSafeRasterImage(
  buffer: Buffer
): { ext: "png" | "jpg" | "webp"; contentType: string } | null {
  if (buffer.length < 12) return null;

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { ext: "png", contentType: "image/png" };
  }

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: "jpg", contentType: "image/jpeg" };
  }

  // WebP: "RIFF" .... "WEBP"
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return { ext: "webp", contentType: "image/webp" };
  }

  return null;
}

export async function sleepRandomAuthJitter(): Promise<void> {
  const delayMs = 240 + crypto.randomInt(0, 220);
  await new Promise((resolve) => setTimeout(resolve, delayMs));
}
