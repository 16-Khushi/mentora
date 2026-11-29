import type { DailyPoint } from "@/types/admin"

/** "2026-11-30" → "30 Nov" */
const short = (day: string) =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  })

/**
 * One series, one bar per day: thin violet bars with rounded tops on a recessive baseline.
 * Hovering or focusing a bar shows its day and value. A table view sits underneath for anyone
 * who can't use the chart. No legend: the card title names the series.
 */
export default function DailyBars({
  title,
  unit,
  points,
}: {
  title: string
  /** Singular noun for the tooltip: "learner" → "3 learners". */
  unit: string
  points: DailyPoint[]
}) {
  const total = points.reduce((s, p) => s + p.n, 0)
  const top = Math.max(1, ...points.map((p) => p.n))
  const label = (n: number) => `${n} ${unit}${n === 1 ? "" : "s"}`
  const mid = Math.floor(points.length / 2)

  return (
    <figure className="flex min-w-0 flex-col gap-4 rounded-card bg-paper p-5 shadow-float sm:p-6">
      <figcaption className="flex items-baseline justify-between gap-3">
        <span className="font-bold text-ink">{title}</span>
        <span className="text-sm text-slate-muted tabular-nums">
          {label(total)} in {points.length} days
        </span>
      </figcaption>

      <div className="flex gap-2">
        {/* y axis: just the top value and zero */}
        <div
          aria-hidden
          className="flex h-40 flex-col justify-between text-right text-xs text-slate-muted tabular-nums"
        >
          <span>{top}</span>
          <span>0</span>
        </div>
        <div className="relative flex h-40 min-w-0 flex-1 items-end gap-[2px] border-b border-line">
          {/* a faint gridline at the top value */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 border-t border-dashed border-line"
          />
          {points.map((p) => (
            <div
              key={p.day}
              tabIndex={0}
              aria-label={`${short(p.day)}: ${label(p.n)}`}
              className="group relative flex h-full min-w-0 flex-1 items-end outline-none"
            >
              <div
                className="w-full rounded-t-[4px] bg-violet transition-opacity group-hover:opacity-80 group-focus-visible:ring-2 group-focus-visible:ring-violet/40"
                style={{
                  height: p.n ? `${Math.max(2, (100 * p.n) / top)}%` : 0,
                }}
              />
              <div
                role="tooltip"
                className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 rounded-control bg-ink px-2.5 py-1.5 text-xs whitespace-nowrap text-white shadow-float group-hover:block group-focus-visible:block"
              >
                <span className="font-bold tabular-nums">{label(p.n)}</span>
                <span className="text-white/70"> · {short(p.day)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div
        aria-hidden
        className="-mt-2 flex justify-between pl-6 text-xs text-slate-muted"
      >
        <span>{short(points[0].day)}</span>
        <span>{short(points[mid].day)}</span>
        <span>Today</span>
      </div>

      <details className="text-sm text-slate">
        <summary className="cursor-pointer text-slate-muted hover:text-ink">
          Show as table
        </summary>
        <table className="mt-2 w-full tabular-nums">
          <thead>
            <tr className="text-left text-slate-muted">
              <th className="py-1 font-semibold">Day</th>
              <th className="py-1 text-right font-semibold">
                {unit[0].toUpperCase() + unit.slice(1)}s
              </th>
            </tr>
          </thead>
          <tbody>
            {[...points].reverse().map((p) => (
              <tr key={p.day} className="border-t border-line">
                <td className="py-1">{short(p.day)}</td>
                <td className="py-1 text-right">{p.n}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  )
}
