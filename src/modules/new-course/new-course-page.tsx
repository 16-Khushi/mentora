import Image from "next/image"
import { redirect } from "next/navigation"

import { auth } from "@/lib/auth"

import hero from "../../../public/landing/night-hero.jpg"
import NewCourseForm from "./components/new-course-form"

/**
 * New course: the night sky with Thena fills the whole area right of the sidebar, and the link
 * box sits on a frosted card in its centre. The course list lives on /community.
 */
export default async function NewCoursePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const [{ url }, session] = await Promise.all([searchParams, auth()])
  if (!session?.user?.id) redirect("/login")
  const initialUrl = typeof url === "string" ? url : ""

  return (
    <section
      aria-labelledby="new-course-title"
      // Fills <main> top to bottom. On phones it also runs under the tab bar (main's pb-24).
      className="relative isolate flex min-h-dvh flex-1 flex-col bg-[#1b1638] max-lg:-mb-24"
    >
      {/* The picture covers the whole area; the cream band at its top is cropped away. */}
      <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden">
        <Image
          src={hero}
          alt=""
          fill
          preload
          placeholder="blur"
          sizes="(min-width: 1024px) 80vw, 100vw"
          className="scale-110 object-cover object-[50%_60%]"
        />
      </div>
      <div className="flex flex-1 items-center justify-center px-4 py-10 max-lg:pb-34 sm:px-8">
        <div className="flex w-full max-w-3xl flex-col items-center gap-3.5 rounded-sheet border border-white/60 bg-cream/90 px-5 py-6 text-center shadow-float backdrop-blur-md sm:px-10 sm:py-8">
          <span className="rounded-full bg-butter px-3 py-1 text-sm font-semibold text-ink">
            New course
          </span>
          <h1 id="new-course-title" className="type-h1 leading-tight text-ink">
            Paste a long video. <em className="text-violet">Get a course.</em>
          </h1>
          <p className="max-w-[48ch] text-slate">
            Any YouTube video or playlist with captions, from a 2-hour talk to a
            10-hour bootcamp.
          </p>
          <div className="w-full text-left">
            <NewCourseForm initialUrl={initialUrl} />
          </div>
        </div>
      </div>
    </section>
  )
}
