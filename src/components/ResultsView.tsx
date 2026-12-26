import Link from "next/link";
import { Donut, type Slice } from "@/components/charts/Donut";
import { MeterList } from "@/components/charts/MeterList";
import { ChartIcon } from "@/components/icons";
import { DEPTH_HIGH, DEPTH_LOW, type Stats } from "@/lib/stats";
import type { RoleKey } from "@/lib/tools";

// Colour follows the role, never its rank, so a role keeps its colour as the numbers change.
const ROLE_COLOR: Record<RoleKey, string> = {
  STUDENT: "var(--chart-1)",
  FREELANCER: "var(--chart-2)",
  EMPLOYEE: "var(--chart-3)",
  OTHER: "var(--chart-other)",
};

const ROLE_SHORT: Record<RoleKey, string> = {
  STUDENT: "Students",
  FREELANCER: "Freelancers",
  EMPLOYEE: "Employees",
  OTHER: "Other",
};

function EmptyResults() {
  return (
    <div className="card flex flex-col items-center gap-3 py-12 text-center">
      <ChartIcon className="size-8 text-teal" />
      <p className="font-display text-lead font-bold">No responses yet</p>
      <p className="max-w-sm text-body text-ink-2">
        Take the one-minute survey and the room shows up here.
      </p>
      <Link href="/survey" className="btn btn-primary mt-2">
        Take the survey
      </Link>
    </div>
  );
}

type Row = { label: string; count: number; percent: number };

function DataTable({ caption, head, rows }: { caption: string; head: string; rows: Row[] }) {
  return (
    <table className="w-full text-left text-body">
      <caption className="mb-2 text-left font-semibold">{caption}</caption>
      <thead>
        <tr className="border-b border-line text-meta font-bold">
          <th scope="col" className="py-2 pr-4">
            {head}
          </th>
          <th scope="col" className="py-2 text-right">
            People
          </th>
          <th scope="col" className="py-2 pl-4 text-right">
            Share
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.label} className="border-b border-line">
            <th scope="row" className="py-2 pr-4 font-semibold">
              {row.label}
            </th>
            <td className="py-2 text-right tabular-nums">{row.count}</td>
            <td className="py-2 pl-4 text-right tabular-nums">{row.percent}%</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function ResultsView({ stats }: { stats: Stats }) {
  if (stats.total === 0) return <EmptyResults />;

  const slices: Slice[] = stats.roles.map((role) => ({
    key: role.key,
    label: role.label,
    count: role.count,
    percent: role.percent,
    color: ROLE_COLOR[role.key],
  }));
  const largest = stats.roles.reduce((best, role) => (role.count > best.count ? role : best));

  return (
    <div className="flex flex-col gap-12">
      <section aria-label="Responses so far" className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <p className="font-display text-hero font-bold tracking-tight">{stats.total}</p>
        <p className="text-lead text-ink-2">
          {stats.total === 1 ? "response" : "responses"} so far
        </p>
      </section>

      <section aria-labelledby="roles-title">
        <h2 id="roles-title" className="mb-6 font-display text-lead font-bold">
          Who is here
        </h2>
        <Donut
          slices={slices}
          total={stats.total}
          name="Who is in the room"
          centerValue={`${largest.percent}%`}
          centerLabel={ROLE_SHORT[largest.key]}
        />
      </section>

      <section aria-labelledby="tools-title" className="flex flex-col gap-8">
        <div>
          <h2 id="tools-title" className="font-display text-lead font-bold">
            Tools people have used
          </h2>
          <p className="mt-1 max-w-prose text-body text-ink-2">
            Share of the room that ticked each tool. People tick several, so the bars do not add up
            to 100%.
          </p>
          <p className="mt-2 text-meta text-ink-2">
            Ticks mark {DEPTH_LOW}% and {DEPTH_HIGH}%. Under {DEPTH_LOW}%: I explain it. Over{" "}
            {DEPTH_HIGH}%: I skim it.
          </p>
        </div>
        <div className="grid gap-12 lg:grid-cols-2">
          {stats.groups.map((group) => (
            <MeterList key={group.id} group={group} total={stats.total} />
          ))}
        </div>
      </section>

      <details className="card">
        <summary className="min-h-11 cursor-pointer py-2 font-semibold">Table view</summary>
        <div className="mt-4 flex flex-col gap-8">
          <DataTable
            caption="Who is in the room"
            head="Role"
            rows={stats.roles.map(({ label, count, percent }) => ({ label, count, percent }))}
          />
          {stats.groups.map((group) => (
            <DataTable key={group.id} caption={group.label} head="Tool" rows={group.tools} />
          ))}
        </div>
      </details>
    </div>
  );
}
