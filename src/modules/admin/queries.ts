import { count, desc, eq, gte, isNotNull, max, sql } from "drizzle-orm"
import type { PgColumn, PgTable } from "drizzle-orm/pg-core"

import { db } from "@/db"
import {
  courses,
  enrollments,
  lessonProgress,
  lessons,
  placementResults,
  users,
} from "@/db/schema"
import type {
  AdminCharts,
  AdminCourseRow,
  AdminLearnerRow,
  AdminOverview,
  DailyPoint,
} from "@/types/admin"

const DAY = 24 * 60 * 60 * 1000
/** How many days the charts cover, today included. */
export const CHART_DAYS = 30

const daysAgo = (n: number) => new Date(Date.now() - n * DAY)

/** Rows per UTC day for a timestamp column, last CHART_DAYS days, with empty days as 0. */
async function daily(table: PgTable, column: PgColumn): Promise<DailyPoint[]> {
  const since = new Date(Date.now() - (CHART_DAYS - 1) * DAY)
  since.setUTCHours(0, 0, 0, 0)
  const day = sql<string>`to_char(date_trunc('day', ${column} at time zone 'UTC'), 'YYYY-MM-DD')`
  const rows = await db
    .select({ day, n: count() })
    .from(table)
    .where(gte(column, since))
    .groupBy(day)
  const byDay = new Map(rows.map((r) => [r.day, r.n]))
  return Array.from({ length: CHART_DAYS }, (_, i) => {
    const d = new Date(since.getTime() + i * DAY).toISOString().slice(0, 10)
    return { day: d, n: byDay.get(d) ?? 0 }
  })
}

/** The headline numbers. */
export async function getOverview(): Promise<AdminOverview> {
  const week = daysAgo(7)
  const [
    [learners],
    [learnersThisWeek],
    [active],
    statuses,
    [done],
    [quiz],
    [placements],
  ] = await Promise.all([
    db.select({ n: count() }).from(users),
    db.select({ n: count() }).from(users).where(gte(users.createdAt, week)),
    db
      .select({ n: sql<number>`count(distinct ${lessonProgress.userId})::int` })
      .from(lessonProgress)
      .where(gte(lessonProgress.updatedAt, week)),
    db
      .select({ status: courses.status, n: count() })
      .from(courses)
      .groupBy(courses.status),
    db
      .select({ n: count() })
      .from(lessonProgress)
      .where(isNotNull(lessonProgress.completedAt)),
    db
      .select({
        right: sql<number>`coalesce(sum(${lessonProgress.quizCorrect}), 0)::int`,
        total: sql<number>`coalesce(sum(${lessonProgress.quizTotal}), 0)::int`,
        watched: sql<number>`coalesce(sum(${lessonProgress.watchedSeconds}), 0)::bigint`,
      })
      .from(lessonProgress),
    db.select({ n: count() }).from(placementResults),
  ])
  const status = (s: string) => statuses.find((r) => r.status === s)?.n ?? 0

  return {
    learners: learners.n,
    learnersThisWeek: learnersThisWeek.n,
    activeThisWeek: active.n,
    coursesReady: status("ready"),
    coursesBuilding: status("queued") + status("reading") + status("building"),
    coursesFailed: status("failed"),
    lessonsCompleted: done.n,
    quizScore: quiz.total ? Math.round((100 * quiz.right) / quiz.total) : null,
    hoursWatched: Math.round(Number(quiz.watched) / 3600),
    placementTests: placements.n,
  }
}

/** New learners, lessons finished and courses built, per day. */
export async function getCharts(): Promise<AdminCharts> {
  const [signups, completions, builds] = await Promise.all([
    daily(users, users.createdAt),
    daily(lessonProgress, lessonProgress.completedAt),
    daily(courses, courses.readyAt),
  ])
  return { signups, completions, builds }
}

/** Every course with its size and use, newest first. Failed builds keep their error. */
export async function getCourses(): Promise<AdminCourseRow[]> {
  const [list, lessonCounts, learnerCounts, completionCounts] =
    await Promise.all([
      db
        .select({
          id: courses.id,
          slug: courses.slug,
          title: courses.title,
          status: courses.status,
          createdAt: courses.createdAt,
          error: courses.error,
        })
        .from(courses)
        .orderBy(desc(courses.createdAt))
        .limit(200),
      db
        .select({ courseId: lessons.courseId, n: count() })
        .from(lessons)
        .groupBy(lessons.courseId),
      db
        .select({ courseId: enrollments.courseId, n: count() })
        .from(enrollments)
        .groupBy(enrollments.courseId),
      db
        .select({ courseId: lessons.courseId, n: count() })
        .from(lessonProgress)
        .innerJoin(lessons, eq(lessons.id, lessonProgress.lessonId))
        .where(isNotNull(lessonProgress.completedAt))
        .groupBy(lessons.courseId),
    ])
  const n = (rows: { courseId: string; n: number }[], id: string) =>
    rows.find((r) => r.courseId === id)?.n ?? 0
  return list.map((c) => ({
    slug: c.slug,
    title: c.title,
    status: c.status,
    createdAt: c.createdAt,
    error: c.error,
    lessons: n(lessonCounts, c.id),
    learners: n(learnerCounts, c.id),
    completions: n(completionCounts, c.id),
  }))
}

/** The newest learners with how far they've got. */
export async function getLearners(limit = 50): Promise<AdminLearnerRow[]> {
  const list = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      image: users.image,
      joinedAt: users.createdAt,
    })
    .from(users)
    .orderBy(desc(users.createdAt))
    .limit(limit)
  if (!list.length) return []

  const [courseCounts, progress] = await Promise.all([
    db
      .select({ userId: enrollments.userId, n: count() })
      .from(enrollments)
      .groupBy(enrollments.userId),
    db
      .select({
        userId: lessonProgress.userId,
        done: sql<number>`count(${lessonProgress.completedAt})::int`,
        last: max(lessonProgress.updatedAt),
      })
      .from(lessonProgress)
      .groupBy(lessonProgress.userId),
  ])

  return list.map((u) => {
    const p = progress.find((r) => r.userId === u.id)
    return {
      ...u,
      courses: courseCounts.find((r) => r.userId === u.id)?.n ?? 0,
      lessonsDone: p?.done ?? 0,
      lastActive: p?.last ?? null,
    }
  })
}
