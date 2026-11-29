import { ArrowRight } from "lucide-react"
import Link from "next/link"

import Reveal from "@/components/motion/reveal"
import SectionHeading from "@/components/section-heading"
import { buttonVariants } from "@/components/ui/button"
import CommunityCard from "@/modules/community/components/community-card"
import { getPopularCourses } from "@/modules/community/queries"

/**
 * Real courses people built, most-learned first. Visitors can look around; opening one, or
 * "Explore all courses" → a course, asks them to sign in and then lands them on that course.
 * Hidden until there's at least one finished course.
 */
export default async function CommunityCourses() {
  const courses = await getPopularCourses(6)
  if (!courses.length) return null

  return (
    <section
      id="courses"
      aria-labelledby="community-courses-title"
      className="page-container flex scroll-mt-24 flex-col gap-10 pt-24"
    >
      <SectionHeading
        align="center"
        eyebrow="Built by the community"
        title={
          <span id="community-courses-title">
            Courses people are <em className="text-violet">learning now.</em>
          </span>
        }
        lead="Every course anyone builds is free for everyone. Pick one and start in seconds: it's already built."
      />
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {courses.map((c, i) => (
          <li key={c.slug} className="flex min-w-0">
            <Reveal delay={(i % 3) * 90} className="flex w-full min-w-0">
              <CommunityCard course={c} />
            </Reveal>
          </li>
        ))}
      </ul>
      <div className="flex justify-center">
        <Link
          href="/community"
          className={buttonVariants({ size: "lg", variant: "outline" })}
        >
          Explore all courses
          <ArrowRight aria-hidden />
        </Link>
      </div>
    </section>
  )
}
