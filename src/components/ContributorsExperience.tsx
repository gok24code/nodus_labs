"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  buildCityClusters,
  buildCountryDensityMap,
  type ContributorEntry,
} from "@/lib/contributors";
import { CircularWorldMap, type MapViewMode } from "./CircularWorldMap";
import { ContributorLogo } from "./ContributorLogo";
import { useLanguage } from "./LanguageProvider";

type FilterGroup = "all" | "participants" | "team";

interface ContributorsExperienceProps {
  initialContributors: ContributorEntry[];
}

export function ContributorsExperience({
  initialContributors,
}: ContributorsExperienceProps) {
  const { t } = useLanguage();
  const c = t.contributors;

  const [groupFilter, setGroupFilter] = useState<FilterGroup>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCityKey, setSelectedCityKey] = useState<string | null>(null);
  const [mapViewMode, setMapViewMode] = useState<MapViewMode>("global");

  const mapSectionRef = useRef<HTMLDivElement | null>(null);

  const counts = useMemo(() => {
    const participants = initialContributors.filter(
      (item) => item.group === "participants"
    ).length;
    const team = initialContributors.filter(
      (item) => item.group === "team"
    ).length;
    const cities = new Set(
      initialContributors.map((item) => `${item.city}__${item.countryIsoNumeric}`)
    ).size;
    const countries = new Set(
      initialContributors.map((item) => item.countryIsoNumeric)
    ).size;
    return {
      total: initialContributors.length,
      participants,
      team,
      cities,
      countries,
    };
  }, [initialContributors]);

  const groupFiltered = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    return initialContributors.filter((entry) => {
      if (groupFilter !== "all" && entry.group !== groupFilter) return false;
      if (!normalizedQuery) return true;
      const haystack = `${entry.name} ${entry.nickname ?? ""} ${
        entry.responsibility ?? ""
      } ${entry.city} ${entry.country}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [initialContributors, groupFilter, searchQuery]);

  const cityClusters = useMemo(
    () => buildCityClusters(groupFiltered),
    [groupFiltered]
  );

  const countryDensity = useMemo(
    () => buildCountryDensityMap(groupFiltered),
    [groupFiltered]
  );

  const effectiveSelectedCityKey = useMemo(() => {
    if (!selectedCityKey) return null;
    return cityClusters.some((c) => c.key === selectedCityKey)
      ? selectedCityKey
      : null;
  }, [cityClusters, selectedCityKey]);

  const activeCluster = useMemo(() => {
    if (!effectiveSelectedCityKey) return null;
    return (
      cityClusters.find((c) => c.key === effectiveSelectedCityKey) ?? null
    );
  }, [cityClusters, effectiveSelectedCityKey]);

  const visibleCards = useMemo(() => {
    if (!effectiveSelectedCityKey) return groupFiltered;
    return groupFiltered.filter(
      (entry) =>
        `${entry.city}__${entry.countryIsoNumeric}` === effectiveSelectedCityKey
    );
  }, [groupFiltered, effectiveSelectedCityKey]);

  const handleFocusCityFromCard = (entry: ContributorEntry) => {
    const key = `${entry.city}__${entry.countryIsoNumeric}`;
    setSelectedCityKey(key);
    setMapViewMode("detailed");
    mapSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    });
  };

  return (
    <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-8 sm:pb-24">
      {/* Telemetry Strip */}
      <div className="mb-8 flex flex-col justify-between gap-4 border-y border-hairline py-5 sm:flex-row sm:items-center">
        <div className="grid grid-cols-2 gap-6 sm:flex sm:flex-wrap sm:items-center sm:gap-10">
          <div>
            <div className="font-mono text-[11px] text-ash uppercase">
              {c.totalNetwork}
            </div>
            <div className="mt-0.5 font-mono text-xl font-semibold text-silkscreen">
              {counts.total}
            </div>
          </div>
          <div>
            <div className="font-mono text-[11px] text-ash uppercase">
              {c.participants}
            </div>
            <div className="mt-0.5 font-mono text-xl font-semibold text-copper">
              {counts.participants}
            </div>
          </div>
          <div>
            <div className="font-mono text-[11px] text-ash uppercase">
              {c.coreTeam}
            </div>
            <div className="mt-0.5 font-mono text-xl font-semibold text-litho">
              {counts.team}
            </div>
          </div>
          <div>
            <div className="font-mono text-[11px] text-ash uppercase">
              {c.footprint}
            </div>
            <div className="mt-0.5 font-mono text-xl font-semibold text-silkscreen">
              {counts.cities}{" "}
              <span className="text-xs font-normal text-ash">
                {c.citiesLabel} · {counts.countries} {c.countriesLabel}
              </span>
            </div>
          </div>
        </div>

        <Link
          href="/#contact"
          className="inline-flex w-fit items-center gap-1.5 rounded-full border border-hairline bg-carbon px-4 py-2 text-xs font-medium text-silkscreen transition-colors hover:border-copper/40 hover:text-copper"
        >
          <span>{c.joinNetworkCta}</span>
          <span aria-hidden="true">→</span>
        </Link>
      </div>

      {/* Filter Tabs + Search Input */}
      <div className="mb-6 flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <div
          role="tablist"
          aria-label="Filter contributors by group"
          className="inline-flex w-fit items-center rounded-full border border-hairline bg-subtle p-1"
        >
          {(
            [
              { id: "all", label: c.allNetwork, count: counts.total },
              {
                id: "participants",
                label: c.participants,
                count: counts.participants,
              },
              { id: "team", label: c.coreTeam, count: counts.team },
            ] as const
          ).map((tab) => {
            const active = groupFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setGroupFilter(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                  active
                    ? "bg-carbon text-silkscreen shadow-xs"
                    : "text-ash hover:text-silkscreen"
                }`}
              >
                <span>{tab.label}</span>
                <span className="font-mono text-[11px] opacity-70">
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-72">
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder={c.searchPlaceholder}
            aria-label="Search contributors"
            className="w-full rounded-full border border-hairline bg-carbon px-4 py-2 text-xs text-silkscreen placeholder:text-ash/70 focus:border-copper focus:outline-none"
          />
        </div>
      </div>

      {/* Main Split Stage: Circular Global Map + City Density Directory */}
      <div
        ref={mapSectionRef}
        className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start"
      >
        <div className="lg:col-span-7">
          <CircularWorldMap
            clusters={cityClusters}
            countryDensity={countryDensity}
            selectedCityKey={effectiveSelectedCityKey}
            onSelectCity={setSelectedCityKey}
            accentMode={groupFilter}
            viewMode={mapViewMode}
            onViewModeChange={setMapViewMode}
            viewLabels={{
              global: c.globalView,
              detailed: c.detailedView,
            }}
          />
        </div>

        {/* Right Column: City Density Breakdown */}
        <aside className="soft-card rounded-3xl p-5 sm:p-6 lg:col-span-5">
          <div className="flex items-center justify-between gap-2 border-b border-hairline pb-3.5">
            <div>
              <p className="font-mono text-[11px] tracking-[0.06em] text-ash uppercase">
                {activeCluster ? c.focusedHub : c.regionalDensity}
              </p>
              <h2 className="mt-0.5 text-base font-semibold text-silkscreen">
                {activeCluster
                  ? `${activeCluster.city}, ${activeCluster.country}`
                  : c.activeCityHubs}
              </h2>
            </div>
            {activeCluster && (
              <div className="flex items-center gap-1.5">
                {mapViewMode === "global" && (
                  <button
                    type="button"
                    onClick={() => setMapViewMode("detailed")}
                    className="rounded-full border border-copper/40 bg-copper/10 px-3 py-1 font-mono text-[11px] text-copper transition-colors hover:bg-copper/15"
                  >
                    {c.zoomToCity}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedCityKey(null)}
                  className="rounded-full border border-hairline bg-subtle px-3 py-1 font-mono text-[11px] text-ash transition-colors hover:text-silkscreen"
                >
                  {c.allCities}
                </button>
              </div>
            )}
          </div>

          <div className="mt-4 space-y-2">
            {cityClusters.length === 0 ? (
              <p className="py-8 text-center text-xs leading-relaxed text-ash">
                {initialContributors.length === 0
                  ? "Verified hubs will appear on the globe as participants and core team members are published."
                  : "No locations match the current filter."}
              </p>
            ) : (
              cityClusters.map((cluster) => {
                const isSelected = effectiveSelectedCityKey === cluster.key;
                const maxCount = cityClusters[0]?.count ?? 1;
                const barWidth = Math.max(
                  12,
                  Math.round((cluster.count / maxCount) * 100)
                );

                return (
                  <button
                    key={cluster.key}
                    type="button"
                    onClick={() =>
                      setSelectedCityKey(isSelected ? null : cluster.key)
                    }
                    className={`w-full rounded-2xl border p-3 text-left transition-all ${
                      isSelected
                        ? "border-copper/50 bg-copper/8"
                        : "border-hairline bg-subtle/60 hover:border-copper/30 hover:bg-subtle"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-sm font-medium text-silkscreen">
                          {cluster.city}
                        </span>
                        <span className="ml-1.5 text-xs text-ash">
                          {cluster.country}
                        </span>
                      </div>
                      <span className="shrink-0 rounded-full border border-hairline bg-carbon px-2 py-0.5 font-mono text-[11px] font-medium text-silkscreen">
                        {cluster.count}
                      </span>
                    </div>

                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-hairline/70">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          groupFilter === "team" ? "bg-litho" : "bg-copper"
                        }`}
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>
                  </button>
                );
              })
            )}
          </div>

          <p className="mt-4 border-t border-hairline pt-3.5 text-[11px] leading-relaxed text-ash">
            {c.mapHint}
          </p>
        </aside>
      </div>

      {/* Contributor Cards Directory */}
      <div className="mt-10 sm:mt-12">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono text-[11px] tracking-[0.08em] text-ash uppercase">
              {c.verifiedDirectory}
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold tracking-[-0.025em] text-silkscreen">
              {activeCluster
                ? `${activeCluster.city} (${visibleCards.length})`
                : `${c.globalRoster} (${visibleCards.length})`}
            </h2>
          </div>

          {(effectiveSelectedCityKey || searchQuery || groupFilter !== "all") && (
            <button
              type="button"
              onClick={() => {
                setSelectedCityKey(null);
                setSearchQuery("");
                setGroupFilter("all");
              }}
              className="rounded-full border border-hairline bg-subtle px-3.5 py-1.5 text-xs font-medium text-ash transition-colors hover:text-silkscreen"
            >
              {c.resetFilters}
            </button>
          )}
        </div>

        {visibleCards.length === 0 ? (
          <div className="soft-card rounded-3xl px-6 py-12 text-center">
            <p className="text-sm font-medium text-silkscreen">
              {initialContributors.length === 0 ? c.emptyTitle : c.noMatchTitle}
            </p>
            <p className="mt-1.5 text-xs text-ash">
              {initialContributors.length === 0 ? c.emptySub : c.noMatchSub}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {visibleCards.map((entry) => {
              const isTeam = entry.group === "team";
              const cityKey = `${entry.city}__${entry.countryIsoNumeric}`;
              const isFocused = effectiveSelectedCityKey === cityKey;

              return (
                <article
                  key={entry.id}
                  className={`soft-card soft-card-interactive flex flex-col justify-between rounded-2xl p-5 ${
                    isFocused ? "border-copper/45" : ""
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <ContributorLogo
                          name={isTeam ? entry.nickname || entry.name : entry.name}
                          logoUrl={isTeam ? undefined : entry.logoUrl}
                          monogram={entry.logoMonogram}
                          accent={entry.logoAccent}
                          variant={entry.logoVariant}
                          size={44}
                        />
                        <div className="min-w-0">
                          <h3 className="truncate text-sm font-semibold text-silkscreen">
                            {isTeam ? entry.nickname || entry.name : entry.name}
                          </h3>
                          <p className="truncate text-xs text-ash">
                            {isTeam
                              ? entry.responsibility || "Nodus Labs Core"
                              : "Participant Organization"}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-medium ${
                          isTeam
                            ? "bg-litho/12 text-litho"
                            : "bg-copper/12 text-copper"
                        }`}
                      >
                        {isTeam ? "Core Team" : "Participant"}
                      </span>
                    </div>

                    {isTeam && entry.responsibility && (
                      <div className="mt-3.5">
                        <span className="inline-block rounded-md border border-hairline bg-subtle px-2.5 py-1 text-xs font-medium text-silkscreen">
                          {entry.responsibility}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-hairline pt-3">
                    <span className="font-mono text-[11px] text-ash">
                      {entry.city}, {entry.country}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleFocusCityFromCard(entry)}
                      className="font-mono text-[11px] font-medium text-copper transition-opacity hover:opacity-75"
                    >
                      {c.locate}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
