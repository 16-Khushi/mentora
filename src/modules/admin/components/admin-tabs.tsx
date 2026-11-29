import { BookOpen, ChartColumn, Users } from "lucide-react"
import Link from "next/link"

import { cn } from "@/lib/utils"

export const ADMIN_TABS = [
  { id: "overview", label: "Overview", icon: ChartColumn },
  { id: "courses", label: "Courses", icon: BookOpen },
  { id: "learners", label: "Learners", icon: Users },
] as const

export type AdminTab = (typeof ADMIN_TABS)[number]["id"]

export const isAdminTab = (v: unknown): v is AdminTab =>
  ADMIN_TABS.some((t) => t.id === v)

/**
 * The tab row. Each tab is a link (/admin?tab=…), so switching loads only that tab's data, and
 * a tab can be bookmarked or reloaded.
 */
export default function AdminTabs({
  active,
  counts,
}: {
  active: AdminTab
  /** Shown next to a tab's name, e.g. how many learners there are. */
  counts: Partial<Record<AdminTab, number>>
}) {
  return (
    <nav
      aria-label="Admin sections"
      className="-mx-1 [scrollbar-width:none] overflow-x-auto px-1"
    >
      <ul className="inline-flex gap-1 rounded-full border border-line bg-paper p-1 shadow-float">
        {ADMIN_TABS.map(({ id, label, icon: Icon }) => {
          const on = id === active
          return (
            <li key={id}>
              <Link
                href={id === "overview" ? "/admin" : `/admin?tab=${id}`}
                scroll={false}
                aria-current={on ? "page" : undefined}
                className={cn(
                  "flex h-10 items-center gap-2 rounded-full px-4 font-semibold whitespace-nowrap transition-colors focus-visible:ring-3 focus-visible:ring-violet/40 focus-visible:outline-none",
                  on
                    ? "bg-ink text-white"
                    : "text-slate hover:bg-lavender/60 hover:text-ink"
                )}
              >
                <Icon className="size-4" strokeWidth={2} aria-hidden />
                {label}
                {counts[id] !== undefined && (
                  <span
                    className={cn(
                      "text-sm tabular-nums",
                      on ? "text-white/70" : "text-slate-muted"
                    )}
                  >
                    {counts[id]}
                  </span>
                )}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
