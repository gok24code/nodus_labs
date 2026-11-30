import crypto from "crypto";
import type {
  ContributorEntry,
  ContributorInputPayload,
  LogoVariant,
} from "./contributors";
import { findCountryByIsoNumeric } from "./geo-catalog";
import { deleteStoredObject, readJsonObject, writeJsonObject } from "./r2-storage";

const CONTRIBUTORS_OBJECT_KEY = "data/contributors.json";

const ALLOWED_VARIANTS: readonly LogoVariant[] = [
  "hex",
  "circuit",
  "wafer",
  "orbit",
  "prism",
  "grid",
];

const DEFAULT_PARTICIPANT_ACCENT = "#0071e3";
const DEFAULT_TEAM_ACCENT = "#16794b";

function sanitizeSingleLine(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

function sanitizeHexColor(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  return /^#[0-9a-fA-F]{6}$/.test(trimmed) ? trimmed : fallback;
}

export function sanitizeLogoUrl(value: unknown): {
  valid: boolean;
  url?: string;
  error?: string;
} {
  if (value === undefined || value === null || value === "") {
    return { valid: true, url: undefined };
  }
  if (typeof value !== "string") {
    return { valid: false, error: "Logo URL must be a string." };
  }
  const trimmed = value.trim();
  if (!trimmed) return { valid: true, url: undefined };
  if (trimmed.length > 512) {
    return { valid: false, error: "Logo URL is too long." };
  }

  // Allow our strict R2 logo proxy paths
  if (/^\/api\/media\/logo\/[a-f0-9-]{36}\.(png|jpg|webp)$/.test(trimmed)) {
    return { valid: true, url: trimmed };
  }

  // Allow safe HTTPS external URLs only (strictly blocking javascript:, data:, file:, http:)
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") {
      return {
        valid: false,
        error: "Logo URL must use HTTPS or be uploaded directly.",
      };
    }
    return { valid: true, url: parsed.toString() };
  } catch {
    return { valid: false, error: "Invalid logo URL format." };
  }
}

function deriveMonogram(label: string): string {
  const cleaned = label.replace(/[^a-zA-Z0-9\s]/g, " ").trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  if (words.length === 1 && words[0].length >= 2) {
    return words[0].slice(0, 2).toUpperCase();
  }
  return (label.slice(0, 2) || "NL").toUpperCase();
}

export function validateContributorInput(raw: unknown):
  | { ok: true; data: ContributorInputPayload }
  | { ok: false; error: string } {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Invalid JSON payload." };
  }

  const body = raw as Record<string, unknown>;
  const group =
    body.group === "participants" || body.group === "team" ? body.group : null;
  if (!group) {
    return { ok: false, error: 'Group must be "participants" or "team".' };
  }

  const city = sanitizeSingleLine(body.city, 80);
  if (city.length < 2) {
    return { ok: false, error: "City is required (at least 2 characters)." };
  }

  const rawIso = sanitizeSingleLine(body.countryIsoNumeric, 10).padStart(3, "0");
  if (!/^\d{3}$/.test(rawIso)) {
    return {
      ok: false,
      error: "Valid ISO-3166 numeric country code is required.",
    };
  }

  const catalogCountry = findCountryByIsoNumeric(rawIso);
  const country =
    sanitizeSingleLine(body.country, 80) || catalogCountry?.name || "";
  if (country.length < 2) {
    return { ok: false, error: "Country name is required." };
  }

  const lat = Number(body.lat);
  const lng = Number(body.lng);
  if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
    return { ok: false, error: "Latitude must be between -90 and 90." };
  }
  if (!Number.isFinite(lng) || lng < -180 || lng > 180) {
    return { ok: false, error: "Longitude must be between -180 and 180." };
  }

  const variantRaw = typeof body.logoVariant === "string" ? body.logoVariant : "";
  const logoVariant = ALLOWED_VARIANTS.includes(variantRaw as LogoVariant)
    ? (variantRaw as LogoVariant)
    : group === "team"
      ? "wafer"
      : "orbit";

  if (group === "participants") {
    const name = sanitizeSingleLine(body.name, 100);
    if (name.length < 2) {
      return {
        ok: false,
        error:
          "Company or organization name is required (at least 2 characters).",
      };
    }

    const logoCheck = sanitizeLogoUrl(body.logoUrl);
    if (!logoCheck.valid) {
      return { ok: false, error: logoCheck.error || "Invalid logo URL." };
    }

    return {
      ok: true,
      data: {
        group,
        name,
        city,
        country,
        countryIsoNumeric: rawIso,
        lat: Number(lat.toFixed(4)),
        lng: Number(lng.toFixed(4)),
        logoUrl: logoCheck.url,
        logoAccent: sanitizeHexColor(body.logoAccent, DEFAULT_PARTICIPANT_ACCENT),
        logoVariant,
      },
    };
  }

  // Core Team: only nickname, location, and responsibility
  const nickname = sanitizeSingleLine(body.nickname ?? body.name, 60);
  if (nickname.length < 2) {
    return {
      ok: false,
      error: "Team member nickname is required (at least 2 characters).",
    };
  }

  const responsibility = sanitizeSingleLine(body.responsibility, 120);
  if (responsibility.length < 2) {
    return {
      ok: false,
      error: "Responsibility area is required (at least 2 characters).",
    };
  }

  return {
    ok: true,
    data: {
      group,
      name: nickname,
      nickname,
      responsibility,
      city,
      country,
      countryIsoNumeric: rawIso,
      lat: Number(lat.toFixed(4)),
      lng: Number(lng.toFixed(4)),
      logoAccent: sanitizeHexColor(body.logoAccent, DEFAULT_TEAM_ACCENT),
      logoVariant,
    },
  };
}

export async function listContributors(): Promise<ContributorEntry[]> {
  const stored = await readJsonObject<unknown>(CONTRIBUTORS_OBJECT_KEY, []);
  if (!Array.isArray(stored)) return [];
  return stored.filter(
    (item): item is ContributorEntry =>
      Boolean(item) &&
      typeof item === "object" &&
      typeof (item as ContributorEntry).id === "string" &&
      ((item as ContributorEntry).group === "participants" ||
        (item as ContributorEntry).group === "team")
  );
}

export async function createContributor(
  input: ContributorInputPayload
): Promise<ContributorEntry> {
  const existing = await listContributors();
  const now = new Date().toISOString();
  const displayName =
    input.group === "team"
      ? input.nickname || input.name || "Member"
      : input.name || "Partner";

  const entry: ContributorEntry = {
    id: `${input.group === "team" ? "tm" : "pt"}-${crypto.randomUUID().slice(0, 12)}`,
    group: input.group,
    name: displayName,
    ...(input.group === "team"
      ? {
          nickname: input.nickname || displayName,
          responsibility: input.responsibility || "",
        }
      : {
          logoUrl: input.logoUrl,
        }),
    city: input.city,
    country: input.country,
    countryIsoNumeric: input.countryIsoNumeric,
    lat: input.lat,
    lng: input.lng,
    logoMonogram: deriveMonogram(displayName),
    logoAccent:
      input.logoAccent ||
      (input.group === "team" ? DEFAULT_TEAM_ACCENT : DEFAULT_PARTICIPANT_ACCENT),
    logoVariant:
      input.logoVariant || (input.group === "team" ? "wafer" : "orbit"),
    createdAt: now,
    updatedAt: now,
  };

  const next = [entry, ...existing];
  await writeJsonObject(CONTRIBUTORS_OBJECT_KEY, next);
  return entry;
}

export async function updateContributor(
  id: string,
  input: ContributorInputPayload
): Promise<ContributorEntry | null> {
  const existing = await listContributors();
  const index = existing.findIndex((item) => item.id === id);
  if (index === -1) return null;

  const previous = existing[index];
  const now = new Date().toISOString();
  const displayName =
    input.group === "team"
      ? input.nickname || input.name || previous.name
      : input.name || previous.name;

  const updated: ContributorEntry = {
    id: previous.id,
    group: input.group,
    name: displayName,
    ...(input.group === "team"
      ? {
          nickname: input.nickname || displayName,
          responsibility: input.responsibility || "",
        }
      : {
          logoUrl: input.logoUrl,
        }),
    city: input.city,
    country: input.country,
    countryIsoNumeric: input.countryIsoNumeric,
    lat: input.lat,
    lng: input.lng,
    logoMonogram: deriveMonogram(displayName),
    logoAccent:
      input.logoAccent ||
      (input.group === "team" ? DEFAULT_TEAM_ACCENT : DEFAULT_PARTICIPANT_ACCENT),
    logoVariant: input.logoVariant || previous.logoVariant,
    createdAt: previous.createdAt,
    updatedAt: now,
  };

  const next = [...existing];
  next[index] = updated;
  await writeJsonObject(CONTRIBUTORS_OBJECT_KEY, next);

  if (
    previous.logoUrl &&
    previous.logoUrl !== updated.logoUrl &&
    previous.logoUrl.startsWith("/api/media/logo/")
  ) {
    const filename = previous.logoUrl.replace("/api/media/logo/", "");
    if (/^[a-f0-9-]{36}\.(png|jpg|webp)$/.test(filename)) {
      await deleteStoredObject(`logos/${filename}`).catch(() => undefined);
    }
  }

  return updated;
}

export async function deleteContributor(id: string): Promise<boolean> {
  const existing = await listContributors();
  const target = existing.find((item) => item.id === id);
  if (!target) return false;

  const next = existing.filter((item) => item.id !== id);
  await writeJsonObject(CONTRIBUTORS_OBJECT_KEY, next);

  if (target.logoUrl?.startsWith("/api/media/logo/")) {
    const filename = target.logoUrl.replace("/api/media/logo/", "");
    if (/^[a-f0-9-]{36}\.(png|jpg|webp)$/.test(filename)) {
      await deleteStoredObject(`logos/${filename}`).catch(() => undefined);
    }
  }

  return true;
}
