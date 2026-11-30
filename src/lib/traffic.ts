import crypto from "crypto";
import type { MapDensityCluster } from "./contributors";
import { findCountryByAlpha2 } from "./geo-catalog";
import { readJsonObject, writeJsonObject } from "./r2-storage";

export interface TrafficEvent {
  id: string;
  ip: string;
  path: string;
  city: string;
  country: string;
  countryAlpha2: string;
  countryIsoNumeric: string;
  lat: number | null;
  lng: number | null;
  isPrivateNetwork: boolean;
  userAgentSummary: string;
  refererHost: string;
  timestamp: string;
}

export type TrafficWindow = "5m" | "1h" | "24h" | "all";

export interface ActiveIpRecord {
  ip: string;
  city: string;
  country: string;
  countryAlpha2: string;
  countryIsoNumeric: string;
  lat: number | null;
  lng: number | null;
  isPrivateNetwork: boolean;
  hits: number;
  lastPath: string;
  paths: string[];
  userAgentSummary: string;
  firstSeen: string;
  lastSeen: string;
  isActiveNow: boolean;
}

export interface TrafficAnalyticsSnapshot {
  window: TrafficWindow;
  generatedAt: string;
  summary: {
    activeIpsNow: number;
    uniqueIpsInWindow: number;
    totalViewsInWindow: number;
    totalStoredEvents: number;
    countriesCount: number;
    citiesCount: number;
  };
  ipRecords: ActiveIpRecord[];
  countryDensity: Record<string, number>;
  cityClusters: MapDensityCluster[];
  topPaths: { path: string; views: number; uniqueIps: number }[];
  topCountries: { country: string; alpha2: string; hits: number; uniqueIps: number }[];
}

const TRAFFIC_OBJECT_KEY = "data/traffic.json";
const MAX_STORED_EVENTS = 2000;
const ACTIVE_THRESHOLD_MS = 5 * 60 * 1000; // 5 minutes

interface GeoLookupResult {
  city: string;
  country: string;
  countryAlpha2: string;
  countryIsoNumeric: string;
  lat: number | null;
  lng: number | null;
  isPrivateNetwork: boolean;
  cachedAt: number;
}

const GEO_CACHE = new Map<string, GeoLookupResult>();
const GEO_CACHE_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

// In-memory write serialization & caching to avoid race conditions on rapid beacons
let cachedEvents: TrafficEvent[] | null = null;
let lastLoadedAt = 0;
let writeChain: Promise<void> = Promise.resolve();

const IPV4_REGEX =
  /^(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)$/;
const IPV6_REGEX = /^[0-9a-fA-F:]{2,45}$/;

export function isValidIpAddress(ip: string): boolean {
  const trimmed = ip.trim();
  if (!trimmed || trimmed.length > 45) return false;
  if (IPV4_REGEX.test(trimmed)) return true;
  if (trimmed.includes(":") && IPV6_REGEX.test(trimmed)) return true;
  return false;
}

export function isPrivateOrLoopbackIp(ip: string): boolean {
  const normalized = ip.replace(/^::ffff:/i, "").trim().toLowerCase();
  if (
    normalized === "::1" ||
    normalized === "127.0.0.1" ||
    normalized === "localhost" ||
    normalized.startsWith("127.") ||
    normalized.startsWith("10.") ||
    normalized.startsWith("192.168.") ||
    normalized.startsWith("169.254.") ||
    normalized.startsWith("fc") ||
    normalized.startsWith("fd") ||
    normalized.startsWith("fe80:")
  ) {
    return true;
  }
  const match172 = /^172\.(\d{1,3})\./.exec(normalized);
  if (match172) {
    const secondOctet = Number(match172[1]);
    if (secondOctet >= 16 && secondOctet <= 31) return true;
  }
  return false;
}

export function extractClientIpFromHeaders(headers: Headers): string {
  const candidates = [
    headers.get("cf-connecting-ip"),
    headers.get("true-client-ip"),
    headers.get("x-real-ip"),
    ...(headers.get("x-forwarded-for")?.split(",") ?? []),
  ];

  for (const raw of candidates) {
    if (!raw) continue;
    const cleaned = raw.trim().replace(/^::ffff:/i, "");
    if (isValidIpAddress(cleaned)) {
      return cleaned;
    }
  }

  return "127.0.0.1";
}

function summarizeUserAgent(ua: string | null): string {
  if (!ua) return "Unknown client";
  const s = ua.slice(0, 300);

  let browser = "Browser";
  if (/Edg\//i.test(s)) browser = "Edge";
  else if (/OPR\/|Opera/i.test(s)) browser = "Opera";
  else if (/Firefox\//i.test(s)) browser = "Firefox";
  else if (/Chrome\//i.test(s) && !/Chromium/i.test(s)) browser = "Chrome";
  else if (/Safari\//i.test(s) && !/Chrome/i.test(s)) browser = "Safari";
  else if (/curl|wget|python|http/i.test(s)) browser = "CLI / Script";
  else if (/bot|crawler|spider/i.test(s)) browser = "Bot";

  let os = "Unknown OS";
  if (/iPhone|iPad|iOS/i.test(s)) os = "iOS";
  else if (/Android/i.test(s)) os = "Android";
  else if (/Mac OS X|Macintosh/i.test(s)) os = "macOS";
  else if (/Windows/i.test(s)) os = "Windows";
  else if (/Linux/i.test(s)) os = "Linux";

  return `${browser} · ${os}`;
}

function sanitizePath(rawPath: unknown): string {
  if (typeof rawPath !== "string") return "/";
  const trimmed = rawPath.trim().split("?")[0].split("#")[0];
  if (!trimmed.startsWith("/")) return "/";
  return trimmed.replace(/[\u0000-\u001F\u007F]/g, "").slice(0, 120) || "/";
}

function parseRefererHost(rawReferer: unknown): string {
  if (typeof rawReferer !== "string" || !rawReferer.trim()) return "Direct";
  try {
    const parsed = new URL(rawReferer.trim());
    return parsed.hostname.slice(0, 80) || "Direct";
  } catch {
    return "Direct";
  }
}

function safeDecodeHeader(val: string | null): string {
  if (!val) return "";
  try {
    return decodeURIComponent(val).trim().slice(0, 80);
  } catch {
    return val.trim().slice(0, 80);
  }
}

async function resolveGeoForIp(
  ip: string,
  headers: Headers
): Promise<GeoLookupResult> {
  const now = Date.now();

  // 1. Check trusted Cloudflare / Vercel edge geolocation headers first (zero latency)
  const edgeAlpha2 = (
    headers.get("cf-ipcountry") ||
    headers.get("x-vercel-ip-country") ||
    ""
  )
    .trim()
    .toUpperCase();

  if (edgeAlpha2 && edgeAlpha2 !== "XX" && edgeAlpha2 !== "T1") {
    const countryMeta = findCountryByAlpha2(edgeAlpha2);
    const city =
      safeDecodeHeader(
        headers.get("cf-ipcity") || headers.get("x-vercel-ip-city")
      ) ||
      countryMeta?.name ||
      "Unknown City";
    const latRaw = Number(
      headers.get("cf-iplatitude") || headers.get("x-vercel-ip-latitude")
    );
    const lngRaw = Number(
      headers.get("cf-iplongitude") || headers.get("x-vercel-ip-longitude")
    );

    const hasCoords =
      Number.isFinite(latRaw) &&
      Number.isFinite(lngRaw) &&
      (latRaw !== 0 || lngRaw !== 0);

    return {
      city,
      country: countryMeta?.name || edgeAlpha2,
      countryAlpha2: edgeAlpha2,
      countryIsoNumeric: countryMeta?.isoNumeric || "",
      lat: hasCoords ? Number(latRaw.toFixed(4)) : countryMeta?.defaultLat ?? null,
      lng: hasCoords ? Number(lngRaw.toFixed(4)) : countryMeta?.defaultLng ?? null,
      isPrivateNetwork: false,
      cachedAt: now,
    };
  }

  // 2. Private / Loopback network (honest local label, never fake)
  if (isPrivateOrLoopbackIp(ip)) {
    return {
      city: "Localhost",
      country: "Private Network",
      countryAlpha2: "LO",
      countryIsoNumeric: "",
      lat: null,
      lng: null,
      isPrivateNetwork: true,
      cachedAt: now,
    };
  }

  // 3. Cached external lookup for public IPs
  const cached = GEO_CACHE.get(ip);
  if (cached && now - cached.cachedAt < GEO_CACHE_TTL_MS) {
    return cached;
  }

  // Strictly validate IP again before external lookup (prevents SSRF)
  if (!isValidIpAddress(ip)) {
    return {
      city: "Unknown",
      country: "Unknown",
      countryAlpha2: "XX",
      countryIsoNumeric: "",
      lat: null,
      lng: null,
      isPrivateNetwork: false,
      cachedAt: now,
    };
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1600);
    const res = await fetch(`https://ipwho.is/${encodeURIComponent(ip)}`, {
      method: "GET",
      signal: controller.signal,
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    clearTimeout(timer);

    if (res.ok) {
      const json = (await res.json()) as {
        success?: boolean;
        city?: string;
        country?: string;
        country_code?: string;
        latitude?: number;
        longitude?: number;
      };

      if (json.success) {
        const alpha2 = (json.country_code || "XX").toUpperCase();
        const countryMeta = findCountryByAlpha2(alpha2);
        const result: GeoLookupResult = {
          city: (json.city || countryMeta?.name || "Unknown").slice(0, 80),
          country: (json.country || countryMeta?.name || alpha2).slice(0, 80),
          countryAlpha2: alpha2,
          countryIsoNumeric: countryMeta?.isoNumeric || "",
          lat:
            typeof json.latitude === "number" && Number.isFinite(json.latitude)
              ? Number(json.latitude.toFixed(4))
              : countryMeta?.defaultLat ?? null,
          lng:
            typeof json.longitude === "number" && Number.isFinite(json.longitude)
              ? Number(json.longitude.toFixed(4))
              : countryMeta?.defaultLng ?? null,
          isPrivateNetwork: false,
          cachedAt: now,
        };
        GEO_CACHE.set(ip, result);
        return result;
      }
    }
  } catch {
    // Graceful fallback if external geolocation is unavailable
  }

  const fallback: GeoLookupResult = {
    city: "Unresolved",
    country: "Unknown",
    countryAlpha2: "XX",
    countryIsoNumeric: "",
    lat: null,
    lng: null,
    isPrivateNetwork: false,
    cachedAt: now,
  };
  GEO_CACHE.set(ip, fallback);
  return fallback;
}

async function loadTrafficEvents(forceRefresh = false): Promise<TrafficEvent[]> {
  const now = Date.now();
  if (!forceRefresh && cachedEvents && now - lastLoadedAt < 5000) {
    return cachedEvents;
  }
  const stored = await readJsonObject<unknown>(TRAFFIC_OBJECT_KEY, []);
  const events = Array.isArray(stored)
    ? (stored.filter(
        (item): item is TrafficEvent =>
          Boolean(item) &&
          typeof item === "object" &&
          typeof (item as TrafficEvent).ip === "string" &&
          typeof (item as TrafficEvent).timestamp === "string"
      ) as TrafficEvent[])
    : [];
  cachedEvents = events;
  lastLoadedAt = now;
  return events;
}

export async function recordTrafficPing(input: {
  headers: Headers;
  path: unknown;
  referer?: unknown;
}): Promise<TrafficEvent | null> {
  const cleanPath = sanitizePath(input.path);

  // Never log admin panel or internal API traffic
  if (cleanPath.startsWith("/admin") || cleanPath.startsWith("/api")) {
    return null;
  }

  const ip = extractClientIpFromHeaders(input.headers);
  const geo = await resolveGeoForIp(ip, input.headers);

  const event: TrafficEvent = {
    id: crypto.randomUUID().slice(0, 12),
    ip,
    path: cleanPath,
    city: geo.city,
    country: geo.country,
    countryAlpha2: geo.countryAlpha2,
    countryIsoNumeric: geo.countryIsoNumeric,
    lat: geo.lat,
    lng: geo.lng,
    isPrivateNetwork: geo.isPrivateNetwork,
    userAgentSummary: summarizeUserAgent(input.headers.get("user-agent")),
    refererHost: parseRefererHost(input.referer),
    timestamp: new Date().toISOString(),
  };

  // Serialize writes cleanly so concurrent pings don't overwrite each other
  writeChain = writeChain
    .then(async () => {
      const current = await loadTrafficEvents(false);
      const next = [event, ...current].slice(0, MAX_STORED_EVENTS);
      cachedEvents = next;
      lastLoadedAt = Date.now();
      await writeJsonObject(TRAFFIC_OBJECT_KEY, next);
    })
    .catch((err) => {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`[nodus:traffic] Failed to persist ping: ${msg}`);
    });

  await writeChain;
  return event;
}

export async function clearTrafficEvents(): Promise<void> {
  writeChain = writeChain.then(async () => {
    cachedEvents = [];
    lastLoadedAt = Date.now();
    await writeJsonObject(TRAFFIC_OBJECT_KEY, []);
  });
  await writeChain;
}

function getWindowCutoffMs(window: TrafficWindow, nowMs: number): number {
  switch (window) {
    case "5m":
      return nowMs - 5 * 60 * 1000;
    case "1h":
      return nowMs - 60 * 60 * 1000;
    case "24h":
      return nowMs - 24 * 60 * 60 * 1000;
    case "all":
    default:
      return 0;
  }
}

export async function getTrafficAnalytics(
  window: TrafficWindow = "24h"
): Promise<TrafficAnalyticsSnapshot> {
  const allEvents = await loadTrafficEvents(true);
  const nowMs = Date.now();
  const cutoffMs = getWindowCutoffMs(window, nowMs);

  const activeNowIps = new Set<string>();
  for (const ev of allEvents) {
    const ts = Date.parse(ev.timestamp);
    if (Number.isFinite(ts) && nowMs - ts <= ACTIVE_THRESHOLD_MS) {
      activeNowIps.add(ev.ip);
    }
  }

  const windowEvents = allEvents.filter((ev) => {
    const ts = Date.parse(ev.timestamp);
    return Number.isFinite(ts) && ts >= cutoffMs;
  });

  // Aggregate per-IP details
  const ipMap = new Map<string, ActiveIpRecord>();
  const pathStats = new Map<string, { views: number; ips: Set<string> }>();
  const countryStats = new Map<
    string,
    { country: string; alpha2: string; hits: number; ips: Set<string> }
  >();
  const countryDensity: Record<string, number> = {};
  const cityMap = new Map<string, MapDensityCluster>();

  for (const ev of windowEvents) {
    const tsMs = Date.parse(ev.timestamp);
    const isActiveNow = nowMs - tsMs <= ACTIVE_THRESHOLD_MS;

    const existingIp = ipMap.get(ev.ip);
    if (existingIp) {
      existingIp.hits += 1;
      if (!existingIp.paths.includes(ev.path)) {
        existingIp.paths.push(ev.path);
      }
      if (Date.parse(ev.timestamp) > Date.parse(existingIp.lastSeen)) {
        existingIp.lastSeen = ev.timestamp;
        existingIp.lastPath = ev.path;
      }
      if (Date.parse(ev.timestamp) < Date.parse(existingIp.firstSeen)) {
        existingIp.firstSeen = ev.timestamp;
      }
      if (isActiveNow) existingIp.isActiveNow = true;
    } else {
      ipMap.set(ev.ip, {
        ip: ev.ip,
        city: ev.city,
        country: ev.country,
        countryAlpha2: ev.countryAlpha2,
        countryIsoNumeric: ev.countryIsoNumeric,
        lat: ev.lat,
        lng: ev.lng,
        isPrivateNetwork: ev.isPrivateNetwork,
        hits: 1,
        lastPath: ev.path,
        paths: [ev.path],
        userAgentSummary: ev.userAgentSummary,
        firstSeen: ev.timestamp,
        lastSeen: ev.timestamp,
        isActiveNow,
      });
    }

    const pStat = pathStats.get(ev.path);
    if (pStat) {
      pStat.views += 1;
      pStat.ips.add(ev.ip);
    } else {
      pathStats.set(ev.path, { views: 1, ips: new Set([ev.ip]) });
    }

    const cKey = ev.countryAlpha2 || ev.country;
    const cStat = countryStats.get(cKey);
    if (cStat) {
      cStat.hits += 1;
      cStat.ips.add(ev.ip);
    } else {
      countryStats.set(cKey, {
        country: ev.country,
        alpha2: ev.countryAlpha2,
        hits: 1,
        ips: new Set([ev.ip]),
      });
    }
  }

  // Build map density by unique IPs per country & city (so 1 IP refreshing 20x doesn't skew map)
  const ipRecords = Array.from(ipMap.values()).sort(
    (a, b) => Date.parse(b.lastSeen) - Date.parse(a.lastSeen)
  );

  for (const record of ipRecords) {
    if (record.countryIsoNumeric) {
      countryDensity[record.countryIsoNumeric] =
        (countryDensity[record.countryIsoNumeric] ?? 0) + 1;
    }
    if (
      !record.isPrivateNetwork &&
      typeof record.lat === "number" &&
      typeof record.lng === "number" &&
      record.countryIsoNumeric
    ) {
      const cityKey = `${record.city}__${record.countryIsoNumeric}`;
      const existingCity = cityMap.get(cityKey);
      if (existingCity) {
        existingCity.count += 1;
      } else {
        cityMap.set(cityKey, {
          key: cityKey,
          city: record.city,
          country: record.country,
          countryIsoNumeric: record.countryIsoNumeric,
          lat: record.lat,
          lng: record.lng,
          count: 1,
        });
      }
    }
  }

  const cityClusters = Array.from(cityMap.values()).sort(
    (a, b) => b.count - a.count || a.city.localeCompare(b.city)
  );

  const topPaths = Array.from(pathStats.entries())
    .map(([path, stat]) => ({
      path,
      views: stat.views,
      uniqueIps: stat.ips.size,
    }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 10);

  const topCountries = Array.from(countryStats.values())
    .map((stat) => ({
      country: stat.country,
      alpha2: stat.alpha2,
      hits: stat.hits,
      uniqueIps: stat.ips.size,
    }))
    .sort((a, b) => b.uniqueIps - a.uniqueIps || b.hits - a.hits)
    .slice(0, 10);

  return {
    window,
    generatedAt: new Date(nowMs).toISOString(),
    summary: {
      activeIpsNow: activeNowIps.size,
      uniqueIpsInWindow: ipRecords.length,
      totalViewsInWindow: windowEvents.length,
      totalStoredEvents: allEvents.length,
      countriesCount: Object.keys(countryDensity).length,
      citiesCount: cityClusters.length,
    },
    ipRecords,
    countryDensity,
    cityClusters,
    topPaths,
    topCountries,
  };
}
