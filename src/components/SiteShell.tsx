import type { ReactNode } from "react";
import { NavLinks } from "@/components/NavLinks";

type Props = {
  label: string;
  title: string;
  intro?: string;
  wide?: boolean;
  nav?: boolean;
  children: ReactNode;
};

/** Page frame: header, content, footer. Static, so it is part of the prerendered shell. */
export function SiteShell({ label, title, intro, wide = false, nav = true, children }: Props) {
  return (
    <div
      className={`mx-auto flex min-h-dvh w-full flex-col px-4 py-8 sm:px-6 ${wide ? "max-w-5xl" : "max-w-2xl"}`}
    >
      <header className="mb-8">
        <div className="mb-4 flex items-center justify-between">
          <p className="mono-label">{label}</p>
          <p className="font-mono text-label font-semibold tracking-[0.08em] text-ink-2">ADC</p>
        </div>
        <h1 className="font-display text-title font-bold tracking-tight">{title}</h1>
        {intro ? <p className="mt-2 max-w-prose text-body text-ink-2">{intro}</p> : null}
        {nav ? <NavLinks /> : null}
      </header>
      <main className="flex-1">{children}</main>
      <footer className="mt-12 border-t border-line pt-4 text-meta text-ink-2">
        Nicknames only. Please do not post personal details. Everything on this site is deleted
        after the event.
      </footer>
    </div>
  );
}
