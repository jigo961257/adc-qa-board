"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/", label: "Board" },
  { href: "/survey", label: "Survey" },
  { href: "/results", label: "Results" },
];

export function NavLinks() {
  const pathname = usePathname();

  return (
    <nav aria-label="Main" className="-mx-1 mt-4 flex gap-2">
      {ITEMS.map(({ href, label }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex min-h-11 items-center rounded-control px-4 text-meta font-semibold transition-colors ${
              active ? "bg-teal-tint text-ink" : "text-ink-2 hover:bg-panel hover:text-ink"
            }`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
