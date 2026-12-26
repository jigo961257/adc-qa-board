import type { Metadata } from "next";
import { Suspense } from "react";
import { ScreenBoard } from "@/components/ScreenBoard";
import { SiteShell } from "@/components/SiteShell";

export const metadata: Metadata = { title: "Questions · ADC Meetup" };

export default function ScreenPage() {
  return (
    <SiteShell label="// ON SCREEN" title="Questions from the room" nav={false} wide>
      <Suspense fallback={<div className="card h-96 animate-pulse bg-panel" aria-busy="true" />}>
        <ScreenBoard />
      </Suspense>
    </SiteShell>
  );
}
