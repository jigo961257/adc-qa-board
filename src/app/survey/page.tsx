import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteShell } from "@/components/SiteShell";
import { SurveyPanel } from "@/components/SurveyPanel";

export const metadata: Metadata = { title: "1-minute survey · ADC Meetup" };

export default function SurveyPage() {
  return (
    <SiteShell
      label="// 1-MINUTE SURVEY"
      title="Tune the session"
      intro="Tell me which tools you have already used. I use your answers to decide what to explain, what to demo and what to skip."
    >
      <Suspense fallback={<div className="card h-96 animate-pulse bg-panel" aria-busy="true" />}>
        <SurveyPanel />
      </Suspense>
    </SiteShell>
  );
}
