import {
  adminJsonResponse,
  getRecentAdminSecurityEvents,
  recordAdminSecurityEvent,
  requireAdminApiAccess,
} from "@/lib/admin-security";
import {
  createContributor,
  listContributors,
  validateContributorInput,
} from "@/lib/contributors-store";
import { getR2StorageStatus } from "@/lib/r2-storage";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const guard = await requireAdminApiAccess(request);
  if (!guard.ok) return guard.response;

  try {
    const contributors = await listContributors();
    return adminJsonResponse({
      contributors,
      storage: getR2StorageStatus(),
      securityEvents: getRecentAdminSecurityEvents(),
    });
  } catch {
    return adminJsonResponse(
      { error: "Failed to read contributors from storage." },
      500
    );
  }
}

export async function POST(request: Request) {
  const guard = await requireAdminApiAccess(request, { requireCsrf: true });
  if (!guard.ok) return guard.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return adminJsonResponse({ error: "Invalid JSON payload." }, 400);
  }

  const parsed = validateContributorInput(body);
  if (!parsed.ok) {
    return adminJsonResponse({ error: parsed.error }, 400);
  }

  try {
    const created = await createContributor(parsed.data);
    recordAdminSecurityEvent({
      ip: guard.ip,
      action: `Created ${created.group} entry (${created.name})`,
      outcome: "ok",
    });
    return adminJsonResponse({ contributor: created }, 201);
  } catch {
    return adminJsonResponse(
      { error: "Failed to persist contributor to storage." },
      500
    );
  }
}
