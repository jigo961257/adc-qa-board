export type Slice = {
  key: string;
  label: string;
  count: number;
  percent: number;
  /** A CSS colour, normally a chart token such as var(--chart-1). */
  color: string;
};

type Props = {
  slices: Slice[];
  total: number;
  /** Names the chart for screen readers. */
  name: string;
  centerValue: string;
  centerLabel: string;
};

const RADIUS = 72;
const STROKE = 26;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const GAP = 2; // surface-coloured gap between segments, in viewBox units

/**
 * One whole split into a few parts (here: one role per person, so the parts add up).
 * Every segment is also in the legend and in the table view, so the chart never
 * depends on colour or hover alone.
 */
export function Donut({ slices, total, name, centerValue, centerLabel }: Props) {
  const arcs = slices
    .filter((slice) => slice.count > 0)
    .reduce<{ slice: Slice; start: number; length: number }[]>((all, slice) => {
      const start = all.length ? all[all.length - 1].start + all[all.length - 1].length : 0;
      return [...all, { slice, start, length: (slice.count / total) * CIRCUMFERENCE }];
    }, []);

  const summary = slices.map((slice) => `${slice.label} ${slice.count}`).join(", ");

  return (
    <div className="flex flex-col items-center gap-8 sm:flex-row sm:gap-12">
      <svg
        viewBox="0 0 200 200"
        className="size-56 shrink-0 sm:size-64"
        role="img"
        aria-label={`${name}: ${summary}. ${total} in total.`}
      >
        {arcs.map(({ slice, start, length }) => {
          const dash = Math.max(length - GAP, 1);
          return (
            <circle
              key={slice.key}
              cx="100"
              cy="100"
              r={RADIUS}
              fill="none"
              stroke={slice.color}
              strokeWidth={STROKE}
              strokeDasharray={`${dash} ${CIRCUMFERENCE - dash}`}
              strokeDashoffset={-(start + GAP / 2)}
              transform="rotate(-90 100 100)"
              className="transition-opacity hover:opacity-80"
            >
              <title>{`${slice.label}: ${slice.count} of ${total} (${slice.percent}%)`}</title>
            </circle>
          );
        })}
        <text
          x="100"
          y="104"
          textAnchor="middle"
          className="fill-ink font-display text-[30px] font-bold"
        >
          {centerValue}
        </text>
        <text x="100" y="126" textAnchor="middle" className="fill-ink-2 text-[12px]">
          {centerLabel}
        </text>
      </svg>

      <ul className="flex w-full max-w-sm flex-col gap-3">
        {slices.map((slice) => (
          <li key={slice.key} className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="size-3 shrink-0 rounded-[3px]"
              style={{ background: slice.color }}
            />
            <span className="flex-1 text-body">{slice.label}</span>
            <span className="text-body font-semibold tabular-nums">{slice.count}</span>
            <span className="w-12 text-right text-body text-ink-2 tabular-nums">
              {slice.percent}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
