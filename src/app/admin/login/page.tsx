import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginPanel } from "@/components/LoginPanel";
import { SiteShell } from "@/components/SiteShell";

export const metadata: Metadata = { title: "Host login · ADC Meetup", robots: { index: false } };

export default function AdminLoginPage() {
  return (
    <SiteShell label="// HOST" title="Host login" intro="Only the speaker needs this page." nav={false}>
      <Suspense fallback={<div className="card h-48 max-w-md animate-pulse bg-panel" aria-busy="true" />}>
        <LoginPanel />
      </Suspense>
    </SiteShell>
  );
}
