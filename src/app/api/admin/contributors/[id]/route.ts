import {
  adminJsonResponse,
  recordAdminSecurityEvent,
  requireAdminApiAccess,
} from "@/lib/admin-security";
import {
  deleteContributor,
  updateContributor,
  validateContributorInput,
} from "@/lib/contributors-store";

export const runtime = "nodejs";

const VALID_ID_REGEX = /^[a-z]{2}-[a-f0-9-]{6,36}$/;

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdminApiAccess(request, { requireCsrf: true });
  if (!guard.ok) return guard.response;

  const { id } = await context.params;
  if (!VALID_ID_REGEX.test(id)) {
    return adminJsonResponse({ error: "Invalid contributor ID." }, 400);
  }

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
    const updated = await updateContributor(id, parsed.data);
    if (!updated) {
      return adminJsonResponse({ error: "Contributor not found." }, 404);
    }
    recordAdminSecurityEvent({
      ip: guard.ip,
      action: `Updated ${updated.group} entry (${updated.name})`,
      outcome: "ok",
    });
    return adminJsonResponse({ contributor: updated });
  } catch {
    return adminJsonResponse(
      { error: "Failed to update contributor in storage." },
      500
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdminApiAccess(request, { requireCsrf: true });
  if (!guard.ok) return guard.response;

  const { id } = await context.params;
  if (!VALID_ID_REGEX.test(id)) {
    return adminJsonResponse({ error: "Invalid contributor ID." }, 400);
  }

  try {
    const deleted = await deleteContributor(id);
    if (!deleted) {
      return adminJsonResponse({ error: "Contributor not found." }, 404);
    }
    recordAdminSecurityEvent({
      ip: guard.ip,
      action: `Deleted contributor (${id})`,
      outcome: "ok",
    });
    return adminJsonResponse({ deleted: true, id });
  } catch {
    return adminJsonResponse(
      { error: "Failed to delete contributor from storage." },
      500
    );
  }
}
