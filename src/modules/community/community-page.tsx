import { Plus } from "lucide-react"
import Link from "next/link"

import Mascot from "@/components/mascot"
import PastelCard from "@/components/pastel-card"
import SectionHeading from "@/components/section-heading"
import { buttonVariants } from "@/components/ui/button"
import { auth } from "@/lib/auth"
import type {
  CommunitySort,
  CommunityView,
  KindFilter,
  LengthFilter,
} from "@/types/community"

import CommunityCard from "./components/community-card"
import CommunityControls from "./components/community-controls"
import CommunitySearch from "./components/community-search"
import { COMMUNITY_PAGE, getCommunity } from "./queries"

type Search = Record<string, string | string[] | undefined>

const pick = <T extends string>(
  value: unknown,
  allowed: readonly T[],
  fallback: T
) => (allowed.includes(value as T) ? (value as T) : fallback)

/** The page's view from its URL; anything unknown falls back to the default. */
function readView(p: Search): CommunityView {
  return {
    q: (typeof p.q === "string" ? p.q : "").trim().slice(0, 80),
    length: pick<LengthFilter>(
      p.length,
      ["any", "short", "medium", "long"],
      "any"
    ),
    kind: pick<KindFilter>(p.kind, ["any", "video", "playlist"], "any"),
    hideJoined: p.mine === "hide",
    sort: pick<CommunitySort>(
      p.sort,
      ["newest", "popular", "shortest", "longest"],
      "newest"
    ),
    show: Math.min(
      Math.max(Number(p.show) || COMMUNITY_PAGE, COMMUNITY_PAGE),
      600
    ),
  }
}

/** The same view with more courses showing, for "Load more". */
function moreHref(p: Search, show: number) {
  const next = new URLSearchParams()
  for (const [k, v] of Object.entries(p))
    if (typeof v === "string") next.set(k, v)
  next.set("show", String(show))
  return `/community?${next}`
}

/**
 * Community: every course anyone has built on Mentora, with search, filters and sort.
 * All state lives in the URL, so a filtered list can be shared or reloaded. Open to everyone:
 * signed-out visitors can browse, and opening a course (or building one) asks them to sign in.
 */
export default async function CommunityPage({
  searchParams,
}: {
  searchParams: Promise<Search>
}) {
  const [params, session] = await Promise.all([searchParams, auth()])
  const userId = session?.user?.id ?? null
  const view = readView(params)
  if (!userId) view.hideJoined = false // nothing is "added" yet
  const { total, found, courses } = await getCommunity(userId, view)
  const filtered =
    view.q !== "" ||
    view.length !== "any" ||
    view.kind !== "any" ||
    view.hideJoined

  return (
    <div className="page-container flex flex-col gap-6 py-8 lg:py-12">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <SectionHeading
          as="h1"
          eyebrow="Community"
          title={
            <>
              See what everyone is <em className="text-violet">learning.</em>
            </>
          }
          lead={
            userId
              ? "Every course built on Mentora is free for anyone. Open one to add it to your courses."
              : "Every course built on Mentora is free. Sign in to open one and start learning."
          }
        />
        <Link href="/new" className={buttonVariants({ className: "shrink-0" })}>
          <Plus aria-hidden />
          {userId ? "New course" : "Build a course"}
        </Link>
      </div>

      {total > 0 && (
        <div className="flex flex-col gap-3">
          <div className="flex gap-2">
            <CommunitySearch key={view.q} initial={view.q} />
            <CommunityControls view={view} signedIn={Boolean(userId)} />
          </div>
          <p className="text-sm text-slate-muted" aria-live="polite">
            {filtered
              ? `${found} of ${total} course${total === 1 ? "" : "s"}`
              : `${total} course${total === 1 ? "" : "s"}`}
          </p>
        </div>
      )}

      {courses.length > 0 ? (
        <>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((c) => (
              <li key={c.slug} className="flex min-w-0">
                <CommunityCard course={c} />
              </li>
            ))}
          </ul>
          {found > courses.length && (
            <div className="flex justify-center">
              <Link
                href={moreHref(params, view.show + COMMUNITY_PAGE)}
                scroll={false}
                className={buttonVariants({ variant: "outline", size: "lg" })}
              >
                Load more
              </Link>
            </div>
          )}
        </>
      ) : (
        <PastelCard
          tone="lavender"
          className="items-center gap-4 py-12 text-center"
        >
          <Mascot pose="sleeping" size={160} className="w-36" />
          <p className="type-h3 text-ink">
            {filtered ? "No courses match" : "No courses yet"}
          </p>
          <p className="max-w-[44ch] text-slate">
            {view.q
              ? `Nothing for “${view.q}”. Try another word or a channel name.`
              : filtered
                ? "Try another length or type."
                : "Every course anyone builds shows up here. Be the first."}
          </p>
          <Link
            href={filtered ? "/community" : "/new"}
            scroll={false}
            className={buttonVariants({ size: "lg" })}
          >
            {filtered ? "Clear filters" : "Build a course"}
          </Link>
        </PastelCard>
      )}
    </div>
  )
}
