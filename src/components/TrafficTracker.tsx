"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

export function TrafficTracker() {
  const pathname = usePathname();
  const lastTrackedRef = useRef<{ path: string; ts: number }>({
    path: "",
    ts: 0,
  });

  useEffect(() => {
    if (!pathname) return;
    // Never track secret admin sessions
    if (pathname.startsWith("/admin")) return;

    const now = Date.now();
    // Deduplicate React strict-mode double-mounts within 3 seconds for the same path
    if (
      lastTrackedRef.current.path === pathname &&
      now - lastTrackedRef.current.ts < 3000
    ) {
      return;
    }
    lastTrackedRef.current = { path: pathname, ts: now };

    const payload = JSON.stringify({
      path: pathname,
      referer: typeof document !== "undefined" ? document.referrer : "",
    });

    fetch("/api/telemetry/ping", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
      credentials: "omit",
    }).catch(() => undefined);
  }, [pathname]);

  return null;
}
