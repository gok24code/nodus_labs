import crypto from "crypto";
import {
  adminJsonResponse,
  detectSafeRasterImage,
  recordAdminSecurityEvent,
  requireAdminApiAccess,
} from "@/lib/admin-security";
import { getPublicLogoUrl, putBinaryObject } from "@/lib/r2-storage";

export const runtime = "nodejs";

const MAX_LOGO_BYTES = 2 * 1024 * 1024; // 2 MB

export async function POST(request: Request) {
  const guard = await requireAdminApiAccess(request, { requireCsrf: true });
  if (!guard.ok) return guard.response;

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return adminJsonResponse({ error: "Expected multipart form data." }, 400);
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return adminJsonResponse({ error: "Missing image file field." }, 400);
  }

  if (file.size === 0) {
    return adminJsonResponse({ error: "Uploaded file is empty." }, 400);
  }

  if (file.size > MAX_LOGO_BYTES) {
    return adminJsonResponse(
      { error: "Logo file exceeds the 2 MB maximum size limit." },
      413
    );
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  // Strict binary magic-byte verification (blocks SVG/HTML/JS Stored XSS)
  const detected = detectSafeRasterImage(buffer);
  if (!detected) {
    recordAdminSecurityEvent({
      ip: guard.ip,
      action: "Rejected unsafe logo upload format",
      outcome: "blocked",
    });
    return adminJsonResponse(
      {
        error:
          "Only verified PNG, JPEG, or WebP raster images are permitted for security.",
      },
      415
    );
  }

  const filename = `${crypto.randomUUID()}.${detected.ext}`;
  const objectKey = `logos/${filename}`;

  try {
    await putBinaryObject(objectKey, buffer, detected.contentType);
    const logoUrl = getPublicLogoUrl(filename);
    recordAdminSecurityEvent({
      ip: guard.ip,
      action: `Uploaded logo (${filename})`,
      outcome: "ok",
    });
    return adminJsonResponse({ logoUrl, filename }, 201);
  } catch {
    return adminJsonResponse(
      { error: "Failed to store logo in R2/storage." },
      500
    );
  }
}
