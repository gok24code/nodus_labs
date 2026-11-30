export interface CountryOption {
  name: string;
  alpha2: string;
  /** 3-digit ISO 3166-1 numeric code matching world-atlas/countries-110m.json */
  isoNumeric: string;
  defaultLat: number;
  defaultLng: number;
}

export interface CityPreset {
  city: string;
  country: string;
  countryIsoNumeric: string;
  lat: number;
  lng: number;
}

export const COUNTRY_CATALOG: CountryOption[] = [
  { name: "Türkiye", alpha2: "TR", isoNumeric: "792", defaultLat: 39.9334, defaultLng: 32.8597 },
  { name: "United States", alpha2: "US", isoNumeric: "840", defaultLat: 37.7749, defaultLng: -122.4194 },
  { name: "Germany", alpha2: "DE", isoNumeric: "276", defaultLat: 48.1351, defaultLng: 11.582 },
  { name: "United Kingdom", alpha2: "GB", isoNumeric: "826", defaultLat: 51.5072, defaultLng: -0.1276 },
  { name: "Switzerland", alpha2: "CH", isoNumeric: "756", defaultLat: 47.3769, defaultLng: 8.5417 },
  { name: "Netherlands", alpha2: "NL", isoNumeric: "528", defaultLat: 52.3676, defaultLng: 4.9041 },
  { name: "France", alpha2: "FR", isoNumeric: "250", defaultLat: 48.8566, defaultLng: 2.3522 },
  { name: "Italy", alpha2: "IT", isoNumeric: "380", defaultLat: 45.4642, defaultLng: 9.19 },
  { name: "Spain", alpha2: "ES", isoNumeric: "724", defaultLat: 40.4168, defaultLng: -3.7038 },
  { name: "Sweden", alpha2: "SE", isoNumeric: "752", defaultLat: 59.3293, defaultLng: 18.0686 },
  { name: "Norway", alpha2: "NO", isoNumeric: "578", defaultLat: 59.9139, defaultLng: 10.7522 },
  { name: "Finland", alpha2: "FI", isoNumeric: "246", defaultLat: 60.1699, defaultLng: 24.9384 },
  { name: "Denmark", alpha2: "DK", isoNumeric: "208", defaultLat: 55.6761, defaultLng: 12.5683 },
  { name: "Belgium", alpha2: "BE", isoNumeric: "056", defaultLat: 50.8503, defaultLng: 4.3517 },
  { name: "Austria", alpha2: "AT", isoNumeric: "040", defaultLat: 48.2082, defaultLng: 16.3738 },
  { name: "Poland", alpha2: "PL", isoNumeric: "616", defaultLat: 52.2297, defaultLng: 21.0122 },
  { name: "Czechia", alpha2: "CZ", isoNumeric: "203", defaultLat: 50.0755, defaultLng: 14.4378 },
  { name: "Ireland", alpha2: "IE", isoNumeric: "372", defaultLat: 53.3498, defaultLng: -6.2603 },
  { name: "Portugal", alpha2: "PT", isoNumeric: "620", defaultLat: 38.7223, defaultLng: -9.1393 },
  { name: "Greece", alpha2: "GR", isoNumeric: "300", defaultLat: 37.9838, defaultLng: 23.7275 },
  { name: "Romania", alpha2: "RO", isoNumeric: "642", defaultLat: 44.4268, defaultLng: 26.1025 },
  { name: "Ukraine", alpha2: "UA", isoNumeric: "804", defaultLat: 50.4501, defaultLng: 30.5234 },
  { name: "Canada", alpha2: "CA", isoNumeric: "124", defaultLat: 43.6532, defaultLng: -79.3832 },
  { name: "Japan", alpha2: "JP", isoNumeric: "392", defaultLat: 35.6762, defaultLng: 139.6503 },
  { name: "South Korea", alpha2: "KR", isoNumeric: "410", defaultLat: 37.5665, defaultLng: 126.978 },
  { name: "Taiwan", alpha2: "TW", isoNumeric: "158", defaultLat: 25.033, defaultLng: 121.5654 },
  { name: "China", alpha2: "CN", isoNumeric: "156", defaultLat: 31.2304, defaultLng: 121.4737 },
  { name: "India", alpha2: "IN", isoNumeric: "356", defaultLat: 12.9716, defaultLng: 77.5946 },
  { name: "Israel", alpha2: "IL", isoNumeric: "376", defaultLat: 32.0853, defaultLng: 34.7818 },
  { name: "United Arab Emirates", alpha2: "AE", isoNumeric: "784", defaultLat: 25.2048, defaultLng: 55.2708 },
  { name: "Saudi Arabia", alpha2: "SA", isoNumeric: "682", defaultLat: 24.7136, defaultLng: 46.6753 },
  { name: "Qatar", alpha2: "QA", isoNumeric: "634", defaultLat: 25.2854, defaultLng: 51.531 },
  { name: "Azerbaijan", alpha2: "AZ", isoNumeric: "031", defaultLat: 40.4093, defaultLng: 49.8671 },
  { name: "Australia", alpha2: "AU", isoNumeric: "036", defaultLat: -33.8688, defaultLng: 151.2093 },
  { name: "New Zealand", alpha2: "NZ", isoNumeric: "554", defaultLat: -36.8509, defaultLng: 174.7645 },
  { name: "Brazil", alpha2: "BR", isoNumeric: "076", defaultLat: -23.5505, defaultLng: -46.6333 },
  { name: "Mexico", alpha2: "MX", isoNumeric: "484", defaultLat: 19.4326, defaultLng: -99.1332 },
  { name: "Argentina", alpha2: "AR", isoNumeric: "032", defaultLat: -34.6037, defaultLng: -58.3816 },
  { name: "South Africa", alpha2: "ZA", isoNumeric: "710", defaultLat: -33.9249, defaultLng: 18.4241 },
  { name: "Egypt", alpha2: "EG", isoNumeric: "818", defaultLat: 30.0444, defaultLng: 31.2357 },
  { name: "Russia", alpha2: "RU", isoNumeric: "643", defaultLat: 55.7558, defaultLng: 37.6173 },
  { name: "Malaysia", alpha2: "MY", isoNumeric: "458", defaultLat: 3.139, defaultLng: 101.6869 },
  { name: "Indonesia", alpha2: "ID", isoNumeric: "360", defaultLat: -6.2088, defaultLng: 106.8456 },
  { name: "Vietnam", alpha2: "VN", isoNumeric: "704", defaultLat: 21.0278, defaultLng: 105.8342 },
  { name: "Thailand", alpha2: "TH", isoNumeric: "764", defaultLat: 13.7563, defaultLng: 100.5018 },
  { name: "Pakistan", alpha2: "PK", isoNumeric: "586", defaultLat: 33.6844, defaultLng: 73.0479 },
];

export const CITY_PRESETS: CityPreset[] = [
  { city: "İstanbul", country: "Türkiye", countryIsoNumeric: "792", lat: 41.0082, lng: 28.9784 },
  { city: "Ankara", country: "Türkiye", countryIsoNumeric: "792", lat: 39.9334, lng: 32.8597 },
  { city: "İzmir", country: "Türkiye", countryIsoNumeric: "792", lat: 38.4237, lng: 27.1428 },
  { city: "Bursa", country: "Türkiye", countryIsoNumeric: "792", lat: 40.1885, lng: 29.061 },
  { city: "Kocaeli", country: "Türkiye", countryIsoNumeric: "792", lat: 40.8533, lng: 29.8815 },
  { city: "Eskişehir", country: "Türkiye", countryIsoNumeric: "792", lat: 39.7667, lng: 30.5256 },
  { city: "Antalya", country: "Türkiye", countryIsoNumeric: "792", lat: 36.8969, lng: 30.7133 },
  { city: "Munich", country: "Germany", countryIsoNumeric: "276", lat: 48.1351, lng: 11.582 },
  { city: "Berlin", country: "Germany", countryIsoNumeric: "276", lat: 52.52, lng: 13.405 },
  { city: "Dresden", country: "Germany", countryIsoNumeric: "276", lat: 51.0504, lng: 13.7373 },
  { city: "Zurich", country: "Switzerland", countryIsoNumeric: "756", lat: 47.3769, lng: 8.5417 },
  { city: "Eindhoven", country: "Netherlands", countryIsoNumeric: "528", lat: 51.4416, lng: 5.4697 },
  { city: "Amsterdam", country: "Netherlands", countryIsoNumeric: "528", lat: 52.3676, lng: 4.9041 },
  { city: "London", country: "United Kingdom", countryIsoNumeric: "826", lat: 51.5072, lng: -0.1276 },
  { city: "Cambridge", country: "United Kingdom", countryIsoNumeric: "826", lat: 52.2053, lng: 0.1218 },
  { city: "Paris", country: "France", countryIsoNumeric: "250", lat: 48.8566, lng: 2.3522 },
  { city: "Grenoble", country: "France", countryIsoNumeric: "250", lat: 45.1885, lng: 5.7245 },
  { city: "San Francisco", country: "United States", countryIsoNumeric: "840", lat: 37.7749, lng: -122.4194 },
  { city: "San Jose", country: "United States", countryIsoNumeric: "840", lat: 37.3382, lng: -121.8863 },
  { city: "Austin", country: "United States", countryIsoNumeric: "840", lat: 30.2672, lng: -97.7431 },
  { city: "Boston", country: "United States", countryIsoNumeric: "840", lat: 42.3601, lng: -71.0589 },
  { city: "New York", country: "United States", countryIsoNumeric: "840", lat: 40.7128, lng: -74.006 },
  { city: "Toronto", country: "Canada", countryIsoNumeric: "124", lat: 43.6532, lng: -79.3832 },
  { city: "Tokyo", country: "Japan", countryIsoNumeric: "392", lat: 35.6762, lng: 139.6503 },
  { city: "Seoul", country: "South Korea", countryIsoNumeric: "410", lat: 37.5665, lng: 126.978 },
  { city: "Hsinchu", country: "Taiwan", countryIsoNumeric: "158", lat: 24.8138, lng: 120.9675 },
  { city: "Taipei", country: "Taiwan", countryIsoNumeric: "158", lat: 25.033, lng: 121.5654 },
  { city: "Dubai", country: "United Arab Emirates", countryIsoNumeric: "784", lat: 25.2048, lng: 55.2708 },
  { city: "Baku", country: "Azerbaijan", countryIsoNumeric: "031", lat: 40.4093, lng: 49.8671 },
  { city: "Sydney", country: "Australia", countryIsoNumeric: "036", lat: -33.8688, lng: 151.2093 },
];

const ALPHA2_MAP = new Map<string, CountryOption>(
  COUNTRY_CATALOG.map((c) => [c.alpha2.toUpperCase(), c])
);

const ISO_NUMERIC_MAP = new Map<string, CountryOption>(
  COUNTRY_CATALOG.map((c) => [c.isoNumeric, c])
);

export function findCountryByAlpha2(alpha2: string | null | undefined): CountryOption | null {
  if (!alpha2) return null;
  return ALPHA2_MAP.get(alpha2.trim().toUpperCase()) ?? null;
}

export function findCountryByIsoNumeric(iso: string | null | undefined): CountryOption | null {
  if (!iso) return null;
  const padded = iso.trim().padStart(3, "0");
  return ISO_NUMERIC_MAP.get(padded) ?? null;
}
