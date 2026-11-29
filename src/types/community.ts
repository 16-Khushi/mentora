/** A finished course as a card on the Community page. */
export type CommunityCourse = {
  slug: string
  title: string
  kind: "video" | "playlist"
  channel: string | null
  thumbnailUrl: string | null
  totalSeconds: number
  lessons: number
  learners: number
  /** Whether the signed-in learner already has it in My courses. */
  joined: boolean
  /** When it finished building, in ms, for "Newest". */
  readyAt: number
}

export type LengthFilter = "any" | "short" | "medium" | "long"
export type KindFilter = "any" | "video" | "playlist"
export type CommunitySort = "newest" | "popular" | "shortest" | "longest"

/** What the Community page shows, read from its URL (?q=&length=&kind=&mine=hide&sort=&show=). */
export type CommunityView = {
  q: string
  length: LengthFilter
  kind: KindFilter
  hideJoined: boolean
  sort: CommunitySort
  show: number
}
