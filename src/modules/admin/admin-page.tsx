import { CircleAlert, CircleCheck, LoaderCircle } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { notFound, redirect } from "next/navigation"

import SectionHeading from "@/components/section-heading"
import { isAdmin } from "@/lib/admin"
import { auth } from "@/lib/auth"
import { cn } from "@/lib/utils"
import type {
  AdminCourseRow,
  AdminLearnerRow,
  AdminOverview,
} from "@/types/admin"

import AdminTabs, { isAdminTab, type AdminTab } from "./components/admin-tabs"
import DailyBars from "./components/daily-bars"
import {
  CHART_DAYS,
  getCharts,
  getCourses,
  getLearners,
  getOverview,
} from "./queries"

const date = (d: Date) =>
  d.toLocaleDateString("en-GB", { day: "numeric", month: "short" })

/** "just now", "5 h ago", "3 d ago", or the date when it's older than a month. */
function ago(d: Date | null) {
  if (!d) return "Never"
  const h = (Date.now() - d.getTime()) / 3_600_000
  if (h < 1) return "Just now"
  if (h < 24) return `${Math.floor(h)} h ago`
  if (h < 24 * 30) return `${Math.floor(h / 24)} d ago`
  return date(d)
}

/** A headline number with what it counts and a small note under it. */
function Tile({
  label,
  value,
  note,
}: {
  label: string
  value: React.ReactNode
  note?: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-1 rounded-card bg-paper p-5 shadow-float">
      <span className="text-sm font-bold text-slate">{label}</span>
      <span className="font-fraunces text-4xl text-ink tabular-nums">
        {value}
      </span>
      {note && <span className="text-sm text-slate-muted">{note}</span>}
    </div>
  )
}

/** Course status as an icon + word, never colour alone. */
function Status({ status }: { status: AdminCourseRow["status"] }) {
  if (status === "ready")
    return (
      <span className="flex items-center gap-1.5 text-teal-deep">
        <CircleCheck className="size-4" aria-hidden /> Ready
      </span>
    )
  if (status === "failed")
    return (
      <span className="flex items-center gap-1.5 text-coral-deep">
        <CircleAlert className="size-4" aria-hidden /> Failed
      </span>
    )
  return (
    <span className="flex items-center gap-1.5 text-slate">
      <LoaderCircle className="size-4" aria-hidden /> Building
    </span>
  )
}

const TH =
  "px-3 py-2.5 text-left text-xs font-bold tracking-wider text-plum uppercase"
const TD = "px-3 py-2.5 align-top"

/** A white card holding a table that scrolls sideways on phones. */
function TableCard({
  minWidth,
  children,
}: {
  minWidth: string
  children: React.ReactNode
}) {
  return (
    <div className="overflow-x-auto rounded-card bg-paper shadow-float">
      <table
        className="w-full text-sm text-slate tabular-nums"
        style={{ minWidth }}
      >
        {children}
      </table>
    </div>
  )
}

// ---------------------------------------------------------------------------------------------
// Tabs
// ---------------------------------------------------------------------------------------------

async function OverviewTab({ o }: { o: AdminOverview }) {
  const charts = await getCharts()
  return (
    <>
      <section
        aria-label="Totals"
        className="grid grid-cols-2 gap-4 lg:grid-cols-3"
      >
        <Tile
          label="Learners"
          value={o.learners}
          note={`+${o.learnersThisWeek} this week`}
        />
        <Tile
          label="Active this week"
          value={o.activeThisWeek}
          note={
            o.learners
              ? `${Math.round((100 * o.activeThisWeek) / o.learners)}% of learners`
              : "No learners yet"
          }
        />
        <Tile
          label="Courses ready"
          value={o.coursesReady}
          note={`${o.coursesBuilding} building · ${o.coursesFailed} failed`}
        />
        <Tile
          label="Lessons finished"
          value={o.lessonsCompleted}
          note={`${o.hoursWatched} h watched`}
        />
        <Tile
          label="Quiz score"
          value={o.quizScore === null ? "–" : `${o.quizScore}%`}
          note="of all quiz answers right"
        />
        <Tile label="Placement tests" value={o.placementTests} note="taken" />
      </section>

      <section
        aria-label={`Daily charts, last ${CHART_DAYS} days`}
        className="grid gap-4 lg:grid-cols-3"
      >
        <DailyBars
          title="New learners"
          unit="learner"
          points={charts.signups}
        />
        <DailyBars
          title="Lessons finished"
          unit="lesson"
          points={charts.completions}
        />
        <DailyBars title="Courses built" unit="course" points={charts.builds} />
      </section>
    </>
  )
}

async function CoursesTab() {
  const rows = await getCourses()
  const failed = rows.filter((c) => c.status === "failed").length
  const popular = rows
    .filter((c) => c.status === "ready")
    .sort((a, b) => b.learners - a.learners || b.completions - a.completions)
    .slice(0, 10)

  return (
    <>
      <section aria-labelledby="popular" className="flex flex-col gap-3">
        <h2 id="popular" className="type-h3 text-ink">
          Most popular
        </h2>
        <TableCard minWidth="36rem">
          <thead className="border-b border-line">
            <tr>
              <th className={TH}>Course</th>
              <th className={cn(TH, "text-right")}>Learners</th>
              <th className={cn(TH, "text-right")}>Lessons</th>
              <th className={cn(TH, "text-right")}>Lessons finished</th>
            </tr>
          </thead>
          <tbody>
            {popular.map((c) => (
              <tr key={c.slug} className="border-t border-line first:border-0">
                <td className={TD}>
                  <Link
                    href={`/courses/${c.slug}`}
                    className="font-semibold text-ink hover:underline"
                  >
                    {c.title}
                  </Link>
                </td>
                <td className={cn(TD, "text-right")}>{c.learners}</td>
                <td className={cn(TD, "text-right")}>{c.lessons}</td>
                <td className={cn(TD, "text-right")}>{c.completions}</td>
              </tr>
            ))}
            {!popular.length && (
              <tr>
                <td colSpan={4} className={cn(TD, "text-slate-muted")}>
                  No finished courses yet.
                </td>
              </tr>
            )}
          </tbody>
        </TableCard>
      </section>

      <section aria-labelledby="all-courses" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="all-courses" className="type-h3 text-ink">
            Every build
          </h2>
          {failed > 0 && (
            <p className="text-sm text-slate-muted">
              {failed} failed. The Inngest dashboard has the full error for
              each.
            </p>
          )}
        </div>
        <TableCard minWidth="44rem">
          <thead className="border-b border-line">
            <tr>
              <th className={TH}>Course</th>
              <th className={TH}>Status</th>
              <th className={TH}>Started</th>
              <th className={cn(TH, "text-right")}>Lessons</th>
              <th className={cn(TH, "text-right")}>Learners</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.slug} className="border-t border-line first:border-0">
                <td className={TD}>
                  <Link
                    href={
                      c.status === "ready"
                        ? `/courses/${c.slug}`
                        : `/build/${c.slug}`
                    }
                    className="font-semibold text-ink hover:underline"
                  >
                    {c.title}
                  </Link>
                  {c.error && (
                    <p className="mt-0.5 text-xs text-slate-muted">{c.error}</p>
                  )}
                </td>
                <td className={TD}>
                  <Status status={c.status} />
                </td>
                <td className={cn(TD, "whitespace-nowrap")}>
                  {ago(c.createdAt)}
                </td>
                <td className={cn(TD, "text-right")}>{c.lessons}</td>
                <td className={cn(TD, "text-right")}>{c.learners}</td>
              </tr>
            ))}
            {!rows.length && (
              <tr>
                <td colSpan={5} className={cn(TD, "text-slate-muted")}>
                  No courses yet.
                </td>
              </tr>
            )}
          </tbody>
        </TableCard>
      </section>
    </>
  )
}

function LearnerRow({ u }: { u: AdminLearnerRow }) {
  return (
    <tr className="border-t border-line first:border-0">
      <td className={TD}>
        <div className="flex items-center gap-3">
          {u.image ? (
            <Image
              src={u.image}
              alt=""
              width={32}
              height={32}
              className="size-8 shrink-0 rounded-full"
            />
          ) : (
            <span className="size-8 shrink-0 rounded-full bg-lavender" />
          )}
          <div className="min-w-0">
            <p className="truncate font-semibold text-ink">
              {u.name ?? "No name"}
            </p>
            <p className="truncate text-xs text-slate-muted">{u.email}</p>
          </div>
        </div>
      </td>
      <td className={cn(TD, "whitespace-nowrap")}>{date(u.joinedAt)}</td>
      <td className={cn(TD, "text-right")}>{u.courses}</td>
      <td className={cn(TD, "text-right")}>{u.lessonsDone}</td>
      <td className={cn(TD, "whitespace-nowrap")}>{ago(u.lastActive)}</td>
    </tr>
  )
}

async function LearnersTab({ total }: { total: number }) {
  const learners = await getLearners(200)
  return (
    <section aria-labelledby="learners" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="learners" className="type-h3 text-ink">
          Newest first
        </h2>
        {total > learners.length && (
          <p className="text-sm text-slate-muted">
            Showing the newest {learners.length} of {total}.
          </p>
        )}
      </div>
      <TableCard minWidth="40rem">
        <thead className="border-b border-line">
          <tr>
            <th className={TH}>Learner</th>
            <th className={TH}>Joined</th>
            <th className={cn(TH, "text-right")}>Courses</th>
            <th className={cn(TH, "text-right")}>Lessons done</th>
            <th className={TH}>Last active</th>
          </tr>
        </thead>
        <tbody>
          {learners.map((u) => (
            <LearnerRow key={u.id} u={u} />
          ))}
          {!learners.length && (
            <tr>
              <td colSpan={5} className={cn(TD, "text-slate-muted")}>
                No learners yet.
              </td>
            </tr>
          )}
        </tbody>
      </TableCard>
    </section>
  )
}

// ---------------------------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------------------------

const LEADS: Record<AdminTab, string> = {
  overview: `Totals across the whole site, and the last ${CHART_DAYS} days day by day (UTC).`,
  courses: "Which courses people learn from, and how every build went.",
  learners: "Who signed up, and how far each of them has got.",
}

/**
 * Admin: how Mentora is being used, in three tabs (?tab=overview | courses | learners). Only for
 * the emails in ADMIN_EMAILS; everyone else gets a 404, so the page doesn't reveal it exists.
 */
export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const [{ tab: raw }, session] = await Promise.all([searchParams, auth()])
  if (!session?.user?.id) redirect("/login")
  if (!isAdmin(session.user.email)) notFound()
  const tab: AdminTab = isAdminTab(raw) ? raw : "overview"

  // The totals are cheap and give the tabs their counts, so every tab loads them.
  const o = await getOverview()
  const courseCount = o.coursesReady + o.coursesBuilding + o.coursesFailed

  return (
    <div className="page-container flex flex-col gap-6 py-8 lg:py-12">
      <SectionHeading
        as="h1"
        eyebrow="Admin"
        title={
          <>
            How Mentora is <em className="text-violet">doing.</em>
          </>
        }
        lead={LEADS[tab]}
      />
      <AdminTabs
        active={tab}
        counts={{ courses: courseCount, learners: o.learners }}
      />
      <div className="flex flex-col gap-8">
        {tab === "overview" && <OverviewTab o={o} />}
        {tab === "courses" && <CoursesTab />}
        {tab === "learners" && <LearnersTab total={o.learners} />}
      </div>
    </div>
  )
}
