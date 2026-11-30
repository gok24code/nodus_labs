import React from "react";
import type { Metadata } from "next";
import { AdminDashboard } from "@/components/AdminDashboard";
import {
  getRecentAdminSecurityEvents,
  isAdminAuthenticated,
  isAdminConfigured,
} from "@/lib/admin-security";
import { listContributors } from "@/lib/contributors-store";
import { getR2StorageStatus } from "@/lib/r2-storage";
import { getTrafficAnalytics } from "@/lib/traffic";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Restricted Console",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated();
  const configured = isAdminConfigured();

  // Fail-closed SSR: NEVER hydrate sensitive contributors/traffic/storage data before auth
  if (!authenticated) {
    return (
      <AdminDashboard
        initialAuthenticated={false}
        initialConfigured={configured}
        initialContributors={[]}
        initialTraffic={null}
        initialStorage={null}
        initialSecurityEvents={[]}
      />
    );
  }

  const [contributors, traffic] = await Promise.all([
    listContributors().catch(() => []),
    getTrafficAnalytics("24h").catch(() => null),
  ]);

  return (
    <AdminDashboard
      initialAuthenticated={true}
      initialConfigured={configured}
      initialContributors={contributors}
      initialTraffic={traffic}
      initialStorage={getR2StorageStatus()}
      initialSecurityEvents={getRecentAdminSecurityEvents()}
    />
  );
}
