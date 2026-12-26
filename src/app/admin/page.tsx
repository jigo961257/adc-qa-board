import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminPanel } from "@/components/AdminPanel";
import { SiteShell } from "@/components/SiteShell";

export const metadata: Metadata = { title: "Host panel · ADC Meetup", robots: { index: false } };

export default function AdminPage() {
  return (
    <SiteShell label="// HOST" title="Host panel" nav={false} wide>
      <Suspense fallback={<div className="card h-96 animate-pulse bg-panel" aria-busy="true" />}>
        <AdminPanel />
      </Suspense>
    </SiteShell>
  );
}
