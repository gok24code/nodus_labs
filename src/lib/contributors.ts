export type ContributorGroup = "participants" | "team";

export type LogoVariant =
  | "hex"
  | "circuit"
  | "wafer"
  | "orbit"
  | "prism"
  | "grid";

export interface MapDensityCluster {
  key: string;
  city: string;
  country: string;
  countryIsoNumeric: string;
  lat: number;
  lng: number;
  count: number;
}

/**
 * Real contributor record stored in Cloudflare R2 (`data/contributors.json`).
 *
 * - Participants (`group: "participants"`):
 *   Company / organization name (`name`), logo (`logoUrl`), and location.
 * - Core Team (`group: "team"`):
 *   Nickname (`nickname`), responsibility area (`responsibility`), and location.
 */
export interface ContributorEntry {
  id: string;
  group: ContributorGroup;
  /** Participant company/organization name (mirrors nickname for team entries for unified display) */
  name: string;
  /** Core team member nickname (required for team) */
  nickname?: string;
  /** Core team area of responsibility (required for team) */
  responsibility?: string;
  /** Location fields */
  city: string;
  country: string;
  /** 3-digit ISO 3166-1 numeric code matching world-atlas/countries-110m.json */
  countryIsoNumeric: string;
  lat: number;
  lng: number;
  /** Optional participant logo URL (uploaded to R2 `/api/media/logo/...` or `https://...`) */
  logoUrl?: string;
  logoMonogram: string;
  logoAccent: string;
  logoVariant: LogoVariant;
  createdAt: string;
  updatedAt: string;
}

export interface CityDensityCluster extends MapDensityCluster {
  entries: ContributorEntry[];
}

export interface ContributorInputPayload {
  group: ContributorGroup;
  name?: string;
  nickname?: string;
  responsibility?: string;
  city: string;
  country: string;
  countryIsoNumeric: string;
  lat: number;
  lng: number;
  logoUrl?: string;
  logoAccent?: string;
  logoVariant?: LogoVariant;
}

export function buildCityClusters(entries: ContributorEntry[]): CityDensityCluster[] {
  const map = new Map<string, CityDensityCluster>();
  for (const entry of entries) {
    const key = `${entry.city}__${entry.countryIsoNumeric}`;
    const existing = map.get(key);
    if (existing) {
      existing.count += 1;
      existing.entries.push(entry);
    } else {
      map.set(key, {
        key,
        city: entry.city,
        country: entry.country,
        countryIsoNumeric: entry.countryIsoNumeric,
        lat: entry.lat,
        lng: entry.lng,
        count: 1,
        entries: [entry],
      });
    }
  }
  return Array.from(map.values()).sort(
    (a, b) => b.count - a.count || a.city.localeCompare(b.city)
  );
}

export function buildCountryDensityMap(
  entries: ContributorEntry[]
): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const entry of entries) {
    counts[entry.countryIsoNumeric] = (counts[entry.countryIsoNumeric] ?? 0) + 1;
  }
  return counts;
}
