import { Check, ListVideo, Users } from "lucide-react"
import Link from "next/link"

import Thumbnail from "@/components/thumbnail"
import type { CommunityCourse } from "@/types/community"

/** 6980 → "1 h 56 min", 840 → "14 min". */
const length = (seconds: number) => {
  const m = Math.round(seconds / 60)
  if (m < 60) return `${m} min`
  return m % 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m / 60} h`
}

/** One course in the community: thumbnail, title, channel, size and how many people learn it. */
export default function CommunityCard({ course }: { course: CommunityCourse }) {
  return (
    <Link
      href={`/courses/${course.slug}`}
      className="group flex w-full min-w-0 flex-col gap-3 rounded-card bg-paper p-3.5 shadow-float transition-transform hover:-translate-y-0.5 focus-visible:ring-3 focus-visible:ring-violet/40 focus-visible:outline-none"
    >
      <div className="relative">
        <Thumbnail
          src={course.thumbnailUrl}
          sizes="(min-width: 1024px) 340px, (min-width: 640px) 45vw, 100vw"
        />
        {course.joined && (
          <span className="absolute top-2.5 left-2.5 flex items-center gap-1 rounded-full bg-paper/90 px-2.5 py-1 text-xs font-bold text-teal-deep backdrop-blur-sm">
            <Check className="size-3.5" strokeWidth={3} aria-hidden />
            In your courses
          </span>
        )}
        {course.kind === "playlist" && (
          <span className="absolute top-2.5 right-2.5 flex items-center gap-1 rounded-full bg-ink/80 px-2.5 py-1 text-xs font-bold text-white backdrop-blur-sm">
            <ListVideo className="size-3.5" aria-hidden />
            Playlist
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 px-1.5 pb-1">
        <h3 className="line-clamp-2 type-h4 text-ink group-hover:underline">
          {course.title}
        </h3>
        {course.channel && (
          <p className="truncate text-sm text-slate">{course.channel}</p>
        )}
        <p className="mt-auto flex flex-wrap items-center gap-x-1.5 pt-2 text-sm text-slate-muted">
          <span>
            {course.lessons} lesson{course.lessons === 1 ? "" : "s"}
          </span>
          <span aria-hidden>·</span>
          <span>{length(course.totalSeconds)}</span>
          <span aria-hidden>·</span>
          <span className="flex items-center gap-1">
            <Users className="size-3.5" aria-hidden />
            {course.learners} learner{course.learners === 1 ? "" : "s"}
          </span>
        </p>
      </div>
    </Link>
  )
}
