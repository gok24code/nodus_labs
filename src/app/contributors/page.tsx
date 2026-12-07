import React from "react";
import type { Metadata } from "next";
import { ContributorsPageClient } from "@/components/ContributorsPageClient";
import { listContributors } from "@/lib/contributors-store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contributors & Global Network",
  description:
    "Explore the live global network of verified Nodus Labs participants, organizations, and core engineering contributors.",
  alternates: {
    canonical: "/contributors",
  },
  openGraph: {
    title: "Contributors & Global Network | Nodus Labs",
    description:
      "Verified organizations and core team contributors advancing Nodus Labs' 3-phase Edge AI roadmap.",
    url: "/contributors",
    type: "website",
  },
};

export default async function ContributorsPage() {
  const contributors = await listContributors();
  return <ContributorsPageClient initialContributors={contributors} />;
}
