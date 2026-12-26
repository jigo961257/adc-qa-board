import type { Metadata } from "next";
import { Suspense } from "react";
import { Results } from "@/components/Results";
import { SiteShell } from "@/components/SiteShell";

export const metadata: Metadata = { title: "Who is in the room · ADC Meetup" };

export default function ResultsPage() {
  return (
    <SiteShell
      label="// LIVE ROOM"
      title="Who is in the room"
      intro="Live results of the 1-minute survey. Totals only, no names."
      wide
    >
      <Suspense fallback={<div className="card h-96 animate-pulse bg-panel" aria-busy="true" />}>
        <Results />
      </Suspense>
    </SiteShell>
  );
}
