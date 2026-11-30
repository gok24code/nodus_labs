"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { geoDistance, geoGraticule10, geoOrthographic, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import type { Feature, FeatureCollection, Geometry } from "geojson";
import worldAtlasCountries from "world-atlas/countries-110m.json";
import type { MapDensityCluster } from "@/lib/contributors";

const MAP_SIZE = 640;
const CENTER = MAP_SIZE / 2;
const GLOBE_RADIUS = 266;

interface RegionPreset {
  id: string;
  label: string;
  rotation: [number, number, number];
}

const REGION_PRESETS: RegionPreset[] = [
  { id: "emea", label: "Türkiye & Europe", rotation: [-24, -40, 0] },
  { id: "americas", label: "North America", rotation: [104, -36, 0] },
  { id: "asia", label: "Asia-Pacific", rotation: [-128, -32, 0] },
];

const HQ_COORDS: [number, number] = [28.9784, 41.0082];

interface CountryFeatureProperties {
  name?: string;
}

type CountryFeature = Feature<Geometry, CountryFeatureProperties> & {
  id?: string | number;
};

interface CircularWorldMapProps {
  clusters: MapDensityCluster[];
  countryDensity: Record<string, number>;
  selectedCityKey: string | null;
  onSelectCity: (cityKey: string | null) => void;
  accentMode: "all" | "participants" | "team" | "traffic";
  unitLabel?: { singular: string; plural: string };
}

function normalizeLonDelta(from: number, to: number): number {
  let diff = ((to - from + 540) % 360) - 180;
  if (diff < -180) diff += 360;
  return diff;
}

function clampLatitudeRotation(phi: number): number {
  return Math.max(-68, Math.min(68, phi));
}

function getDensityFillOpacity(count: number, maxCount: number): number {
  if (count <= 0) return 0;
  if (maxCount <= 1) return 0.48;
  const ratio = count / maxCount;
  if (ratio >= 0.72) return 0.72;
  if (ratio >= 0.4) return 0.5;
  if (ratio >= 0.2) return 0.34;
  return 0.22;
}

export function CircularWorldMap({
  clusters,
  countryDensity,
  selectedCityKey,
  onSelectCity,
  accentMode,
  unitLabel = { singular: "contributor", plural: "contributors" },
}: CircularWorldMapProps) {
  const [rotation, setRotation] = useState<[number, number, number]>([-24, -40, 0]);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [hoveredClusterKey, setHoveredClusterKey] = useState<string | null>(null);
  const [hoveredCountryName, setHoveredCountryName] = useState<string | null>(null);
  const [hoveredCountryCount, setHoveredCountryCount] = useState<number>(0);

  const rotationRef = useRef<[number, number, number]>(rotation);
  rotationRef.current = rotation;

  const dragStateRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    startRotation: [number, number, number];
    moved: boolean;
  } | null>(null);

  const animFrameRef = useRef<number | null>(null);

  const countries = useMemo<CountryFeature[]>(() => {
    const topology = worldAtlasCountries as unknown as Topology<{
      countries: GeometryCollection<CountryFeatureProperties>;
    }>;
    const fc = feature(
      topology,
      topology.objects.countries
    ) as unknown as FeatureCollection<Geometry, CountryFeatureProperties>;
    return (fc.features ?? []) as CountryFeature[];
  }, []);

  const graticule = useMemo(() => geoGraticule10(), []);

  const maxCountryCount = useMemo(() => {
    const vals = Object.values(countryDensity);
    return vals.length > 0 ? Math.max(...vals) : 1;
  }, [countryDensity]);

  const maxCityCount = useMemo(() => {
    if (clusters.length === 0) return 1;
    return Math.max(...clusters.map((c) => c.count));
  }, [clusters]);

  const accentColorVar =
    accentMode === "team"
      ? "var(--color-litho-ice)"
      : "var(--color-copper-trace)";

  const cancelFocusAnimation = useCallback(() => {
    if (animFrameRef.current !== null) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
  }, []);

  const animateToRotation = useCallback(
    (target: [number, number, number]) => {
      cancelFocusAnimation();
      const start = rotationRef.current;
      const deltaLon = normalizeLonDelta(start[0], target[0]);
      const deltaLat = clampLatitudeRotation(target[1]) - start[1];
      const duration = 680;
      const startTime = performance.now();

      const step = (now: number) => {
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const next: [number, number, number] = [
          start[0] + deltaLon * eased,
          clampLatitudeRotation(start[1] + deltaLat * eased),
          0,
        ];
        setRotation(next);
        if (t < 1) {
          animFrameRef.current = requestAnimationFrame(step);
        } else {
          animFrameRef.current = null;
        }
      };

      animFrameRef.current = requestAnimationFrame(step);
    },
    [cancelFocusAnimation]
  );

  // Smoothly focus selected city whenever it changes from list or map click
  useEffect(() => {
    if (!selectedCityKey) return;
    const targetCluster = clusters.find((c) => c.key === selectedCityKey);
    if (!targetCluster) return;
    setAutoRotate(false);
    animateToRotation([
      -targetCluster.lng,
      clampLatitudeRotation(-targetCluster.lat * 0.85),
      0,
    ]);
  }, [selectedCityKey, clusters, animateToRotation]);

  // Subtle ambient rotation when idle (respects prefers-reduced-motion)
  useEffect(() => {
    if (!autoRotate || isDragging || hoveredClusterKey) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(64, now - lastTime);
      lastTime = now;
      setRotation(([lon, lat, roll]) => [
        ((lon - dt * 0.0042 + 180) % 360) - 180,
        lat,
        roll,
      ]);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [autoRotate, isDragging, hoveredClusterKey]);

  useEffect(() => {
    return () => cancelFocusAnimation();
  }, [cancelFocusAnimation]);

  const projection = useMemo(() => {
    return geoOrthographic()
      .scale(GLOBE_RADIUS)
      .translate([CENTER, CENTER])
      .clipAngle(90)
      .precision(0.4)
      .rotate(rotation);
  }, [rotation]);

  const pathGenerator = useMemo(() => geoPath(projection), [projection]);

  const graticulePath = useMemo(
    () => pathGenerator(graticule) ?? "",
    [pathGenerator, graticule]
  );

  const centerCoords: [number, number] = useMemo(
    () => [-rotation[0], -rotation[1]],
    [rotation]
  );

  const visibleClusters = useMemo(() => {
    return clusters
      .map((cluster) => {
        const coords: [number, number] = [cluster.lng, cluster.lat];
        const angularDist = geoDistance(coords, centerCoords);
        if (angularDist > Math.PI / 2 - 0.04) return null;
        const projected = projection(coords);
        if (!projected) return null;
        return {
          cluster,
          x: projected[0],
          y: projected[1],
          depthFade: Math.max(0.45, Math.cos(angularDist)),
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
  }, [clusters, centerCoords, projection]);

  const connectionArcs = useMemo(() => {
    const hqDist = geoDistance(HQ_COORDS, centerCoords);
    if (hqDist > Math.PI / 2 + 0.35) return [];
    return clusters
      .filter((c) => !(c.city === "İstanbul" && c.countryIsoNumeric === "792"))
      .map((cluster) => {
        const lineString: GeoJSON.LineString = {
          type: "LineString",
          coordinates: [HQ_COORDS, [cluster.lng, cluster.lat]],
        };
        const d = pathGenerator(lineString);
        return d ? { key: cluster.key, d } : null;
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
  }, [clusters, centerCoords, pathGenerator]);

  const activeCluster = useMemo(() => {
    const key = hoveredClusterKey ?? selectedCityKey;
    if (!key) return null;
    return clusters.find((c) => c.key === key) ?? null;
  }, [clusters, hoveredClusterKey, selectedCityKey]);

  const handlePointerDown = (event: React.PointerEvent<SVGSVGElement>) => {
    // Allow button clicks inside SVG markers to trigger cleanly
    if ((event.target as HTMLElement).closest("[data-city-marker='true']")) {
      return;
    }
    cancelFocusAnimation();
    setAutoRotate(false);
    setIsDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
    dragStateRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startRotation: rotationRef.current,
      moved: false,
    };
  };

  const handlePointerMove = (event: React.PointerEvent<SVGSVGElement>) => {
    const drag = dragStateRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
      drag.moved = true;
    }
    const sensitivity = 0.34;
    setRotation([
      drag.startRotation[0] + dx * sensitivity,
      clampLatitudeRotation(drag.startRotation[1] - dy * sensitivity),
      0,
    ]);
  };

  const handlePointerUp = (event: React.PointerEvent<SVGSVGElement>) => {
    const drag = dragStateRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    dragStateRef.current = null;
    setIsDragging(false);
  };

  const tickMarks = useMemo(() => {
    return Array.from({ length: 72 }, (_, idx) => {
      const angle = (idx * 5 * Math.PI) / 180;
      const major = idx % 6 === 0;
      const rOuter = GLOBE_RADIUS + 18;
      const rInner = major ? GLOBE_RADIUS + 9 : GLOBE_RADIUS + 13;
      return {
        idx,
        major,
        x1: CENTER + Math.cos(angle) * rInner,
        y1: CENTER + Math.sin(angle) * rInner,
        x2: CENTER + Math.cos(angle) * rOuter,
        y2: CENTER + Math.sin(angle) * rOuter,
      };
    });
  }, []);

  return (
    <div className="soft-card relative overflow-hidden rounded-3xl p-4 sm:p-6">
      {/* Top Map Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-hairline pb-3.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {REGION_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                setAutoRotate(false);
                onSelectCity(null);
                animateToRotation(preset.rotation);
              }}
              className="rounded-full border border-hairline bg-subtle px-3 py-1.5 text-[11px] font-medium text-ash transition-colors hover:border-copper/40 hover:text-silkscreen"
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setAutoRotate((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[11px] transition-colors ${
              autoRotate
                ? "border-copper/40 bg-copper/10 text-copper"
                : "border-hairline bg-subtle text-ash hover:text-silkscreen"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                autoRotate ? "bg-copper animate-status-blink" : "bg-ash/60"
              }`}
              aria-hidden="true"
            />
            {autoRotate ? "Auto-orbit" : "Orbit paused"}
          </button>
          {selectedCityKey && (
            <button
              type="button"
              onClick={() => onSelectCity(null)}
              className="rounded-full border border-hairline bg-carbon px-2.5 py-1.5 font-mono text-[11px] text-ash transition-colors hover:text-silkscreen"
            >
              Clear focus
            </button>
          )}
        </div>
      </div>

      {/* Circular World Map Viewport */}
      <div className="relative mx-auto my-3 flex aspect-square w-full max-w-[560px] items-center justify-center select-none">
        <svg
          viewBox={`0 0 ${MAP_SIZE} ${MAP_SIZE}`}
          role="img"
          aria-label="Interactive circular global map showing Nodus Labs contributors density"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={`h-full w-full touch-none ${
            isDragging ? "cursor-grabbing" : "cursor-grab"
          }`}
        >
          <defs>
            <clipPath id="nodus-globe-clip">
              <circle cx={CENTER} cy={CENTER} r={GLOBE_RADIUS} />
            </clipPath>
            <radialGradient id="nodus-ocean-grad" cx="38%" cy="32%" r="72%">
              <stop offset="0%" stopColor="var(--cad-panel)" />
              <stop offset="68%" stopColor="var(--cad-surface)" />
              <stop offset="100%" stopColor="var(--cad-subpanel)" />
            </radialGradient>
            <radialGradient id="nodus-rim-vignette" cx="50%" cy="50%" r="50%">
              <stop offset="82%" stopColor="transparent" />
              <stop offset="100%" stopColor="var(--cad-stroke)" />
            </radialGradient>
          </defs>

          {/* Outer Precision Compass Bezel */}
          <circle
            cx={CENTER}
            cy={CENTER}
            r={GLOBE_RADIUS + 20}
            fill="none"
            stroke="var(--cad-stroke)"
            strokeWidth="1"
            strokeDasharray="3 5"
          />
          <circle
            cx={CENTER}
            cy={CENTER}
            r={GLOBE_RADIUS + 6}
            fill="none"
            stroke="var(--cad-stroke)"
            strokeWidth="0.75"
          />
          <g>
            {tickMarks.map((tick) => (
              <line
                key={tick.idx}
                x1={tick.x1}
                y1={tick.y1}
                x2={tick.x2}
                y2={tick.y2}
                stroke={tick.major ? "var(--cad-stroke-strong)" : "var(--cad-stroke)"}
                strokeWidth={tick.major ? 1.1 : 0.75}
              />
            ))}
          </g>

          {/* Globe Sphere Base */}
          <circle
            cx={CENTER}
            cy={CENTER}
            r={GLOBE_RADIUS}
            fill="url(#nodus-ocean-grad)"
            stroke="var(--cad-stroke-strong)"
            strokeWidth="1.2"
          />

          {/* Clipped Geography, Density Choropleth & City Clusters */}
          <g clipPath="url(#nodus-globe-clip)">
            {/* Subtle Latitude / Longitude Graticule */}
            <path
              d={graticulePath}
              fill="none"
              stroke="var(--cad-grid-line)"
              strokeWidth="0.9"
            />

            {/* Countries with Choropleth Density Shading */}
            <g>
              {countries.map((country, idx) => {
                const iso = String(country.id ?? idx).padStart(3, "0");
                const count = countryDensity[iso] ?? 0;
                const d = pathGenerator(country);
                if (!d) return null;
                const opacity = getDensityFillOpacity(count, maxCountryCount);
                const countryName = country.properties?.name ?? "";

                return (
                  <g
                    key={iso}
                    onMouseEnter={() => {
                      if (countryName) {
                        setHoveredCountryName(countryName);
                        setHoveredCountryCount(count);
                      }
                    }}
                    onMouseLeave={() => {
                      setHoveredCountryName(null);
                      setHoveredCountryCount(0);
                    }}
                  >
                    <path
                      d={d}
                      fill="var(--cad-subpanel)"
                      stroke="var(--cad-stroke)"
                      strokeWidth="0.65"
                      className="transition-colors duration-200"
                    />
                    {count > 0 && (
                      <path
                        d={d}
                        fill={accentColorVar}
                        fillOpacity={opacity}
                        stroke={accentColorVar}
                        strokeOpacity={0.55}
                        strokeWidth="0.95"
                      />
                    )}
                  </g>
                );
              })}
            </g>

            {/* Subtle Telemetry Geodesic Arcs from HQ */}
            <g pointerEvents="none">
              {connectionArcs.map((arc) => (
                <path
                  key={arc.key}
                  d={arc.d}
                  fill="none"
                  stroke={accentColorVar}
                  strokeOpacity={0.32}
                  strokeWidth="1.15"
                  strokeDasharray="3 4"
                />
              ))}
            </g>

            {/* Rim Atmospheric Hairline Vignette */}
            <circle
              cx={CENTER}
              cy={CENTER}
              r={GLOBE_RADIUS}
              fill="url(#nodus-rim-vignette)"
              pointerEvents="none"
            />

            {/* City Density Cluster Pins */}
            <g>
              {visibleClusters.map(({ cluster, x, y, depthFade }) => {
                const isSelected = selectedCityKey === cluster.key;
                const isHovered = hoveredClusterKey === cluster.key;
                const normalized = Math.sqrt(cluster.count / maxCityCount);
                const radius = 8 + normalized * 10;

                return (
                  <g
                    key={cluster.key}
                    data-city-marker="true"
                    transform={`translate(${x}, ${y})`}
                    role="button"
                    tabIndex={0}
                    aria-label={`${cluster.city}, ${cluster.country}: ${cluster.count} ${
                      cluster.count === 1 ? "contributor" : "contributors"
                    }`}
                    onClick={(event) => {
                      event.stopPropagation();
                      onSelectCity(isSelected ? null : cluster.key);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        onSelectCity(isSelected ? null : cluster.key);
                      }
                    }}
                    onMouseEnter={() => setHoveredClusterKey(cluster.key)}
                    onMouseLeave={() => setHoveredClusterKey(null)}
                    className="cursor-pointer outline-none"
                    style={{ opacity: depthFade }}
                  >
                    {/* Density Halo */}
                    <circle
                      r={radius + (isSelected || isHovered ? 10 : 6)}
                      fill={accentColorVar}
                      fillOpacity={isSelected || isHovered ? 0.24 : 0.13}
                      className="transition-all duration-200"
                    />
                    {/* Crisp Ring when Selected */}
                    {(isSelected || isHovered) && (
                      <circle
                        r={radius + 4}
                        fill="none"
                        stroke={accentColorVar}
                        strokeWidth="1.4"
                      />
                    )}
                    {/* Core Cluster Node */}
                    <circle
                      r={radius}
                      fill={accentColorVar}
                      stroke="var(--color-obsidian-mask)"
                      strokeWidth="1.75"
                    />
                    <text
                      y="3.5"
                      textAnchor="middle"
                      fill="#ffffff"
                      fontSize={radius > 13 ? "11" : "9.5"}
                      fontWeight="600"
                      fontFamily="var(--font-mono), ui-monospace, monospace"
                      pointerEvents="none"
                    >
                      {cluster.count}
                    </text>

                    {/* City Label Pill on Hover / Selection / Top Hubs */}
                    {(isSelected || isHovered || cluster.count >= 3) && (
                      <g
                        transform={`translate(0, ${-(radius + 10)})`}
                        pointerEvents="none"
                      >
                        <rect
                          x={-(cluster.city.length * 3.8 + 10)}
                          y="-12"
                          width={cluster.city.length * 7.6 + 20}
                          height="18"
                          rx="9"
                          fill="var(--color-carbon-die)"
                          fillOpacity="0.92"
                          stroke="var(--cad-stroke-strong)"
                          strokeWidth="0.9"
                        />
                        <text
                          y="0"
                          textAnchor="middle"
                          fill="var(--color-silkscreen-white)"
                          fontSize="9.5"
                          fontWeight="500"
                          fontFamily="var(--font-sans), sans-serif"
                        >
                          {cluster.city}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </g>
          </g>
        </svg>

        {/* Bottom-left Live Coordinate / Hover Telemetry HUD */}
        <div className="pointer-events-none absolute bottom-1 left-1 rounded-2xl border border-hairline bg-carbon/90 px-3 py-2 backdrop-blur-md">
          {activeCluster ? (
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-silkscreen">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: accentColorVar }}
                />
                <span>
                  {activeCluster.city}, {activeCluster.country}
                </span>
              </div>
              <p className="mt-0.5 font-mono text-[11px] text-ash">
                {activeCluster.count}{" "}
                {activeCluster.count === 1 ? "node" : "nodes"} ·{" "}
                {activeCluster.lat.toFixed(2)}°N, {activeCluster.lng.toFixed(2)}°E
              </p>
            </div>
          ) : hoveredCountryName ? (
            <div>
              <div className="text-xs font-semibold text-silkscreen">
                {hoveredCountryName}
              </div>
              <p className="mt-0.5 font-mono text-[11px] text-ash">
                {hoveredCountryCount > 0
                  ? `${hoveredCountryCount} ${
                      hoveredCountryCount === 1
                        ? unitLabel.singular
                        : unitLabel.plural
                    }`
                  : "No active locations yet"}
              </p>
            </div>
          ) : (
            <div>
              <div className="font-mono text-[10px] tracking-[0.06em] text-ash uppercase">
                Drag globe to inspect
              </div>
              <p className="mt-0.5 font-mono text-[11px] text-silkscreen">
                {clusters.length} cities · {Object.keys(countryDensity).length}{" "}
                countries
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Density Legend Footer */}
      <div className="mt-2 flex flex-col gap-3 border-t border-hairline pt-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <span className="font-mono text-[11px] text-ash uppercase">
            Country Density
          </span>
          <div className="flex items-center gap-1">
            {[0, 0.22, 0.36, 0.54, 0.76].map((alpha, index) => (
              <span
                key={index}
                title={index === 0 ? "0 nodes" : `Tier ${index}`}
                className="h-2.5 w-6 rounded-xs border border-hairline"
                style={{
                  backgroundColor:
                    alpha === 0 ? "var(--cad-subpanel)" : accentColorVar,
                  opacity: alpha === 0 ? 1 : alpha,
                }}
              />
            ))}
          </div>
          <span className="font-mono text-[10px] text-ash">
            0 → {maxCountryCount}+
          </span>
        </div>

        <div className="flex items-center gap-2 text-[11px] text-ash">
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: accentColorVar }}
            />
            1 node
          </span>
          <span className="text-hairline">·</span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-3.5 w-3.5 rounded-full"
              style={{ backgroundColor: accentColorVar }}
            />
            Hub cluster ({maxCityCount}+)
          </span>
        </div>
      </div>
    </div>
  );
}
