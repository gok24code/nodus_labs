"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  geoBounds,
  geoCentroid,
  geoDistance,
  geoGraticule,
  geoGraticule10,
  geoOrthographic,
  geoPath,
} from "d3-geo";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import type { Feature, FeatureCollection, Geometry } from "geojson";
import worldAtlasCountries110m from "world-atlas/countries-110m.json";
import type { MapDensityCluster } from "@/lib/contributors";
import { findCountryByIsoNumeric } from "@/lib/geo-catalog";

export type MapViewMode = "global" | "detailed";

const MAP_SIZE = 640;
const CENTER = MAP_SIZE / 2;
const GLOBE_RADIUS = 266;

const GLOBAL_ZOOM = 1;
const MIN_DETAILED_ZOOM = 2.0;
const DEFAULT_DETAILED_ZOOM = 4.6;
const CITY_ZOOM = 7.6;
const MAX_DETAILED_ZOOM = 18.0;

interface RegionPreset {
  id: string;
  label: string;
  rotation: [number, number, number];
  detailedZoom: number;
}

const REGION_PRESETS: RegionPreset[] = [
  { id: "emea", label: "Türkiye & Europe", rotation: [-24, -40, 0], detailedZoom: 3.6 },
  { id: "americas", label: "North America", rotation: [104, -36, 0], detailedZoom: 3.2 },
  { id: "asia", label: "Asia-Pacific", rotation: [-128, -32, 0], detailedZoom: 3.2 },
];

const HQ_COORDS: [number, number] = [28.9784, 41.0082];

interface CountryFeatureProperties {
  name?: string;
}

type CountryFeature = Feature<Geometry, CountryFeatureProperties> & {
  id?: string | number;
};

interface IndexedCountry {
  feature: CountryFeature;
  iso: string;
  name: string;
  centroid: [number, number];
  angularRadius: number;
}

interface ActiveCountrySummary {
  iso: string;
  name: string;
  count: number;
  cityCount: number;
}

interface CircularWorldMapProps {
  clusters: MapDensityCluster[];
  countryDensity: Record<string, number>;
  selectedCityKey: string | null;
  onSelectCity: (cityKey: string | null) => void;
  accentMode: "all" | "participants" | "team" | "traffic";
  unitLabel?: { singular: string; plural: string };
  viewMode?: MapViewMode;
  onViewModeChange?: (mode: MapViewMode) => void;
  viewLabels?: {
    global: string;
    detailed: string;
  };
}

function indexCountriesFromTopology(rawTopology: unknown): IndexedCountry[] {
  const topology = rawTopology as Topology<{
    countries: GeometryCollection<CountryFeatureProperties>;
  }>;
  const fc = feature(
    topology,
    topology.objects.countries
  ) as unknown as FeatureCollection<Geometry, CountryFeatureProperties>;

  return ((fc.features ?? []) as CountryFeature[]).map((country, idx) => {
    const iso = String(country.id ?? idx).padStart(3, "0");
    const name = country.properties?.name ?? "";
    const centroid = geoCentroid(country);
    const bounds = geoBounds(country);

    const lonSpan = bounds[1][0] - bounds[0][0];
    const latSpan = bounds[1][1] - bounds[0][1];

    let angularRadius = Math.PI;
    if (
      Number.isFinite(centroid[0]) &&
      Number.isFinite(centroid[1]) &&
      lonSpan >= 0 &&
      lonSpan < 55 &&
      latSpan >= 0 &&
      latSpan < 40
    ) {
      const corners: [number, number][] = [
        [bounds[0][0], bounds[0][1]],
        [bounds[0][0], bounds[1][1]],
        [bounds[1][0], bounds[0][1]],
        [bounds[1][0], bounds[1][1]],
      ];
      let maxDist = 0;
      for (const corner of corners) {
        const dist = geoDistance(centroid, corner);
        if (Number.isFinite(dist) && dist > maxDist) {
          maxDist = dist;
        }
      }
      angularRadius = Math.min(Math.PI, maxDist + 0.08);
    }

    return {
      feature: country,
      iso,
      name,
      centroid: Number.isFinite(centroid[0]) ? centroid : [0, 0],
      angularRadius,
    };
  });
}

let cachedCountries110m: IndexedCountry[] | null = null;
let cachedCountries50m: IndexedCountry[] | null = null;
let pendingCountries50m: Promise<IndexedCountry[]> | null = null;

function getCountries110m(): IndexedCountry[] {
  if (!cachedCountries110m) {
    cachedCountries110m = indexCountriesFromTopology(worldAtlasCountries110m);
  }
  return cachedCountries110m;
}

function loadCountries50m(): Promise<IndexedCountry[]> {
  if (cachedCountries50m) {
    return Promise.resolve(cachedCountries50m);
  }
  if (!pendingCountries50m) {
    pendingCountries50m = import("world-atlas/countries-50m.json").then((mod) => {
      const data = "default" in mod ? mod.default : mod;
      cachedCountries50m = indexCountriesFromTopology(data);
      return cachedCountries50m;
    });
  }
  return pendingCountries50m;
}

function normalizeLonDelta(from: number, to: number): number {
  let diff = ((to - from + 540) % 360) - 180;
  if (diff < -180) diff += 360;
  return diff;
}

function clampLatitudeRotation(phi: number): number {
  return Math.max(-82, Math.min(82, phi));
}

function clampDetailedZoom(z: number): number {
  return Math.max(MIN_DETAILED_ZOOM, Math.min(MAX_DETAILED_ZOOM, z));
}

function computeSphericalMean(coordsList: [number, number][]): [number, number] {
  if (coordsList.length === 0) return HQ_COORDS;
  if (coordsList.length === 1) return coordsList[0];
  let x = 0;
  let y = 0;
  let z = 0;
  for (const [lng, lat] of coordsList) {
    const lonRad = (lng * Math.PI) / 180;
    const latRad = (lat * Math.PI) / 180;
    const cosLat = Math.cos(latRad);
    x += cosLat * Math.cos(lonRad);
    y += cosLat * Math.sin(lonRad);
    z += Math.sin(latRad);
  }
  const hyp = Math.sqrt(x * x + y * y);
  const meanLat = (Math.atan2(z, hyp) * 180) / Math.PI;
  const meanLng = (Math.atan2(y, x) * 180) / Math.PI;
  return [meanLng, meanLat];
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
  viewMode: controlledViewMode,
  onViewModeChange,
  viewLabels = { global: "Global View", detailed: "Detailed View" },
}: CircularWorldMapProps) {
  const [internalViewMode, setInternalViewMode] = useState<MapViewMode>("global");
  const effectiveViewMode = controlledViewMode ?? internalViewMode;
  const isDetailed = effectiveViewMode === "detailed";

  const setViewMode = useCallback(
    (nextMode: MapViewMode) => {
      if (controlledViewMode === undefined) {
        setInternalViewMode(nextMode);
      }
      onViewModeChange?.(nextMode);
    },
    [controlledViewMode, onViewModeChange]
  );

  const [rotation, setRotation] = useState<[number, number, number]>([-24, -40, 0]);
  const [zoom, setZoom] = useState<number>(GLOBAL_ZOOM);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [hoveredClusterKey, setHoveredClusterKey] = useState<string | null>(null);
  const [hoveredCountryIso, setHoveredCountryIso] = useState<string | null>(null);
  const [hoveredCountryName, setHoveredCountryName] = useState<string | null>(null);
  const [hoveredCountryCount, setHoveredCountryCount] = useState<number>(0);
  const [focusedCountryIso, setFocusedCountryIso] = useState<string | null>(null);
  const [detailedCountries, setDetailedCountries] = useState<IndexedCountry[] | null>(
    () => cachedCountries50m
  );

  const svgRef = useRef<SVGSVGElement | null>(null);
  const rotationRef = useRef<[number, number, number]>(rotation);
  rotationRef.current = rotation;

  const zoomRef = useRef<number>(zoom);
  zoomRef.current = zoom;

  const dragStateRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    startRotation: [number, number, number];
    moved: boolean;
  } | null>(null);

  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartRef = useRef<{ dist: number; zoom: number } | null>(null);
  const suppressNextClickRef = useRef<boolean>(false);

  const animFrameRef = useRef<number | null>(null);
  const prevViewModeRef = useRef<MapViewMode>(effectiveViewMode);
  const prevSelectedCityRef = useRef<string | null>(selectedCityKey);
  const skipNextViewTransitionRef = useRef<boolean>(false);

  // Lazy-load 50m high-resolution country boundaries when Detailed View is entered
  useEffect(() => {
    if (!isDetailed || detailedCountries) return;
    let active = true;
    loadCountries50m()
      .then((loaded) => {
        if (active) setDetailedCountries(loaded);
      })
      .catch(() => {
        // Fallback smoothly to 110m dataset if dynamic chunk fails
      });
    return () => {
      active = false;
    };
  }, [isDetailed, detailedCountries]);

  const baseCountries = useMemo<IndexedCountry[]>(() => getCountries110m(), []);
  const activeCountryDataset =
    isDetailed && detailedCountries ? detailedCountries : baseCountries;

  const graticule10 = useMemo(() => geoGraticule10(), []);
  const graticule5 = useMemo(() => geoGraticule().step([5, 5])(), []);
  const graticule2 = useMemo(() => geoGraticule().step([2, 2])(), []);

  const activeCountries = useMemo<ActiveCountrySummary[]>(() => {
    const byIso = new Map<string, ActiveCountrySummary>();
    for (const cluster of clusters) {
      const existing = byIso.get(cluster.countryIsoNumeric);
      if (existing) {
        existing.count += cluster.count;
        existing.cityCount += 1;
      } else {
        byIso.set(cluster.countryIsoNumeric, {
          iso: cluster.countryIsoNumeric,
          name: cluster.country,
          count: cluster.count,
          cityCount: 1,
        });
      }
    }
    return Array.from(byIso.values()).sort(
      (a, b) => b.count - a.count || b.cityCount - a.cityCount || a.name.localeCompare(b.name)
    );
  }, [clusters]);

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

  const cancelCameraAnimation = useCallback(() => {
    if (animFrameRef.current !== null) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
  }, []);

  const animateCamera = useCallback(
    (targetRotation: [number, number, number], targetZoom: number, duration = 680) => {
      cancelCameraAnimation();
      const startRot = rotationRef.current;
      const startZoom = Math.max(0.5, zoomRef.current);
      const safeTargetZoom = Math.max(GLOBAL_ZOOM, Math.min(MAX_DETAILED_ZOOM, targetZoom));
      const deltaLon = normalizeLonDelta(startRot[0], targetRotation[0]);
      const deltaLat = clampLatitudeRotation(targetRotation[1]) - startRot[1];
      const zoomRatio = safeTargetZoom / startZoom;
      const startTime = performance.now();

      const step = (now: number) => {
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const nextRot: [number, number, number] = [
          startRot[0] + deltaLon * eased,
          clampLatitudeRotation(startRot[1] + deltaLat * eased),
          0,
        ];
        const nextZoom = startZoom * Math.pow(zoomRatio, eased);
        setRotation(nextRot);
        setZoom(nextZoom);

        if (t < 1) {
          animFrameRef.current = requestAnimationFrame(step);
        } else {
          setZoom(safeTargetZoom);
          animFrameRef.current = null;
        }
      };

      animFrameRef.current = requestAnimationFrame(step);
    },
    [cancelCameraAnimation]
  );

  const computeCountryCamera = useCallback(
    (iso: string): { rotation: [number, number, number]; zoom: number } => {
      const paddedIso = iso.padStart(3, "0");
      const countryClusters = clusters.filter((c) => c.countryIsoNumeric === paddedIso);
      const catalog = findCountryByIsoNumeric(paddedIso);
      const indexed =
        activeCountryDataset.find((c) => c.iso === paddedIso) ??
        baseCountries.find((c) => c.iso === paddedIso);

      if (countryClusters.length >= 2) {
        const meanCenter = computeSphericalMean(
          countryClusters.map((c) => [c.lng, c.lat] as [number, number])
        );
        let maxSpreadRad = 0;
        for (const c of countryClusters) {
          const d = geoDistance([c.lng, c.lat], meanCenter);
          if (Number.isFinite(d) && d > maxSpreadRad) {
            maxSpreadRad = d;
          }
        }
        const countryHintRad =
          indexed && indexed.angularRadius < 0.45
            ? Math.min(indexed.angularRadius * 0.72, 0.19)
            : 0.14;
        const effectiveSpread = Math.max(maxSpreadRad * 1.6, countryHintRad);
        const targetZoom = clampDetailedZoom(
          Math.min(10.5, 0.68 / Math.sin(Math.max(0.04, Math.min(0.65, effectiveSpread))))
        );
        return {
          rotation: [-meanCenter[0], clampLatitudeRotation(-meanCenter[1]), 0],
          zoom: targetZoom,
        };
      }

      if (countryClusters.length === 1) {
        const only = countryClusters[0];
        let targetZoom = 5.4;
        if (indexed && indexed.angularRadius < 0.25) {
          targetZoom = 6.2;
        } else if (indexed && indexed.angularRadius > 0.6) {
          targetZoom = 4.4;
        }
        return {
          rotation: [-only.lng, clampLatitudeRotation(-only.lat), 0],
          zoom: clampDetailedZoom(targetZoom),
        };
      }

      const center: [number, number] = catalog
        ? [catalog.defaultLng, catalog.defaultLat]
        : indexed?.centroid ?? HQ_COORDS;
      let targetZoom = DEFAULT_DETAILED_ZOOM;
      if (indexed && indexed.angularRadius < 0.55) {
        targetZoom = clampDetailedZoom(
          Math.min(7.5, 0.72 / Math.sin(Math.max(0.06, indexed.angularRadius * 1.15)))
        );
      } else {
        targetZoom = 3.4;
      }

      return {
        rotation: [-center[0], clampLatitudeRotation(-center[1]), 0],
        zoom: targetZoom,
      };
    },
    [clusters, activeCountryDataset, baseCountries]
  );

  const computeCityCamera = useCallback(
    (
      cluster: MapDensityCluster,
      minZoom = CITY_ZOOM
    ): { rotation: [number, number, number]; zoom: number } => {
      // Check nearest sibling city in the same country so tight metro hubs separate cleanly
      let nearestSiblingRad = Infinity;
      for (const other of clusters) {
        if (other.key === cluster.key) continue;
        if (other.countryIsoNumeric !== cluster.countryIsoNumeric) continue;
        const d = geoDistance([cluster.lng, cluster.lat], [other.lng, other.lat]);
        if (Number.isFinite(d) && d < nearestSiblingRad) {
          nearestSiblingRad = d;
        }
      }
      const proximityZoom =
        nearestSiblingRad < 0.035 ? 10.5 : nearestSiblingRad < 0.07 ? 8.8 : minZoom;
      const targetZoom = clampDetailedZoom(
        Math.max(Math.min(zoomRef.current, 11.5), proximityZoom)
      );
      return {
        rotation: [-cluster.lng, clampLatitudeRotation(-cluster.lat), 0],
        zoom: targetZoom,
      };
    },
    [clusters]
  );

  const pickBestCountryForDetailedEntry = useCallback((): string | null => {
    if (selectedCityKey) {
      const match = clusters.find((c) => c.key === selectedCityKey);
      if (match) return match.countryIsoNumeric;
    }
    if (focusedCountryIso && activeCountries.some((c) => c.iso === focusedCountryIso)) {
      return focusedCountryIso;
    }
    if (activeCountries.length === 0) return null;

    const currentCenter: [number, number] = [-rotationRef.current[0], -rotationRef.current[1]];
    // Prefer an active country already visible near the current globe center
    let bestNearby: ActiveCountrySummary | null = null;
    for (const country of activeCountries) {
      const countryClusters = clusters.filter((c) => c.countryIsoNumeric === country.iso);
      const mean = computeSphericalMean(
        countryClusters.map((c) => [c.lng, c.lat] as [number, number])
      );
      const dist = geoDistance(mean, currentCenter);
      if (dist < 0.78) {
        bestNearby = country;
        break;
      }
    }
    return (bestNearby ?? activeCountries[0]).iso;
  }, [selectedCityKey, clusters, focusedCountryIso, activeCountries]);

  // Coordinated camera synchronization when viewMode or selectedCityKey changes
  useEffect(() => {
    const viewChanged = prevViewModeRef.current !== effectiveViewMode;
    const cityChanged = prevSelectedCityRef.current !== selectedCityKey;
    prevViewModeRef.current = effectiveViewMode;
    prevSelectedCityRef.current = selectedCityKey;

    if (!viewChanged && !cityChanged) return;

    if (cityChanged && selectedCityKey) {
      const targetCluster = clusters.find((c) => c.key === selectedCityKey);
      if (targetCluster) {
        setAutoRotate(false);
        setFocusedCountryIso(targetCluster.countryIsoNumeric);
        if (effectiveViewMode === "detailed") {
          const cam = computeCityCamera(targetCluster);
          animateCamera(cam.rotation, cam.zoom);
        } else {
          animateCamera(
            [-targetCluster.lng, clampLatitudeRotation(-targetCluster.lat), 0],
            GLOBAL_ZOOM
          );
        }
        return;
      }
    }

    if (viewChanged) {
      if (skipNextViewTransitionRef.current) {
        skipNextViewTransitionRef.current = false;
        return;
      }
      if (effectiveViewMode === "detailed") {
        setAutoRotate(false);
        if (selectedCityKey) {
          const targetCluster = clusters.find((c) => c.key === selectedCityKey);
          if (targetCluster) {
            setFocusedCountryIso(targetCluster.countryIsoNumeric);
            const cam = computeCityCamera(targetCluster);
            animateCamera(cam.rotation, cam.zoom);
            return;
          }
        }
        const bestIso = pickBestCountryForDetailedEntry();
        if (bestIso) {
          setFocusedCountryIso(bestIso);
          const cam = computeCountryCamera(bestIso);
          animateCamera(cam.rotation, cam.zoom);
        } else {
          animateCamera(rotationRef.current, DEFAULT_DETAILED_ZOOM);
        }
      } else {
        // Returning to Global View: smoothly zoom out to 1x full globe
        animateCamera(rotationRef.current, GLOBAL_ZOOM);
      }
    }
  }, [
    effectiveViewMode,
    selectedCityKey,
    clusters,
    animateCamera,
    computeCityCamera,
    computeCountryCamera,
    pickBestCountryForDetailedEntry,
  ]);

  // Subtle ambient rotation when idle in Global View (respects prefers-reduced-motion)
  useEffect(() => {
    if (isDetailed || !autoRotate || isDragging || hoveredClusterKey) return;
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
  }, [isDetailed, autoRotate, isDragging, hoveredClusterKey]);

  useEffect(() => {
    return () => cancelCameraAnimation();
  }, [cancelCameraAnimation]);

  const projection = useMemo(() => {
    return geoOrthographic()
      .scale(GLOBE_RADIUS * zoom)
      .translate([CENTER, CENTER])
      .clipAngle(90)
      .precision(isDetailed ? 0.25 : 0.4)
      .rotate(rotation);
  }, [rotation, zoom, isDetailed]);

  const pathGenerator = useMemo(() => geoPath(projection), [projection]);

  const activeGraticule = useMemo(() => {
    if (zoom >= 6) return graticule2;
    if (zoom >= 2.2) return graticule5;
    return graticule10;
  }, [zoom, graticule2, graticule5, graticule10]);

  const graticulePath = useMemo(
    () => pathGenerator(activeGraticule) ?? "",
    [pathGenerator, activeGraticule]
  );

  const centerCoords: [number, number] = useMemo(
    () => [-rotation[0], -rotation[1]],
    [rotation]
  );

  // Viewport culling for 60fps smooth dragging/zooming even with 50m high-res atlas
  const visibleCountries = useMemo(() => {
    if (zoom <= 1.55) return activeCountryDataset;
    const visibleAngularRadius = Math.asin(Math.min(1, 1 / zoom)) + 0.16;
    return activeCountryDataset.filter((country) => {
      if (country.angularRadius >= Math.PI * 0.9) return true;
      const dist = geoDistance(country.centroid, centerCoords);
      return dist <= visibleAngularRadius + country.angularRadius;
    });
  }, [activeCountryDataset, zoom, centerCoords]);

  const visibleClusters = useMemo(() => {
    const items = clusters
      .map((cluster) => {
        const coords: [number, number] = [cluster.lng, cluster.lat];
        const angularDist = geoDistance(coords, centerCoords);
        if (angularDist > Math.PI / 2 - 0.04) return null;
        const projected = projection(coords);
        if (!projected) return null;
        const dx = projected[0] - CENTER;
        const dy = projected[1] - CENTER;
        if (dx * dx + dy * dy > (GLOBE_RADIUS + 28) * (GLOBE_RADIUS + 28)) {
          return null;
        }
        return {
          cluster,
          x: projected[0],
          y: projected[1],
          depthFade: isDetailed ? 1 : Math.max(0.45, Math.cos(angularDist)),
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);

    // Draw selected and hovered clusters last so their rings and labels always sit on top
    return items.sort((a, b) => {
      const aPriority =
        a.cluster.key === hoveredClusterKey
          ? 2
          : a.cluster.key === selectedCityKey
            ? 1
            : 0;
      const bPriority =
        b.cluster.key === hoveredClusterKey
          ? 2
          : b.cluster.key === selectedCityKey
            ? 1
            : 0;
      return aPriority - bPriority;
    });
  }, [clusters, centerCoords, projection, isDetailed, hoveredClusterKey, selectedCityKey]);

  const connectionArcs = useMemo(() => {
    if (zoom > 8.5) return [];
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
  }, [clusters, centerCoords, pathGenerator, zoom]);

  const activeCluster = useMemo(() => {
    const key = hoveredClusterKey ?? selectedCityKey;
    if (!key) return null;
    return clusters.find((c) => c.key === key) ?? null;
  }, [clusters, hoveredClusterKey, selectedCityKey]);

  const focusedCountrySummary = useMemo(() => {
    if (!focusedCountryIso) return null;
    const active = activeCountries.find((c) => c.iso === focusedCountryIso);
    if (active) return active;
    const catalog = findCountryByIsoNumeric(focusedCountryIso);
    const indexed = activeCountryDataset.find((c) => c.iso === focusedCountryIso);
    const name = catalog?.name ?? indexed?.name;
    if (!name) return null;
    return { iso: focusedCountryIso, name, count: 0, cityCount: 0 };
  }, [focusedCountryIso, activeCountries, activeCountryDataset]);

  // Non-passive wheel zoom inside Detailed View (leaves page scrolling untouched in Global View)
  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl || !isDetailed) return;

    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();
      cancelCameraAnimation();

      const currentZoom = zoomRef.current;
      const factor = Math.exp(-event.deltaY * 0.0022);
      const nextZoom = clampDetailedZoom(currentZoom * factor);
      if (Math.abs(nextZoom - currentZoom) < 0.001) return;

      const rect = svgEl.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const svgX = ((event.clientX - rect.left) / rect.width) * MAP_SIZE;
        const svgY = ((event.clientY - rect.top) / rect.height) * MAP_SIZE;

        const projBefore = geoOrthographic()
          .scale(GLOBE_RADIUS * currentZoom)
          .translate([CENTER, CENTER])
          .clipAngle(90)
          .rotate(rotationRef.current);
        const projAfter = geoOrthographic()
          .scale(GLOBE_RADIUS * nextZoom)
          .translate([CENTER, CENTER])
          .clipAngle(90)
          .rotate(rotationRef.current);

        const geoBefore = projBefore.invert?.([svgX, svgY]);
        const geoAfter = projAfter.invert?.([svgX, svgY]);

        if (
          geoBefore &&
          geoAfter &&
          Number.isFinite(geoBefore[0]) &&
          Number.isFinite(geoBefore[1]) &&
          Number.isFinite(geoAfter[0]) &&
          Number.isFinite(geoAfter[1])
        ) {
          const dLon = geoAfter[0] - geoBefore[0];
          const dLat = geoAfter[1] - geoBefore[1];
          if (Math.abs(dLon) < 35 && Math.abs(dLat) < 35) {
            setRotation([
              rotationRef.current[0] + dLon,
              clampLatitudeRotation(rotationRef.current[1] + dLat),
              0,
            ]);
          }
        }
      }

      setZoom(nextZoom);
    };

    svgEl.addEventListener("wheel", handleWheel, { passive: false });
    return () => svgEl.removeEventListener("wheel", handleWheel);
  }, [isDetailed, cancelCameraAnimation]);

  const handleZoomStep = (multiplier: number) => {
    const nextZoom = clampDetailedZoom(zoomRef.current * multiplier);
    animateCamera(rotationRef.current, nextZoom, 320);
  };

  const handleFitFocusedCountry = () => {
    const targetIso =
      focusedCountryIso ?? pickBestCountryForDetailedEntry();
    if (targetIso) {
      setFocusedCountryIso(targetIso);
      const cam = computeCountryCamera(targetIso);
      animateCamera(cam.rotation, cam.zoom);
    } else {
      animateCamera(rotationRef.current, DEFAULT_DETAILED_ZOOM);
    }
  };

  const handleSelectCountryPill = (iso: string) => {
    setAutoRotate(false);
    setFocusedCountryIso(iso);
    if (selectedCityKey) {
      const selectedCluster = clusters.find((c) => c.key === selectedCityKey);
      if (selectedCluster && selectedCluster.countryIsoNumeric !== iso) {
        onSelectCity(null);
      }
    }
    const cam = computeCountryCamera(iso);
    animateCamera(cam.rotation, cam.zoom);
  };

  const handleCountryClick = (iso: string) => {
    if (suppressNextClickRef.current) return;
    if (isDetailed) {
      handleSelectCountryPill(iso);
    } else {
      const count = countryDensity[iso] ?? 0;
      if (count > 0) {
        setAutoRotate(false);
        setFocusedCountryIso(iso);
        const cam = computeCountryCamera(iso);
        animateCamera(cam.rotation, GLOBAL_ZOOM);
      }
    }
  };

  const handleCountryDoubleClick = (iso: string) => {
    if (suppressNextClickRef.current) return;
    setAutoRotate(false);
    setFocusedCountryIso(iso);
    if (selectedCityKey) {
      const selectedCluster = clusters.find((c) => c.key === selectedCityKey);
      if (selectedCluster && selectedCluster.countryIsoNumeric !== iso) {
        onSelectCity(null);
      }
    }
    if (!isDetailed) {
      skipNextViewTransitionRef.current = true;
      setViewMode("detailed");
    }
    const cam = computeCountryCamera(iso);
    animateCamera(cam.rotation, cam.zoom);
  };

  const handleSvgDoubleClick = (event: React.MouseEvent<SVGSVGElement>) => {
    if ((event.target as HTMLElement).closest("[data-city-marker='true']")) {
      return;
    }
    if (!isDetailed || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const svgX = ((event.clientX - rect.left) / rect.width) * MAP_SIZE;
    const svgY = ((event.clientY - rect.top) / rect.height) * MAP_SIZE;
    const inverted = projection.invert?.([svgX, svgY]);
    if (!inverted || !Number.isFinite(inverted[0]) || !Number.isFinite(inverted[1])) {
      return;
    }
    const nextZoom = clampDetailedZoom(zoomRef.current * 1.75);
    animateCamera([-inverted[0], clampLatitudeRotation(-inverted[1]), 0], nextZoom, 460);
  };

  const handlePointerDown = (event: React.PointerEvent<SVGSVGElement>) => {
    if ((event.target as HTMLElement).closest("[data-city-marker='true']")) {
      return;
    }
    cancelCameraAnimation();
    setAutoRotate(false);
    suppressNextClickRef.current = false;

    activePointersRef.current.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    });

    if (isDetailed && activePointersRef.current.size === 2) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      pinchStartRef.current = { dist: Math.max(1, dist), zoom: zoomRef.current };
      dragStateRef.current = null;
      return;
    }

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
    if (activePointersRef.current.has(event.pointerId)) {
      activePointersRef.current.set(event.pointerId, {
        x: event.clientX,
        y: event.clientY,
      });
    }

    if (isDetailed && activePointersRef.current.size === 2 && pinchStartRef.current) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const scale = dist / pinchStartRef.current.dist;
      setZoom(clampDetailedZoom(pinchStartRef.current.zoom * scale));
      suppressNextClickRef.current = true;
      return;
    }

    const drag = dragStateRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      drag.moved = true;
      suppressNextClickRef.current = true;
    }
    const sensitivity = 0.34 / Math.max(1, zoomRef.current);
    setRotation([
      drag.startRotation[0] + dx * sensitivity,
      clampLatitudeRotation(drag.startRotation[1] - dy * sensitivity),
      0,
    ]);
  };

  const handlePointerUp = (event: React.PointerEvent<SVGSVGElement>) => {
    activePointersRef.current.delete(event.pointerId);
    if (activePointersRef.current.size < 2) {
      pinchStartRef.current = null;
    }

    const drag = dragStateRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    const wasMoved = drag.moved;
    dragStateRef.current = null;
    setIsDragging(false);

    if (wasMoved) {
      window.setTimeout(() => {
        suppressNextClickRef.current = false;
      }, 60);
    }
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

  const showAllCityLabels = isDetailed && visibleClusters.length <= 18;

  return (
    <div className="soft-card relative overflow-hidden rounded-3xl p-4 sm:p-6">
      {/* Top Map Control Bar: Global / Detailed View Switcher + Contextual Controls */}
      <div className="space-y-3 border-b border-hairline pb-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {/* Global / Detailed View Segmented Toggle */}
          <div
            role="tablist"
            aria-label="Map view mode"
            className="inline-flex items-center rounded-full border border-hairline bg-subtle p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={!isDetailed}
              onClick={() => setViewMode("global")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium transition-all ${
                !isDetailed
                  ? "bg-carbon text-silkscreen shadow-xs"
                  : "text-ash hover:text-silkscreen"
              }`}
            >
              <svg
                width="12"
                height="12"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
                className={!isDetailed ? "text-copper" : "opacity-70"}
              >
                <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeWidth="1.35" />
                <ellipse cx="8" cy="8" rx="3" ry="6.25" stroke="currentColor" strokeWidth="1.2" />
                <path d="M2 8h12" stroke="currentColor" strokeWidth="1.2" />
              </svg>
              <span>{viewLabels.global}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={isDetailed}
              onClick={() => setViewMode("detailed")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium transition-all ${
                isDetailed
                  ? "bg-carbon text-silkscreen shadow-xs"
                  : "text-ash hover:text-silkscreen"
              }`}
            >
              <svg
                width="12"
                height="12"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
                className={isDetailed ? "text-copper" : "opacity-70"}
              >
                <circle cx="7.2" cy="7.2" r="4.7" stroke="currentColor" strokeWidth="1.35" />
                <path
                  d="M10.8 10.8L14 14M7.2 5.2v4M5.2 7.2h4"
                  stroke="currentColor"
                  strokeWidth="1.35"
                  strokeLinecap="round"
                />
              </svg>
              <span>{viewLabels.detailed}</span>
            </button>
          </div>

          {/* Right Status / Action Controls */}
          <div className="flex items-center gap-2">
            {!isDetailed ? (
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
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-copper/35 bg-copper/10 px-3 py-1.5 font-mono text-[11px] text-copper">
                <span className="h-1.5 w-1.5 rounded-full bg-copper" aria-hidden="true" />
                {zoom.toFixed(1)}× · {detailedCountries ? "HD" : "STD"}
              </span>
            )}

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

        {/* Contextual Quick-Navigation Strip */}
        <div className="flex flex-wrap items-center gap-1.5">
          {!isDetailed ? (
            REGION_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setAutoRotate(false);
                  onSelectCity(null);
                  animateCamera(preset.rotation, GLOBAL_ZOOM);
                }}
                className="rounded-full border border-hairline bg-subtle px-3 py-1 text-[11px] font-medium text-ash transition-colors hover:border-copper/40 hover:text-silkscreen"
              >
                {preset.label}
              </button>
            ))
          ) : activeCountries.length > 0 ? (
            activeCountries.slice(0, 8).map((country) => {
              const isFocused = focusedCountryIso === country.iso;
              return (
                <button
                  key={country.iso}
                  type="button"
                  onClick={() => handleSelectCountryPill(country.iso)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium transition-colors ${
                    isFocused
                      ? "border-copper/50 bg-copper/12 text-silkscreen"
                      : "border-hairline bg-subtle text-ash hover:border-copper/40 hover:text-silkscreen"
                  }`}
                >
                  <span>{country.name}</span>
                  <span className="font-mono text-[10px] opacity-70">
                    {country.cityCount}
                  </span>
                </button>
              );
            })
          ) : (
            REGION_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setAutoRotate(false);
                  onSelectCity(null);
                  animateCamera(preset.rotation, preset.detailedZoom);
                }}
                className="rounded-full border border-hairline bg-subtle px-3 py-1 text-[11px] font-medium text-ash transition-colors hover:border-copper/40 hover:text-silkscreen"
              >
                {preset.label}
              </button>
            ))
          )}
        </div>
      </div>

      {/* Circular World Map Viewport */}
      <div className="relative mx-auto my-3 flex aspect-square w-full max-w-[560px] items-center justify-center select-none">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${MAP_SIZE} ${MAP_SIZE}`}
          role="img"
          aria-label={
            isDetailed
              ? "Interactive zoomed detailed map showing countries and city hubs"
              : "Interactive circular global map showing Nodus Labs contributors density"
          }
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onDoubleClick={handleSvgDoubleClick}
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
            stroke={isDetailed ? accentColorVar : "var(--cad-stroke)"}
            strokeOpacity={isDetailed ? 0.35 : 1}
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
            {/* Adaptive Latitude / Longitude Graticule */}
            <path
              d={graticulePath}
              fill="none"
              stroke="var(--cad-grid-line)"
              strokeWidth={isDetailed ? "0.75" : "0.9"}
              strokeOpacity={isDetailed ? 0.75 : 1}
            />

            {/* Countries with Choropleth Density Shading */}
            <g>
              {visibleCountries.map((country) => {
                const { iso, name: rawCountryName } = country;
                const countryName =
                  findCountryByIsoNumeric(iso)?.name ?? rawCountryName;
                const count = countryDensity[iso] ?? 0;
                const d = pathGenerator(country.feature);
                if (!d) return null;
                const opacity = getDensityFillOpacity(count, maxCountryCount);
                const isCountryHovered = hoveredCountryIso === iso;
                const isCountryFocused = isDetailed && focusedCountryIso === iso;

                return (
                  <g
                    key={iso}
                    onClick={() => handleCountryClick(iso)}
                    onDoubleClick={(event) => {
                      event.stopPropagation();
                      handleCountryDoubleClick(iso);
                    }}
                    onMouseEnter={() => {
                      setHoveredCountryIso(iso);
                      if (countryName) {
                        setHoveredCountryName(countryName);
                        setHoveredCountryCount(count);
                      }
                    }}
                    onMouseLeave={() => {
                      setHoveredCountryIso(null);
                      setHoveredCountryName(null);
                      setHoveredCountryCount(0);
                    }}
                    className={isDetailed || count > 0 ? "cursor-pointer" : undefined}
                  >
                    <path
                      d={d}
                      fill="var(--cad-subpanel)"
                      stroke={
                        isCountryFocused
                          ? accentColorVar
                          : isCountryHovered
                            ? "var(--cad-stroke-strong)"
                            : "var(--cad-stroke)"
                      }
                      strokeWidth={isCountryFocused ? "1.25" : isDetailed ? "0.8" : "0.65"}
                      className="transition-colors duration-150"
                    />
                    {count > 0 && (
                      <path
                        d={d}
                        fill={accentColorVar}
                        fillOpacity={
                          isDetailed
                            ? Math.min(0.45, opacity * 0.65)
                            : opacity
                        }
                        stroke={accentColorVar}
                        strokeOpacity={isCountryFocused ? 0.85 : 0.55}
                        strokeWidth={isCountryFocused ? "1.3" : "0.95"}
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
                  strokeOpacity={isDetailed ? 0.16 : 0.32}
                  strokeWidth={isDetailed ? "1" : "1.15"}
                  strokeDasharray="3 4"
                />
              ))}
            </g>

            {/* Subtle Optical Crosshair Reticle in Detailed View */}
            {isDetailed && (
              <g pointerEvents="none" stroke="var(--cad-stroke-strong)" strokeOpacity="0.45">
                <line x1={CENTER} y1={CENTER - GLOBE_RADIUS + 8} x2={CENTER} y2={CENTER - GLOBE_RADIUS + 20} strokeWidth="1" />
                <line x1={CENTER} y1={CENTER + GLOBE_RADIUS - 20} x2={CENTER} y2={CENTER + GLOBE_RADIUS - 8} strokeWidth="1" />
                <line x1={CENTER - GLOBE_RADIUS + 8} y1={CENTER} x2={CENTER - GLOBE_RADIUS + 20} y2={CENTER} strokeWidth="1" />
                <line x1={CENTER + GLOBE_RADIUS - 20} y1={CENTER} x2={CENTER + GLOBE_RADIUS - 8} y2={CENTER} strokeWidth="1" />
              </g>
            )}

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
                const radius = isDetailed
                  ? 7.5 + normalized * 7.5
                  : 8 + normalized * 10;
                const showLabel =
                  isSelected ||
                  isHovered ||
                  showAllCityLabels ||
                  cluster.count >= 3;

                return (
                  <g
                    key={cluster.key}
                    data-city-marker="true"
                    transform={`translate(${x}, ${y})`}
                    role="button"
                    tabIndex={0}
                    aria-label={`${cluster.city}, ${cluster.country}: ${cluster.count} ${
                      cluster.count === 1 ? unitLabel.singular : unitLabel.plural
                    }`}
                    onClick={(event) => {
                      event.stopPropagation();
                      if (isDetailed) {
                        setFocusedCountryIso(cluster.countryIsoNumeric);
                        if (isSelected) {
                          // Re-clicking an already-focused city in Detailed View zooms closer
                          const closerZoom = clampDetailedZoom(
                            Math.max(zoomRef.current * 1.45, CITY_ZOOM)
                          );
                          animateCamera(
                            [-cluster.lng, clampLatitudeRotation(-cluster.lat), 0],
                            closerZoom,
                            460
                          );
                        } else {
                          onSelectCity(cluster.key);
                        }
                      } else {
                        onSelectCity(isSelected ? null : cluster.key);
                      }
                    }}
                    onDoubleClick={(event) => {
                      event.stopPropagation();
                      setAutoRotate(false);
                      setFocusedCountryIso(cluster.countryIsoNumeric);
                      onSelectCity(cluster.key);
                      if (!isDetailed) {
                        setViewMode("detailed");
                      } else {
                        const cam = computeCityCamera(cluster, 9.5);
                        animateCamera(cam.rotation, cam.zoom, 480);
                      }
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
                      r={radius + (isSelected || isHovered ? 11 : 6)}
                      fill={accentColorVar}
                      fillOpacity={isSelected || isHovered ? 0.24 : 0.14}
                      className="transition-all duration-200"
                    />
                    {/* Crisp Targeting Ring when Selected / Hovered */}
                    {(isSelected || isHovered) && (
                      <circle
                        r={radius + 4.5}
                        fill="none"
                        stroke={accentColorVar}
                        strokeWidth="1.4"
                        strokeDasharray={isDetailed && isSelected ? "3 2.5" : undefined}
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
                      fontSize={radius > 12 ? "10.5" : "9.5"}
                      fontWeight="600"
                      fontFamily="var(--font-mono), ui-monospace, monospace"
                      pointerEvents="none"
                    >
                      {cluster.count}
                    </text>

                    {/* City Label Pill */}
                    {showLabel && (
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
                          fillOpacity={isSelected || isHovered ? "0.96" : "0.88"}
                          stroke={isSelected || isHovered ? accentColorVar : "var(--cad-stroke-strong)"}
                          strokeWidth={isSelected || isHovered ? "1.1" : "0.85"}
                        />
                        <text
                          y="0"
                          textAnchor="middle"
                          fill="var(--color-silkscreen-white)"
                          fontSize="9.5"
                          fontWeight={isSelected || isHovered ? "600" : "500"}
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
                  : isDetailed
                    ? "Click to focus country"
                    : "No active locations yet"}
              </p>
            </div>
          ) : isDetailed ? (
            <div>
              <div className="font-mono text-[10px] tracking-[0.06em] text-ash uppercase">
                {focusedCountrySummary
                  ? `${focusedCountrySummary.name} · Detailed`
                  : "Scroll or drag to inspect cities"}
              </div>
              <p className="mt-0.5 font-mono text-[11px] text-silkscreen">
                {visibleClusters.length} visible{" "}
                {visibleClusters.length === 1 ? "city" : "cities"} · {zoom.toFixed(1)}×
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

        {/* Bottom-right Zoom Controls in Detailed View (or Quick-Zoom Trigger in Global View) */}
        {isDetailed ? (
          <div className="absolute right-1 bottom-1 flex flex-col items-center gap-0.5 rounded-2xl border border-hairline bg-carbon/90 p-1 backdrop-blur-md">
            <button
              type="button"
              onClick={() => handleZoomStep(1.45)}
              disabled={zoom >= MAX_DETAILED_ZOOM - 0.05}
              aria-label="Zoom in"
              title="Zoom in"
              className="flex h-7 w-7 items-center justify-center rounded-xl text-sm font-medium text-silkscreen transition-colors hover:bg-subtle hover:text-copper disabled:opacity-35"
            >
              +
            </button>
            <span className="font-mono text-[10px] text-ash select-none">
              {zoom.toFixed(1)}×
            </span>
            <button
              type="button"
              onClick={() => handleZoomStep(1 / 1.45)}
              disabled={zoom <= MIN_DETAILED_ZOOM + 0.05}
              aria-label="Zoom out"
              title="Zoom out"
              className="flex h-7 w-7 items-center justify-center rounded-xl text-sm font-medium text-silkscreen transition-colors hover:bg-subtle hover:text-copper disabled:opacity-35"
            >
              −
            </button>
            <div className="my-0.5 h-px w-5 bg-hairline" />
            <button
              type="button"
              onClick={handleFitFocusedCountry}
              aria-label="Fit country view"
              title="Fit country view"
              className="flex h-7 w-7 items-center justify-center rounded-xl text-ash transition-colors hover:bg-subtle hover:text-silkscreen"
            >
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M2.5 6V3.5A1 1 0 0 1 3.5 2.5H6M10 2.5h2.5a1 1 0 0 1 1 1V6M13.5 10v2.5a1 1 0 0 1-1 1H10M6 13.5H3.5a1 1 0 0 1-1-1V10"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setViewMode("detailed")}
            className="absolute right-1 bottom-1 inline-flex items-center gap-1.5 rounded-full border border-hairline bg-carbon/90 px-3 py-1.5 font-mono text-[11px] text-ash backdrop-blur-md transition-colors hover:border-copper/45 hover:text-silkscreen"
          >
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <circle cx="7.2" cy="7.2" r="4.5" stroke="currentColor" strokeWidth="1.35" />
              <path
                d="M10.8 10.8L14 14M7.2 5.2v4M5.2 7.2h4"
                stroke="currentColor"
                strokeWidth="1.35"
                strokeLinecap="round"
              />
            </svg>
            <span>{viewLabels.detailed}</span>
          </button>
        )}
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
