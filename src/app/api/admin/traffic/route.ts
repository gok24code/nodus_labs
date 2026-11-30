import {
  adminJsonResponse,
  getRecentAdminSecurityEvents,
  recordAdminSecurityEvent,
  requireAdminApiAccess,
} from "@/lib/admin-security";
import { getR2StorageStatus } from "@/lib/r2-storage";
import {
  clearTrafficEvents,
  getTrafficAnalytics,
  type TrafficWindow,
} from "@/lib/traffic";

export const runtime = "nodejs";

const ALLOWED_WINDOWS: readonly TrafficWindow[] = ["5m", "1h", "24h", "all"];

export async function GET(request: Request) {
  const guard = await requireAdminApiAccess(request);
  if (!guard.ok) return guard.response;

  const url = new URL(request.url);
  const rawWindow = url.searchParams.get("window") || "24h";
  const window: TrafficWindow = ALLOWED_WINDOWS.includes(
    rawWindow as TrafficWindow
  )
    ? (rawWindow as TrafficWindow)
    : "24h";

  try {
    const analytics = await getTrafficAnalytics(window);
    return adminJsonResponse({
      analytics,
      storage: getR2StorageStatus(),
      securityEvents: getRecentAdminSecurityEvents(),
    });
  } catch {
    return adminJsonResponse(
      { error: "Failed to load traffic analytics." },
      500
    );
  }
}

export async function DELETE(request: Request) {
  const guard = await requireAdminApiAccess(request, { requireCsrf: true });
  if (!guard.ok) return guard.response;

  try {
    await clearTrafficEvents();
    recordAdminSecurityEvent({
      ip: guard.ip,
      action: "Cleared traffic analytics logs",
      outcome: "ok",
    });
    return adminJsonResponse({ cleared: true });
  } catch {
    return adminJsonResponse(
      { error: "Failed to clear traffic logs." },
      500
    );
  }
}
