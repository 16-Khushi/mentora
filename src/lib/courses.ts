import { and, eq, max, sql } from "drizzle-orm"

import { db } from "@/db"
import {
  courses,
  courseSteps,
  courseVideos,
  enrollments,
  videos,
  videoTranscripts,
} from "@/db/schema"
import { BUILD_COURSE, inngest } from "@/inngest/client"

import { fetchTranscript } from "./transcript"
import { fetchCourseSource, parseYouTubeUrl, YouTubeError } from "./youtube"

/** "Let's build GPT: from scratch!" → "lets-build-gpt-from-scratch-k3x9q2" (unique). */
export function makeSlug(title: string) {
  const base = title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/['’]/g, "") // "Let's" → "lets", not "let-s"
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "")
  const suffix = Math.random().toString(36).slice(2, 8)
  return `${base || "course"}-${suffix}`
}

/** No sign of life for this long and a waiting build is treated as stuck (Inngest never ran it). */
const QUEUED_STALL_MS = 3 * 60 * 1000
/** A running build writes a log row every step; nothing for this long means it died. */
const RUNNING_STALL_MS = 15 * 60 * 1000
export const STALLED_ERROR =
  "This build stopped partway. Press Try again to restart it."
const SEND_FAILED_ERROR =
  "We couldn't start building this course. Press Try again in a moment."
/** Longer single videos skip the caption check before the build screen (it can take minutes). */
const PRECHECK_MAX_SECONDS = 2 * 60 * 60

/**
 * Marks a build as failed when it has gone quiet: still waiting after QUEUED_STALL_MS, or no step
 * started or finished for RUNNING_STALL_MS. Then the build screen shows Try again, and pasting the
 * link again rebuilds it, instead of "Getting ready…" forever. Returns the status after the check.
 */
export async function failIfStalled(course: {
  id: string
  status: (typeof courses.$inferSelect)["status"]
  createdAt: Date
}) {
  const waiting = course.status === "queued"
  if (!waiting && course.status !== "reading" && course.status !== "building")
    return course.status
  const [row] = await db
    .select({
      started: max(courseSteps.startedAt),
      finished: max(courseSteps.finishedAt),
    })
    .from(courseSteps)
    .where(eq(courseSteps.courseId, course.id))
  const last = Math.max(
    course.createdAt.getTime(),
    row?.started?.getTime() ?? 0,
    row?.finished?.getTime() ?? 0
  )
  if (Date.now() - last < (waiting ? QUEUED_STALL_MS : RUNNING_STALL_MS))
    return course.status
  // Only if it's still in the state we looked at, so a build that just moved on isn't failed.
  await db
    .update(courses)
    .set({ status: "failed", error: STALLED_ERROR })
    .where(and(eq(courses.id, course.id), eq(courses.status, course.status)))
  return "failed" as const
}

/**
 * Sends the build to Inngest. A "queued" row in the build log marks when it was sent (the build
 * screen ignores it; failIfStalled reads it). If the send itself fails, the course is marked
 * failed straight away, so it never sits in "Getting ready…".
 */
async function queueBuild(courseId: string) {
  const now = new Date()
  await db
    .insert(courseSteps)
    .values({
      courseId,
      key: "queued",
      label: "Waiting to start",
      status: "done",
      startedAt: now,
      finishedAt: now,
    })
    .onConflictDoUpdate({
      target: [courseSteps.courseId, courseSteps.key],
      set: { startedAt: now, finishedAt: now },
    })
  try {
    await inngest.send({ name: BUILD_COURSE, data: { courseId } })
  } catch (error) {
    console.error("[courses] couldn't send the build to Inngest", error)
    await db
      .update(courses)
      .set({ status: "failed", error: SEND_FAILED_ERROR })
      .where(eq(courses.id, courseId))
  }
}

/** Puts an existing course back in the queue and starts its build again. */
async function rebuild(courseId: string) {
  await db
    .update(courses)
    .set({ status: "queued", progress: 0, error: null })
    .where(eq(courses.id, courseId))
  await queueBuild(courseId)
}

/** The course already made from this video or playlist, if any. */
async function findCourse(kind: "video" | "playlist", sourceId: string) {
  const [row] = await db
    .select({
      id: courses.id,
      slug: courses.slug,
      status: courses.status,
      createdAt: courses.createdAt,
    })
    .from(courses)
    .where(and(eq(courses.sourceType, kind), eq(courses.sourceId, sourceId)))
  return row
}

/**
 * Turns a pasted link into a course for this learner, and returns its slug.
 *
 * - The same video or playlist always maps to one course. If someone already built it, the learner
 *   just joins it: no AI cost, ready instantly. A course whose build failed is rebuilt.
 * - Otherwise the course is saved and the background build starts (src/inngest/build-course.ts).
 * - A single video without captions is refused here, before anything is saved.
 *
 * Throws YouTubeError with a message the learner can act on.
 */
export async function startCourse(
  input: string,
  userId: string
): Promise<{ slug: string; reused: boolean }> {
  const source = parseYouTubeUrl(input)
  if (!source)
    throw new YouTubeError(
      "That doesn't look like a YouTube video or playlist link."
    )
  const sourceId = source.kind === "video" ? source.videoId : source.playlistId

  const existing = await findCourse(source.kind, sourceId)
  if (existing) {
    await enroll(userId, existing.id)
    // A failed build, or one that went quiet, is started again.
    const status = await failIfStalled(existing)
    if (status === "failed") await rebuild(existing.id)
    return { slug: existing.slug, reused: status !== "failed" }
  }

  const found = await fetchCourseSource(source)

  // One video: check for captions now, so the learner hears "no captions" straight away.
  // The captions are kept, so the build doesn't fetch them again. Very long videos skip this:
  // their captions can take minutes to arrive, so the build screen fetches them instead.
  if (source.kind === "video" && found.totalSeconds <= PRECHECK_MAX_SECONDS) {
    const transcript = await fetchTranscript(source.videoId)
    if (!transcript) {
      throw new YouTubeError(
        "This video has no captions, so Mentora can't build a course from it. Try another video."
      )
    }
    await saveVideos(found.videos)
    await db
      .insert(videoTranscripts)
      .values({ videoId: source.videoId, lines: transcript.lines })
      .onConflictDoNothing()
  } else {
    await saveVideos(found.videos)
  }

  const [course] = await db
    .insert(courses)
    .values({
      slug: makeSlug(found.title),
      title: found.title,
      sourceType: found.kind,
      sourceId: found.sourceId,
      sourceUrl: found.url,
      totalSeconds: found.totalSeconds,
      createdBy: userId,
    })
    // Someone else pasted the same link a moment ago: join their course instead of failing.
    .onConflictDoNothing({ target: [courses.sourceType, courses.sourceId] })
    .returning({ id: courses.id, slug: courses.slug })
  if (!course) {
    const theirs = await findCourse(found.kind, found.sourceId)
    if (!theirs) throw new Error("Course vanished right after a conflict")
    await enroll(userId, theirs.id)
    return { slug: theirs.slug, reused: true }
  }
  await db.insert(courseVideos).values(
    found.videos.map((v, i) => ({
      courseId: course.id,
      videoId: v.id,
      position: i,
    }))
  )
  await enroll(userId, course.id)

  await queueBuild(course.id)
  return { slug: course.slug, reused: false }
}

async function saveVideos(
  list: Awaited<ReturnType<typeof fetchCourseSource>>["videos"]
) {
  if (!list.length) return
  // One statement for the whole playlist (150 videos used to be 150 round trips).
  await db
    .insert(videos)
    .values(
      list.map((v) => ({
        id: v.id,
        title: v.title,
        channelTitle: v.channelTitle,
        durationSeconds: v.durationSeconds,
        chapters: v.chapters,
        thumbnailUrl: v.thumbnailUrl,
      }))
    )
    .onConflictDoUpdate({
      target: videos.id,
      set: {
        title: sql`excluded.title`,
        channelTitle: sql`excluded.channel_title`,
        durationSeconds: sql`excluded.duration_seconds`,
        chapters: sql`excluded.chapters`,
        thumbnailUrl: sql`excluded.thumbnail_url`,
      },
    })
}

function enroll(userId: string, courseId: string) {
  return db
    .insert(enrollments)
    .values({ userId, courseId })
    .onConflictDoNothing()
}
