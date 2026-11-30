"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { AdminSecurityEvent } from "@/lib/admin-security";
import type {
  ContributorEntry,
  ContributorGroup,
  LogoVariant,
} from "@/lib/contributors";
import { CITY_PRESETS, COUNTRY_CATALOG } from "@/lib/geo-catalog";
import type { R2StorageStatus } from "@/lib/r2-storage";
import type {
  TrafficAnalyticsSnapshot,
  TrafficWindow,
} from "@/lib/traffic";
import { BrandLogo } from "./BrandMark";
import { CircularWorldMap } from "./CircularWorldMap";
import { ContributorLogo } from "./ContributorLogo";
import { ThemeToggle } from "./ThemeToggle";

const ADMIN_CSRF_HEADER = { "X-Nodus-Admin-Intent": "1" };

type AdminTab = "contributors" | "traffic";

interface ContributorFormState {
  group: ContributorGroup;
  name: string;
  nickname: string;
  responsibility: string;
  city: string;
  country: string;
  countryIsoNumeric: string;
  lat: string;
  lng: string;
  logoUrl: string;
  logoAccent: string;
  logoVariant: LogoVariant;
}

function createEmptyForm(group: ContributorGroup = "participants"): ContributorFormState {
  return {
    group,
    name: "",
    nickname: "",
    responsibility: "",
    city: "İstanbul",
    country: "Türkiye",
    countryIsoNumeric: "792",
    lat: "41.0082",
    lng: "28.9784",
    logoUrl: "",
    logoAccent: group === "team" ? "#16794b" : "#0071e3",
    logoVariant: group === "team" ? "wafer" : "orbit",
  };
}

function entryToForm(entry: ContributorEntry): ContributorFormState {
  return {
    group: entry.group,
    name: entry.name,
    nickname: entry.nickname || entry.name,
    responsibility: entry.responsibility || "",
    city: entry.city,
    country: entry.country,
    countryIsoNumeric: entry.countryIsoNumeric,
    lat: String(entry.lat),
    lng: String(entry.lng),
    logoUrl: entry.logoUrl || "",
    logoAccent: entry.logoAccent,
    logoVariant: entry.logoVariant,
  };
}

function formatRelativeTime(iso: string): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 1000));
  if (diffSec < 15) return "just now";
  if (diffSec < 60) return `${diffSec}s ago`;
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

interface AdminDashboardProps {
  initialAuthenticated: boolean;
  initialConfigured: boolean;
  initialContributors: ContributorEntry[];
  initialTraffic: TrafficAnalyticsSnapshot | null;
  initialStorage: R2StorageStatus | null;
  initialSecurityEvents: AdminSecurityEvent[];
}

export function AdminDashboard({
  initialAuthenticated,
  initialConfigured,
  initialContributors,
  initialTraffic,
  initialStorage,
  initialSecurityEvents,
}: AdminDashboardProps) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [activeTab, setActiveTab] = useState<AdminTab>("contributors");

  // Auth gate state
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Data state
  const [contributors, setContributors] =
    useState<ContributorEntry[]>(initialContributors);
  const [storage, setStorage] = useState<R2StorageStatus | null>(initialStorage);
  const [securityEvents, setSecurityEvents] =
    useState<AdminSecurityEvent[]>(initialSecurityEvents);

  // Contributors manager state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ContributorFormState>(() =>
    createEmptyForm("participants")
  );
  const [savingContributor, setSavingContributor] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [contributorNotice, setContributorNotice] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);
  const [listFilter, setListFilter] = useState<"all" | ContributorGroup>("all");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Traffic analytics state
  const [trafficWindow, setTrafficWindow] = useState<TrafficWindow>("24h");
  const [traffic, setTraffic] = useState<TrafficAnalyticsSnapshot | null>(
    initialTraffic
  );
  const [trafficLoading, setTrafficLoading] = useState(false);
  const [autoRefreshTraffic, setAutoRefreshTraffic] = useState(true);
  const [trafficSearch, setTrafficSearch] = useState("");
  const [activeOnlyFilter, setActiveOnlyFilter] = useState(false);
  const [selectedTrafficCity, setSelectedTrafficCity] = useState<string | null>(
    null
  );
  const [confirmClearTraffic, setConfirmClearTraffic] = useState(false);

  const loadContributorsData = useCallback(async () => {
    const res = await fetch("/api/admin/contributors", {
      cache: "no-store",
      credentials: "same-origin",
    });
    if (res.status === 401) {
      setAuthenticated(false);
      return;
    }
    if (!res.ok) return;
    const data = (await res.json()) as {
      contributors: ContributorEntry[];
      storage: R2StorageStatus;
      securityEvents: AdminSecurityEvent[];
    };
    setContributors(data.contributors ?? []);
    setStorage(data.storage ?? null);
    setSecurityEvents(data.securityEvents ?? []);
  }, []);

  const loadTrafficData = useCallback(
    async (win: TrafficWindow = trafficWindow) => {
      setTrafficLoading(true);
      try {
        const res = await fetch(
          `/api/admin/traffic?window=${encodeURIComponent(win)}`,
          {
            cache: "no-store",
            credentials: "same-origin",
          }
        );
        if (res.status === 401) {
          setAuthenticated(false);
          return;
        }
        if (!res.ok) return;
        const data = (await res.json()) as {
          analytics: TrafficAnalyticsSnapshot;
          storage: R2StorageStatus;
          securityEvents: AdminSecurityEvent[];
        };
        setTraffic(data.analytics ?? null);
        setStorage(data.storage ?? null);
        setSecurityEvents(data.securityEvents ?? []);
      } finally {
        setTrafficLoading(false);
      }
    },
    [trafficWindow]
  );

  // Auto-refresh live traffic every 10s when on Traffic tab
  useEffect(() => {
    if (!authenticated || activeTab !== "traffic" || !autoRefreshTraffic) return;
    const interval = setInterval(() => {
      loadTrafficData(trafficWindow);
    }, 10000);
    return () => clearInterval(interval);
  }, [authenticated, activeTab, autoRefreshTraffic, trafficWindow, loadTrafficData]);

  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!password.trim() || authLoading) return;
    setAuthLoading(true);
    setAuthError(null);

    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...ADMIN_CSRF_HEADER,
        },
        credentials: "same-origin",
        body: JSON.stringify({ password }),
      });

      const payload = (await res.json().catch(() => null)) as {
        authenticated?: boolean;
        error?: string;
      } | null;

      if (!res.ok || !payload?.authenticated) {
        setAuthError(payload?.error || "Authentication failed.");
        return;
      }

      setPassword("");
      setAuthenticated(true);
      await Promise.all([loadContributorsData(), loadTrafficData("24h")]);
    } catch {
      setAuthError("Network error during sign-in.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", {
      method: "DELETE",
      headers: ADMIN_CSRF_HEADER,
      credentials: "same-origin",
    }).catch(() => undefined);
    setAuthenticated(false);
    setContributors([]);
    setTraffic(null);
    setSecurityEvents([]);
    setEditingId(null);
  };

  const handleGroupSwitch = (nextGroup: ContributorGroup) => {
    setForm((prev) => ({
      ...prev,
      group: nextGroup,
      logoAccent: nextGroup === "team" ? "#16794b" : "#0071e3",
      logoVariant: nextGroup === "team" ? "wafer" : "orbit",
    }));
    setContributorNotice(null);
  };

  const handleCityPresetChange = (presetKey: string) => {
    if (!presetKey) return;
    const preset = CITY_PRESETS.find(
      (p) => `${p.city}__${p.countryIsoNumeric}` === presetKey
    );
    if (!preset) return;
    setForm((prev) => ({
      ...prev,
      city: preset.city,
      country: preset.country,
      countryIsoNumeric: preset.countryIsoNumeric,
      lat: String(preset.lat),
      lng: String(preset.lng),
    }));
  };

  const handleCountryChange = (isoNumeric: string) => {
    const found = COUNTRY_CATALOG.find((c) => c.isoNumeric === isoNumeric);
    if (!found) return;
    setForm((prev) => ({
      ...prev,
      country: found.name,
      countryIsoNumeric: found.isoNumeric,
      lat: String(found.defaultLat),
      lng: String(found.defaultLng),
    }));
  };

  const handleLogoUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setUploadingLogo(true);
    setContributorNotice(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/admin/upload-logo", {
        method: "POST",
        headers: ADMIN_CSRF_HEADER,
        credentials: "same-origin",
        body: formData,
      });

      const payload = (await res.json().catch(() => null)) as {
        logoUrl?: string;
        error?: string;
      } | null;

      if (!res.ok || !payload?.logoUrl) {
        setContributorNotice({
          type: "error",
          text: payload?.error || "Logo upload failed.",
        });
        return;
      }

      setForm((prev) => ({ ...prev, logoUrl: payload.logoUrl || "" }));
      setContributorNotice({
        type: "ok",
        text: "Logo uploaded & verified.",
      });
    } catch {
      setContributorNotice({
        type: "error",
        text: "Network error while uploading logo.",
      });
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleSaveContributor = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    if (savingContributor) return;

    setSavingContributor(true);
    setContributorNotice(null);

    const payload =
      form.group === "participants"
        ? {
            group: "participants" as const,
            name: form.name,
            logoUrl: form.logoUrl || undefined,
            city: form.city,
            country: form.country,
            countryIsoNumeric: form.countryIsoNumeric,
            lat: Number(form.lat),
            lng: Number(form.lng),
            logoAccent: form.logoAccent,
            logoVariant: form.logoVariant,
          }
        : {
            group: "team" as const,
            nickname: form.nickname,
            responsibility: form.responsibility,
            city: form.city,
            country: form.country,
            countryIsoNumeric: form.countryIsoNumeric,
            lat: Number(form.lat),
            lng: Number(form.lng),
            logoAccent: form.logoAccent,
            logoVariant: form.logoVariant,
          };

    try {
      const endpoint = editingId
        ? `/api/admin/contributors/${encodeURIComponent(editingId)}`
        : "/api/admin/contributors";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: {
          "Content-Type": "application/json",
          ...ADMIN_CSRF_HEADER,
        },
        credentials: "same-origin",
        body: JSON.stringify(payload),
      });

      const data = (await res.json().catch(() => null)) as {
        contributor?: ContributorEntry;
        error?: string;
      } | null;

      if (!res.ok || !data?.contributor) {
        setContributorNotice({
          type: "error",
          text: data?.error || "Failed to save contributor.",
        });
        return;
      }

      await loadContributorsData();
      setContributorNotice({
        type: "ok",
        text: editingId
          ? `Updated "${data.contributor.name}".`
          : `Added "${data.contributor.name}" to live directory.`,
      });
      setEditingId(null);
      setForm(createEmptyForm(form.group));
    } catch {
      setContributorNotice({
        type: "error",
        text: "Network error while saving contributor.",
      });
    } finally {
      setSavingContributor(false);
    }
  };

  const handleDeleteContributor = async (id: string) => {
    const res = await fetch(`/api/admin/contributors/${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: ADMIN_CSRF_HEADER,
      credentials: "same-origin",
    });

    if (res.ok) {
      if (editingId === id) {
        setEditingId(null);
        setForm(createEmptyForm("participants"));
      }
      setConfirmDeleteId(null);
      await loadContributorsData();
      setContributorNotice({ type: "ok", text: "Entry deleted." });
    } else {
      setContributorNotice({ type: "error", text: "Failed to delete entry." });
    }
  };

  const handleClearTraffic = async () => {
    const res = await fetch("/api/admin/traffic", {
      method: "DELETE",
      headers: ADMIN_CSRF_HEADER,
      credentials: "same-origin",
    });
    if (res.ok) {
      setConfirmClearTraffic(false);
      setSelectedTrafficCity(null);
      await loadTrafficData(trafficWindow);
    }
  };

  const filteredContributors = useMemo(() => {
    if (listFilter === "all") return contributors;
    return contributors.filter((c) => c.group === listFilter);
  }, [contributors, listFilter]);

  const filteredIpRecords = useMemo(() => {
    const records = traffic?.ipRecords ?? [];
    const q = trafficSearch.trim().toLowerCase();
    return records.filter((rec) => {
      if (activeOnlyFilter && !rec.isActiveNow) return false;
      if (selectedTrafficCity) {
        const key = `${rec.city}__${rec.countryIsoNumeric}`;
        if (key !== selectedTrafficCity) return false;
      }
      if (!q) return true;
      return `${rec.ip} ${rec.city} ${rec.country} ${rec.lastPath} ${rec.userAgentSummary}`
        .toLowerCase()
        .includes(q);
    });
  }, [traffic, trafficSearch, activeOnlyFilter, selectedTrafficCity]);

  // =========================================================================
  // HARDENED LOGIN SCREEN (Unauthenticated)
  // =========================================================================
  if (!authenticated) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-obsidian px-4 py-12 text-silkscreen">
        <div className="w-full max-w-sm">
          <div className="mb-6 flex items-center justify-between">
            <BrandLogo size={22} />
            <ThemeToggle compact />
          </div>

          <div className="soft-card rounded-3xl p-6 sm:p-7">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-hairline bg-subtle text-silkscreen">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M12 3L4.5 6.5V11.8C4.5 16.5 7.7 20.6 12 22C16.3 20.6 19.5 16.5 19.5 11.8V6.5L12 3Z"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinejoin="round"
                />
                <path
                  d="M9.5 12.2L11.2 13.9L14.8 10.3"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <p className="mt-4 font-mono text-[11px] tracking-[0.08em] text-ash uppercase">
              Restricted Console
            </p>
            <h1 className="mt-1 font-display text-xl font-semibold tracking-[-0.02em] text-silkscreen">
              Admin authentication
            </h1>

            {!initialConfigured && (
              <div className="mt-4 rounded-xl border border-thermal/30 bg-thermal/10 px-3.5 py-2.5 text-xs text-thermal">
                Server is in fail-closed mode: set{" "}
                <code className="font-mono">ADMIN_PASSWORD</code> in environment
                variables to enable access.
              </div>
            )}

            <form onSubmit={handleLogin} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="admin-password-input"
                  className="mb-1.5 block font-mono text-[11px] tracking-[0.06em] text-ash uppercase"
                >
                  Admin Passcode
                </label>
                <div className="relative">
                  <input
                    id="admin-password-input"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      if (authError) setAuthError(null);
                    }}
                    placeholder="Enter admin passcode"
                    autoComplete="current-password"
                    autoFocus
                    required
                    className="w-full rounded-xl border border-hairline bg-subtle px-3.5 py-2.5 pr-16 font-mono text-sm text-silkscreen placeholder:text-ash/60 focus:border-copper focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md px-2 py-1 font-mono text-[11px] text-ash hover:text-silkscreen"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {authError && (
                <div
                  role="alert"
                  className="rounded-xl border border-thermal/30 bg-thermal/8 px-3.5 py-2.5 text-xs text-thermal"
                >
                  {authError}
                </div>
              )}

              <button
                type="submit"
                disabled={authLoading || !password.trim()}
                className="w-full rounded-full bg-copper px-5 py-2.5 text-sm font-medium text-white transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-55"
              >
                {authLoading ? "Verifying..." : "Sign in"}
              </button>
            </form>

            <p className="mt-5 border-t border-hairline pt-3.5 font-mono text-[10px] text-ash">
              Protected by SameSite=Strict HttpOnly HMAC cookies, CSRF header
              verification, and brute-force rate limiting.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // AUTHENTICATED ADMIN CONSOLE (ONLY Contributors + Live Traffic Analytics)
  // =========================================================================
  return (
    <div className="min-h-screen bg-obsidian text-silkscreen">
      {/* Minimal Admin Header */}
      <header className="sticky top-0 z-30 border-b border-hairline bg-obsidian/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <Link href="/" aria-label="Nodus Labs Home">
              <BrandLogo size={20} />
            </Link>
            <span className="rounded-full border border-hairline bg-subtle px-2.5 py-0.5 font-mono text-[10px] font-medium text-ash uppercase">
              Admin
            </span>
            {storage && (
              <span
                className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] sm:inline-flex ${
                  storage.mode === "r2"
                    ? "border-litho/35 bg-litho/10 text-litho"
                    : "border-titanium/35 bg-titanium/10 text-titanium"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    storage.mode === "r2" ? "bg-litho" : "bg-titanium"
                  }`}
                />
                {storage.mode === "r2"
                  ? `R2 · ${storage.bucket}`
                  : "Local Fallback (Awaiting R2 Keys)"}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/contributors"
              target="_blank"
              className="hidden rounded-full border border-hairline bg-carbon px-3 py-1.5 font-mono text-[11px] text-ash transition-colors hover:text-silkscreen md:inline-flex"
            >
              Public /contributors ↗
            </Link>
            <ThemeToggle compact />
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-full border border-hairline bg-carbon px-3.5 py-1.5 text-xs font-medium text-silkscreen transition-colors hover:border-thermal/40 hover:text-thermal"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-10">
        {/* Top Mode Tabs: ONLY Contributors & Traffic Analytics */}
        <div className="mb-8 flex flex-col justify-between gap-4 border-b border-hairline pb-5 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-display text-2xl font-semibold tracking-[-0.025em] text-silkscreen sm:text-3xl">
              {activeTab === "contributors"
                ? "Contributors Management"
                : "Live Traffic & IP Analytics"}
            </h1>
            <p className="mt-1 text-xs text-ash sm:text-sm">
              {activeTab === "contributors"
                ? "Manage public participants (company/org, logo, location) and core team members (nickname, responsibility, location)."
                : "Monitor active visitor IP addresses, real-time geolocation density, and page traffic."}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Admin sections"
            className="inline-flex w-fit items-center rounded-full border border-hairline bg-subtle p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "contributors"}
              onClick={() => {
                setActiveTab("contributors");
                loadContributorsData();
              }}
              className={`rounded-full px-4 py-2 text-xs font-medium transition-all ${
                activeTab === "contributors"
                  ? "bg-carbon text-silkscreen shadow-xs"
                  : "text-ash hover:text-silkscreen"
              }`}
            >
              Contributors ({contributors.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "traffic"}
              onClick={() => {
                setActiveTab("traffic");
                loadTrafficData(trafficWindow);
              }}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition-all ${
                activeTab === "traffic"
                  ? "bg-carbon text-silkscreen shadow-xs"
                  : "text-ash hover:text-silkscreen"
              }`}
            >
              <span>Traffic Analytics</span>
              {(traffic?.summary.activeIpsNow ?? 0) > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-litho/15 px-1.5 py-0.5 font-mono text-[10px] text-litho">
                  <span className="h-1.5 w-1.5 rounded-full bg-litho animate-status-blink" />
                  {traffic?.summary.activeIpsNow}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* ================================================================= */}
        {/* TAB 1: CONTRIBUTORS CRUD MANAGER                                  */}
        {/* ================================================================= */}
        {activeTab === "contributors" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
            {/* Left: Create / Edit Form */}
            <section className="soft-card rounded-3xl p-5 sm:p-6 lg:col-span-5">
              <div className="flex items-center justify-between gap-2 border-b border-hairline pb-4">
                <div>
                  <p className="font-mono text-[10px] tracking-[0.08em] text-ash uppercase">
                    {editingId ? "Edit Record" : "New Entry"}
                  </p>
                  <h2 className="mt-0.5 text-base font-semibold text-silkscreen">
                    {editingId
                      ? `Editing ${
                          form.group === "team" ? "Core Team Member" : "Participant"
                        }`
                      : "Add to public directory"}
                  </h2>
                </div>

                {editingId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setForm(createEmptyForm("participants"));
                      setContributorNotice(null);
                    }}
                    className="rounded-full border border-hairline bg-subtle px-3 py-1 font-mono text-[11px] text-ash hover:text-silkscreen"
                  >
                    Cancel edit
                  </button>
                )}
              </div>

              {/* Group Selector: Participants vs Core Team */}
              <div className="mt-4 grid grid-cols-2 gap-2 rounded-2xl border border-hairline bg-subtle p-1">
                <button
                  type="button"
                  onClick={() => handleGroupSwitch("participants")}
                  className={`rounded-xl py-2 text-xs font-medium transition-all ${
                    form.group === "participants"
                      ? "bg-carbon text-copper shadow-xs"
                      : "text-ash hover:text-silkscreen"
                  }`}
                >
                  Participant (Company / Org)
                </button>
                <button
                  type="button"
                  onClick={() => handleGroupSwitch("team")}
                  className={`rounded-xl py-2 text-xs font-medium transition-all ${
                    form.group === "team"
                      ? "bg-carbon text-litho shadow-xs"
                      : "text-ash hover:text-silkscreen"
                  }`}
                >
                  Core Team (Nickname)
                </button>
              </div>

              <form onSubmit={handleSaveContributor} className="mt-5 space-y-4">
                {form.group === "participants" ? (
                  <>
                    {/* Participant: Company / Org Name */}
                    <div>
                      <label className="mb-1.5 block font-mono text-[11px] text-ash uppercase">
                        Company / Organization Name *
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={100}
                        value={form.name}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, name: e.target.value }))
                        }
                        placeholder="e.g. Acme Robotics"
                        className="w-full rounded-xl border border-hairline bg-subtle px-3.5 py-2.5 text-sm text-silkscreen placeholder:text-ash/60 focus:border-copper focus:outline-none"
                      />
                    </div>

                    {/* Participant: Logo Upload (R2) or HTTPS URL */}
                    <div>
                      <label className="mb-1.5 block font-mono text-[11px] text-ash uppercase">
                        Organization Logo (PNG / JPEG / WebP)
                      </label>
                      <div className="flex items-center gap-3">
                        <ContributorLogo
                          name={form.name || "Org"}
                          logoUrl={form.logoUrl || undefined}
                          monogram={(form.name || "OR").slice(0, 2)}
                          accent={form.logoAccent}
                          variant={form.logoVariant}
                          size={48}
                        />
                        <div className="flex flex-1 flex-wrap items-center gap-2">
                          <label className="inline-flex cursor-pointer items-center rounded-full border border-hairline bg-carbon px-3.5 py-2 text-xs font-medium text-silkscreen transition-colors hover:border-copper/50 hover:text-copper">
                            <span>
                              {uploadingLogo ? "Uploading..." : "Upload logo"}
                            </span>
                            <input
                              type="file"
                              accept="image/png,image/jpeg,image/webp"
                              disabled={uploadingLogo}
                              onChange={handleLogoUpload}
                              className="sr-only"
                            />
                          </label>
                          {form.logoUrl && (
                            <button
                              type="button"
                              onClick={() =>
                                setForm((prev) => ({ ...prev, logoUrl: "" }))
                              }
                              className="rounded-full border border-hairline px-3 py-2 text-xs text-ash hover:text-thermal"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                      </div>
                      <input
                        type="text"
                        value={form.logoUrl}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, logoUrl: e.target.value }))
                        }
                        placeholder="Or paste https://... logo URL (optional)"
                        className="mt-2.5 w-full rounded-xl border border-hairline bg-subtle px-3.5 py-2 font-mono text-xs text-silkscreen placeholder:text-ash/60 focus:border-copper focus:outline-none"
                      />
                    </div>
                  </>
                ) : (
                  <>
                    {/* Core Team: Nickname ONLY */}
                    <div>
                      <label className="mb-1.5 block font-mono text-[11px] text-ash uppercase">
                        Nickname *
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={60}
                        value={form.nickname}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            nickname: e.target.value,
                            name: e.target.value,
                          }))
                        }
                        placeholder="e.g. noxon"
                        className="w-full rounded-xl border border-hairline bg-subtle px-3.5 py-2.5 text-sm text-silkscreen placeholder:text-ash/60 focus:border-copper focus:outline-none"
                      />
                    </div>

                    {/* Core Team: Area of Responsibility */}
                    <div>
                      <label className="mb-1.5 block font-mono text-[11px] text-ash uppercase">
                        Area of Responsibility *
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={120}
                        value={form.responsibility}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            responsibility: e.target.value,
                          }))
                        }
                        placeholder="e.g. Silicon Architecture, RTL & FPGA, High-Speed PCB"
                        className="w-full rounded-xl border border-hairline bg-subtle px-3.5 py-2.5 text-sm text-silkscreen placeholder:text-ash/60 focus:border-copper focus:outline-none"
                      />
                    </div>
                  </>
                )}

                {/* Shared Location Section */}
                <div className="space-y-3 rounded-2xl border border-hairline bg-subtle/50 p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-medium text-silkscreen uppercase">
                      Location
                    </span>
                    <select
                      aria-label="Quick city preset"
                      defaultValue=""
                      onChange={(e) => handleCityPresetChange(e.target.value)}
                      className="rounded-lg border border-hairline bg-carbon px-2.5 py-1 text-[11px] text-ash focus:border-copper focus:outline-none"
                    >
                      <option value="">Quick city preset...</option>
                      {CITY_PRESETS.map((preset) => (
                        <option
                          key={`${preset.city}__${preset.countryIsoNumeric}`}
                          value={`${preset.city}__${preset.countryIsoNumeric}`}
                        >
                          {preset.city}, {preset.country}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block font-mono text-[10px] text-ash uppercase">
                        Country *
                      </label>
                      <select
                        value={form.countryIsoNumeric}
                        onChange={(e) => handleCountryChange(e.target.value)}
                        className="w-full rounded-xl border border-hairline bg-carbon px-3 py-2 text-xs text-silkscreen focus:border-copper focus:outline-none"
                      >
                        {COUNTRY_CATALOG.map((c) => (
                          <option key={c.isoNumeric} value={c.isoNumeric}>
                            {c.name} ({c.alpha2})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block font-mono text-[10px] text-ash uppercase">
                        City *
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={80}
                        value={form.city}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, city: e.target.value }))
                        }
                        placeholder="City name"
                        className="w-full rounded-xl border border-hairline bg-carbon px-3 py-2 text-xs text-silkscreen focus:border-copper focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block font-mono text-[10px] text-ash uppercase">
                        Latitude
                      </label>
                      <input
                        type="number"
                        step="0.0001"
                        min="-90"
                        max="90"
                        required
                        value={form.lat}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, lat: e.target.value }))
                        }
                        className="w-full rounded-xl border border-hairline bg-carbon px-3 py-2 font-mono text-xs text-silkscreen focus:border-copper focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-mono text-[10px] text-ash uppercase">
                        Longitude
                      </label>
                      <input
                        type="number"
                        step="0.0001"
                        min="-180"
                        max="180"
                        required
                        value={form.lng}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, lng: e.target.value }))
                        }
                        className="w-full rounded-xl border border-hairline bg-carbon px-3 py-2 font-mono text-xs text-silkscreen focus:border-copper focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {contributorNotice && (
                  <div
                    role="status"
                    className={`rounded-xl border px-3.5 py-2.5 text-xs ${
                      contributorNotice.type === "ok"
                        ? "border-litho/30 bg-litho/10 text-litho"
                        : "border-thermal/30 bg-thermal/10 text-thermal"
                    }`}
                  >
                    {contributorNotice.text}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={savingContributor}
                  className="w-full rounded-full bg-copper px-5 py-3 text-sm font-medium text-white transition-all hover:brightness-110 disabled:opacity-55"
                >
                  {savingContributor
                    ? "Saving to storage..."
                    : editingId
                      ? "Save changes"
                      : form.group === "team"
                        ? "Add Core Team Member"
                        : "Add Participant Organization"}
                </button>
              </form>
            </section>

            {/* Right: Live Directory List */}
            <section className="soft-card rounded-3xl p-5 sm:p-6 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-4">
                <div>
                  <p className="font-mono text-[10px] tracking-[0.08em] text-ash uppercase">
                    Published Records
                  </p>
                  <h2 className="mt-0.5 text-base font-semibold text-silkscreen">
                    Live Contributors ({filteredContributors.length})
                  </h2>
                </div>

                <div className="inline-flex items-center rounded-full border border-hairline bg-subtle p-1">
                  {(["all", "participants", "team"] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setListFilter(tab)}
                      className={`rounded-full px-3 py-1 text-[11px] font-medium transition-all ${
                        listFilter === tab
                          ? "bg-carbon text-silkscreen shadow-xs"
                          : "text-ash hover:text-silkscreen"
                      }`}
                    >
                      {tab === "all"
                        ? "All"
                        : tab === "participants"
                          ? "Participants"
                          : "Core Team"}
                    </button>
                  ))}
                </div>
              </div>

              {filteredContributors.length === 0 ? (
                <div className="py-14 text-center">
                  <p className="text-sm font-medium text-silkscreen">
                    No records yet.
                  </p>
                  <p className="mt-1 text-xs text-ash">
                    Use the form on the left to add real participants or core team
                    members. Changes appear immediately on{" "}
                    <code className="font-mono text-silkscreen">
                      /contributors
                    </code>
                    .
                  </p>
                </div>
              ) : (
                <div className="mt-4 divide-y divide-hairline">
                  {filteredContributors.map((entry) => {
                    const isTeam = entry.group === "team";
                    const isEditing = editingId === entry.id;
                    const isConfirmingDelete = confirmDeleteId === entry.id;

                    return (
                      <div
                        key={entry.id}
                        className={`flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center ${
                          isEditing ? "rounded-xl bg-copper/6 px-3" : ""
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <ContributorLogo
                            name={isTeam ? entry.nickname || entry.name : entry.name}
                            logoUrl={isTeam ? undefined : entry.logoUrl}
                            monogram={entry.logoMonogram}
                            accent={entry.logoAccent}
                            variant={entry.logoVariant}
                            size={40}
                          />
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="truncate text-sm font-semibold text-silkscreen">
                                {isTeam
                                  ? entry.nickname || entry.name
                                  : entry.name}
                              </span>
                              <span
                                className={`rounded-full px-2 py-0.5 font-mono text-[10px] ${
                                  isTeam
                                    ? "bg-litho/12 text-litho"
                                    : "bg-copper/12 text-copper"
                                }`}
                              >
                                {isTeam ? "Core Team" : "Participant"}
                              </span>
                            </div>
                            <p className="mt-0.5 truncate text-xs text-ash">
                              {isTeam && entry.responsibility
                                ? `${entry.responsibility} · `
                                : ""}
                              {entry.city}, {entry.country}{" "}
                              <span className="font-mono text-[10px] opacity-70">
                                ({entry.lat}, {entry.lng})
                              </span>
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(entry.id);
                              setForm(entryToForm(entry));
                              setConfirmDeleteId(null);
                              setContributorNotice(null);
                            }}
                            className="rounded-full border border-hairline bg-subtle px-3 py-1.5 text-xs font-medium text-silkscreen hover:border-copper/40 hover:text-copper"
                          >
                            Edit
                          </button>

                          {isConfirmingDelete ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleDeleteContributor(entry.id)}
                                className="rounded-full bg-thermal px-3 py-1.5 text-xs font-medium text-white"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="rounded-full border border-hairline px-2.5 py-1.5 text-xs text-ash"
                              >
                                No
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(entry.id)}
                              className="rounded-full border border-hairline px-3 py-1.5 text-xs font-medium text-ash hover:border-thermal/40 hover:text-thermal"
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 2: LIVE TRAFFIC & ACTIVE IP ANALYTICS                         */}
        {/* ================================================================= */}
        {activeTab === "traffic" && (
          <div className="space-y-6">
            {/* Toolbar: Time Window + Auto-Refresh + Clear */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center rounded-full border border-hairline bg-subtle p-1">
                {(
                  [
                    { id: "5m", label: "Live 5m" },
                    { id: "1h", label: "1 Hour" },
                    { id: "24h", label: "24 Hours" },
                    { id: "all", label: "All" },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setTrafficWindow(item.id);
                      setSelectedTrafficCity(null);
                      loadTrafficData(item.id);
                    }}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                      trafficWindow === item.id
                        ? "bg-carbon text-silkscreen shadow-xs"
                        : "text-ash hover:text-silkscreen"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAutoRefreshTraffic((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[11px] ${
                    autoRefreshTraffic
                      ? "border-litho/35 bg-litho/10 text-litho"
                      : "border-hairline bg-subtle text-ash"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      autoRefreshTraffic
                        ? "bg-litho animate-status-blink"
                        : "bg-ash/60"
                    }`}
                  />
                  {autoRefreshTraffic ? "Live 10s poll" : "Polling paused"}
                </button>

                <button
                  type="button"
                  onClick={() => loadTrafficData(trafficWindow)}
                  disabled={trafficLoading}
                  className="rounded-full border border-hairline bg-carbon px-3.5 py-1.5 text-xs font-medium text-silkscreen hover:border-copper/40"
                >
                  {trafficLoading ? "Refreshing..." : "Refresh"}
                </button>

                {confirmClearTraffic ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleClearTraffic}
                      className="rounded-full bg-thermal px-3 py-1.5 text-xs font-medium text-white"
                    >
                      Confirm clear
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClearTraffic(false)}
                      className="rounded-full border border-hairline px-3 py-1.5 text-xs text-ash"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmClearTraffic(true)}
                    className="rounded-full border border-hairline bg-carbon px-3 py-1.5 text-xs text-ash hover:border-thermal/40 hover:text-thermal"
                  >
                    Clear logs
                  </button>
                )}
              </div>
            </div>

            {/* KPI Strip */}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <div className="soft-card rounded-2xl p-4 sm:p-5">
                <div className="flex items-center gap-2 font-mono text-[11px] text-ash uppercase">
                  <span className="h-2 w-2 rounded-full bg-litho animate-status-blink" />
                  Active IPs Now (5m)
                </div>
                <div className="mt-2 font-mono text-2xl font-semibold text-litho sm:text-3xl">
                  {traffic?.summary.activeIpsNow ?? 0}
                </div>
              </div>

              <div className="soft-card rounded-2xl p-4 sm:p-5">
                <div className="font-mono text-[11px] text-ash uppercase">
                  Unique IPs ({trafficWindow})
                </div>
                <div className="mt-2 font-mono text-2xl font-semibold text-silkscreen sm:text-3xl">
                  {traffic?.summary.uniqueIpsInWindow ?? 0}
                </div>
              </div>

              <div className="soft-card rounded-2xl p-4 sm:p-5">
                <div className="font-mono text-[11px] text-ash uppercase">
                  Pageviews ({trafficWindow})
                </div>
                <div className="mt-2 font-mono text-2xl font-semibold text-copper sm:text-3xl">
                  {traffic?.summary.totalViewsInWindow ?? 0}
                </div>
              </div>

              <div className="soft-card rounded-2xl p-4 sm:p-5">
                <div className="font-mono text-[11px] text-ash uppercase">
                  Geo Reach
                </div>
                <div className="mt-2 font-mono text-2xl font-semibold text-silkscreen sm:text-3xl">
                  {traffic?.summary.countriesCount ?? 0}
                  <span className="ml-1.5 text-xs font-normal text-ash">
                    countries · {traffic?.summary.citiesCount ?? 0} cities
                  </span>
                </div>
              </div>
            </div>

            {/* Circular Live Traffic Map + Top Countries / Top Paths */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
              <div className="lg:col-span-7">
                <CircularWorldMap
                  clusters={traffic?.cityClusters ?? []}
                  countryDensity={traffic?.countryDensity ?? {}}
                  selectedCityKey={selectedTrafficCity}
                  onSelectCity={setSelectedTrafficCity}
                  accentMode="traffic"
                  unitLabel={{ singular: "unique IP", plural: "unique IPs" }}
                />
              </div>

              <div className="space-y-6 lg:col-span-5">
                {/* Top Countries */}
                <section className="soft-card rounded-3xl p-5">
                  <p className="font-mono text-[10px] tracking-[0.08em] text-ash uppercase">
                    Geographic Distribution
                  </p>
                  <h2 className="mt-0.5 text-base font-semibold text-silkscreen">
                    Top Countries
                  </h2>
                  <div className="mt-3.5 space-y-2.5">
                    {(traffic?.topCountries ?? []).length === 0 ? (
                      <p className="py-4 text-xs text-ash">
                        No traffic recorded in this time window yet.
                      </p>
                    ) : (
                      traffic!.topCountries.map((c) => {
                        const maxIps = traffic!.topCountries[0]?.uniqueIps || 1;
                        const pct = Math.max(
                          10,
                          Math.round((c.uniqueIps / maxIps) * 100)
                        );
                        return (
                          <div key={`${c.alpha2}-${c.country}`}>
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-medium text-silkscreen">
                                {c.country}{" "}
                                <span className="font-mono text-[10px] text-ash">
                                  {c.alpha2}
                                </span>
                              </span>
                              <span className="font-mono text-[11px] text-ash">
                                {c.uniqueIps} IP · {c.hits} hits
                              </span>
                            </div>
                            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-hairline">
                              <div
                                className="h-full rounded-full bg-copper"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </section>

                {/* Top Pages */}
                <section className="soft-card rounded-3xl p-5">
                  <p className="font-mono text-[10px] tracking-[0.08em] text-ash uppercase">
                    Route Telemetry
                  </p>
                  <h2 className="mt-0.5 text-base font-semibold text-silkscreen">
                    Top Visited Routes
                  </h2>
                  <div className="mt-3.5 divide-y divide-hairline">
                    {(traffic?.topPaths ?? []).length === 0 ? (
                      <p className="py-4 text-xs text-ash">
                        No route views in this window.
                      </p>
                    ) : (
                      traffic!.topPaths.map((p) => (
                        <div
                          key={p.path}
                          className="flex items-center justify-between py-2 text-xs"
                        >
                          <span className="truncate font-mono text-silkscreen">
                            {p.path}
                          </span>
                          <span className="shrink-0 font-mono text-[11px] text-ash">
                            {p.views} views · {p.uniqueIps} IPs
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </section>
              </div>
            </div>

            {/* Active & Recent IP Addresses Table */}
            <section className="soft-card overflow-hidden rounded-3xl p-5 sm:p-6">
              <div className="flex flex-col justify-between gap-3 border-b border-hairline pb-4 md:flex-row md:items-center">
                <div>
                  <p className="font-mono text-[10px] tracking-[0.08em] text-ash uppercase">
                    Live Connection Feed
                  </p>
                  <h2 className="mt-0.5 text-base font-semibold text-silkscreen">
                    IP Addresses &amp; Locations ({filteredIpRecords.length})
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveOnlyFilter((prev) => !prev)}
                    className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                      activeOnlyFilter
                        ? "border-litho/40 bg-litho/12 text-litho"
                        : "border-hairline bg-subtle text-ash hover:text-silkscreen"
                    }`}
                  >
                    Active now only
                  </button>
                  {selectedTrafficCity && (
                    <button
                      type="button"
                      onClick={() => setSelectedTrafficCity(null)}
                      className="rounded-full border border-hairline bg-subtle px-3 py-1.5 font-mono text-[11px] text-ash hover:text-silkscreen"
                    >
                      Clear city filter
                    </button>
                  )}
                  <input
                    type="search"
                    value={trafficSearch}
                    onChange={(e) => setTrafficSearch(e.target.value)}
                    placeholder="Search IP, city, country, route..."
                    className="w-full rounded-full border border-hairline bg-subtle px-3.5 py-1.5 text-xs text-silkscreen placeholder:text-ash/60 focus:border-copper focus:outline-none sm:w-64"
                  />
                </div>
              </div>

              {filteredIpRecords.length === 0 ? (
                <p className="py-10 text-center text-xs text-ash">
                  No visitor IP records match the current filter. Visit any public
                  page to generate real traffic telemetry.
                </p>
              ) : (
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full min-w-[740px] text-left text-xs">
                    <thead>
                      <tr className="border-b border-hairline font-mono text-[10px] text-ash uppercase">
                        <th className="py-2.5 pr-4">Status</th>
                        <th className="py-2.5 pr-4">IP Address</th>
                        <th className="py-2.5 pr-4">Location</th>
                        <th className="py-2.5 pr-4">Last Path</th>
                        <th className="py-2.5 pr-4">Hits</th>
                        <th className="py-2.5 pr-4">Client</th>
                        <th className="py-2.5 text-right">Last Seen</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-hairline">
                      {filteredIpRecords.map((rec) => (
                        <tr key={rec.ip} className="hover:bg-subtle/40">
                          <td className="py-3 pr-4">
                            {rec.isActiveNow ? (
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-litho/12 px-2 py-0.5 font-mono text-[10px] font-medium text-litho">
                                <span className="h-1.5 w-1.5 rounded-full bg-litho animate-status-blink" />
                                ACTIVE
                              </span>
                            ) : (
                              <span className="inline-flex items-center rounded-full bg-subtle px-2 py-0.5 font-mono text-[10px] text-ash">
                                RECENT
                              </span>
                            )}
                          </td>
                          <td className="py-3 pr-4 font-mono font-medium text-silkscreen">
                            {rec.ip}
                          </td>
                          <td className="py-3 pr-4">
                            <div className="font-medium text-silkscreen">
                              {rec.city}, {rec.country}
                            </div>
                            {rec.lat !== null && rec.lng !== null && (
                              <div className="font-mono text-[10px] text-ash">
                                {rec.lat.toFixed(2)}°, {rec.lng.toFixed(2)}°
                              </div>
                            )}
                          </td>
                          <td className="py-3 pr-4 font-mono text-silkscreen">
                            {rec.lastPath}
                          </td>
                          <td className="py-3 pr-4 font-mono text-silkscreen">
                            {rec.hits}
                          </td>
                          <td className="py-3 pr-4 text-ash">
                            {rec.userAgentSummary}
                          </td>
                          <td className="py-3 text-right font-mono text-ash">
                            {formatRelativeTime(rec.lastSeen)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        )}

        {/* Compact Security Audit Footer Strip */}
        {securityEvents.length > 0 && (
          <section className="mt-8 rounded-2xl border border-hairline bg-subtle/40 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] tracking-[0.08em] text-ash uppercase">
                Recent Admin Security Audit ({securityEvents.length})
              </span>
              <span className="font-mono text-[10px] text-ash">
                CSRF · Rate-Limit · HttpOnly HMAC
              </span>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {securityEvents.slice(0, 6).map((ev, idx) => (
                <span
                  key={`${ev.timestamp}-${idx}`}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] ${
                    ev.outcome === "ok"
                      ? "border-hairline bg-carbon text-ash"
                      : "border-thermal/35 bg-thermal/10 text-thermal"
                  }`}
                >
                  <span>{ev.action}</span>
                  <span className="opacity-65">· {ev.ip}</span>
                </span>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
