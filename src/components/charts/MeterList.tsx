import { DEPTH_HIGH, DEPTH_LOW, type GroupStat } from "@/lib/stats";

/**
 * A meter list: one row per tool, a name, a bar and one number each.
 * Every row is a share of the same whole (everyone who answered), so the bars are
 * comparable. One hue, because the tools are one series: "share who used it".
 */
export function MeterList({ group, total }: { group: GroupStat; total: number }) {
  return (
    <section aria-labelledby={`group-${group.id}`}>
      <h3 id={`group-${group.id}`} className="mb-4 font-display text-lead font-bold">
        {group.label}
      </h3>
      <ul className="flex flex-col gap-4">
        {group.tools.map((tool) => {
          const width = total === 0 ? 0 : (tool.count / total) * 100;
          const description = `${tool.label}: ${tool.count} of ${total} people, ${tool.percent}%`;
          return (
            <li
              key={tool.id}
              title={description}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 gap-y-2"
            >
              <span className="text-body">{tool.label}</span>
              <span className="text-right text-body font-semibold">{tool.percent}%</span>
              <div
                role="img"
                aria-label={description}
                className="relative col-span-2 h-3 rounded-[4px] bg-teal-tint"
              >
                {tool.count > 0 ? (
                  <div
                    className="h-full min-w-[2px] rounded-r-[4px] bg-chart-1 transition-[width] duration-300"
                    style={{ width: `${width}%` }}
                  />
                ) : null}
                <span
                  aria-hidden="true"
                  className="absolute -top-1 -bottom-1 w-[1.5px] bg-ink-2/60"
                  style={{ left: `${DEPTH_LOW}%` }}
                />
                <span
                  aria-hidden="true"
                  className="absolute -top-1 -bottom-1 w-[1.5px] bg-ink-2/60"
                  style={{ left: `${DEPTH_HIGH}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
