import { count, desc, eq, inArray } from "drizzle-orm"

import { db } from "@/db"
import {
  courses,
  courseVideos,
  enrollments,
  lessons,
  videos,
} from "@/db/schema"
import type {
  CommunityCourse,
  CommunityView,
  LengthFilter,
} from "@/types/community"

/** How many courses show before "Load more". */
export const COMMUNITY_PAGE = 12

/** Seconds range for each length filter. */
const LENGTHS: Record<Exclude<LengthFilter, "any">, [number, number]> = {
  short: [0, 3600],
  medium: [3600, 5 * 3600],
  long: [5 * 3600, Infinity],
}

/**
 * Every finished course, with what a card needs. All courses are public: whoever builds one adds
 * it to the community, and opening one adds it to your own courses.
 */
async function listAll(userId: string | null): Promise<CommunityCourse[]> {
  const list = await db
    .select({
      id: courses.id,
      slug: courses.slug,
      title: courses.title,
      sourceType: courses.sourceType,
      totalSeconds: courses.totalSeconds,
      readyAt: courses.readyAt,
      createdAt: courses.createdAt,
    })
    .from(courses)
    .where(eq(courses.status, "ready"))
    .orderBy(desc(courses.readyAt), desc(courses.createdAt))
  if (!list.length) return []
  const ids = list.map((c) => c.id)

  const [vids, lessonCounts, learnerCounts, mine] = await Promise.all([
    db
      .select({
        courseId: courseVideos.courseId,
        position: courseVideos.position,
        channel: videos.channelTitle,
        thumbnailUrl: videos.thumbnailUrl,
      })
      .from(courseVideos)
      .innerJoin(videos, eq(videos.id, courseVideos.videoId))
      .where(inArray(courseVideos.courseId, ids)),
    db
      .select({ courseId: lessons.courseId, n: count() })
      .from(lessons)
      .where(inArray(lessons.courseId, ids))
      .groupBy(lessons.courseId),
    db
      .select({ courseId: enrollments.courseId, n: count() })
      .from(enrollments)
      .where(inArray(enrollments.courseId, ids))
      .groupBy(enrollments.courseId),
    userId
      ? db
          .select({ courseId: enrollments.courseId })
          .from(enrollments)
          .where(eq(enrollments.userId, userId))
      : Promise.resolve([]),
  ])

  const joined = new Set(mine.map((m) => m.courseId))
  return list.map((c) => {
    const first = vids
      .filter((v) => v.courseId === c.id)
      .sort((a, b) => a.position - b.position)[0]
    return {
      slug: c.slug,
      title: c.title,
      kind: c.sourceType,
      channel: first?.channel ?? null,
      thumbnailUrl: first?.thumbnailUrl ?? null,
      totalSeconds: c.totalSeconds,
      lessons: lessonCounts.find((l) => l.courseId === c.id)?.n ?? 0,
      learners: learnerCounts.find((l) => l.courseId === c.id)?.n ?? 0,
      joined: joined.has(c.id),
      readyAt: (c.readyAt ?? c.createdAt).getTime(),
    }
  })
}

/**
 * The community list for one view: search, filters and sort, then the first `show` courses.
 * Filtering runs in memory, which is fine at hackathon size (a few hundred courses at most).
 */
export async function getCommunity(userId: string | null, view: CommunityView) {
  const all = await listAll(userId)
  const q = view.q.toLowerCase()

  const matches = all.filter((c) => {
    if (
      q &&
      !c.title.toLowerCase().includes(q) &&
      !c.channel?.toLowerCase().includes(q)
    ) {
      return false
    }
    if (view.length !== "any") {
      const [min, max] = LENGTHS[view.length]
      if (c.totalSeconds < min || c.totalSeconds >= max) return false
    }
    if (view.kind !== "any" && c.kind !== view.kind) return false
    if (view.hideJoined && c.joined) return false
    return true
  })

  const byNewest = (a: CommunityCourse, b: CommunityCourse) =>
    b.readyAt - a.readyAt
  matches.sort((a, b) => {
    if (view.sort === "popular")
      return b.learners - a.learners || byNewest(a, b)
    if (view.sort === "shortest") return a.totalSeconds - b.totalSeconds
    if (view.sort === "longest") return b.totalSeconds - a.totalSeconds
    return byNewest(a, b)
  })

  return {
    total: all.length,
    found: matches.length,
    courses: matches.slice(0, view.show),
  }
}

/** The most-learned finished courses, for the landing page. Newest breaks ties. */
export async function getPopularCourses(limit = 6) {
  const all = await listAll(null)
  return all
    .sort((a, b) => b.learners - a.learners || b.readyAt - a.readyAt)
    .slice(0, limit)
}
