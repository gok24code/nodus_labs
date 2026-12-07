import React from "react";
import { HomeClient } from "@/components/HomeClient";
import { ensureStorageInitialized } from "@/lib/r2-storage";

export default async function HomePage() {
  await ensureStorageInitialized({ timeoutMs: 2500 }).catch(() => undefined);
  return <HomeClient />;
}
