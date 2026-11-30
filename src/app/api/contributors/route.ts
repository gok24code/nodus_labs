import { NextResponse } from "next/server";
import { listContributors } from "@/lib/contributors-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const contributors = await listContributors();
    const participantsCount = contributors.filter(
      (item) => item.group === "participants"
    ).length;
    const teamCount = contributors.filter(
      (item) => item.group === "team"
    ).length;

    return NextResponse.json(
      {
        contributors,
        counts: {
          participants: participantsCount,
          team: teamCount,
          total: contributors.length,
        },
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to load contributors." },
      { status: 500 }
    );
  }
}
