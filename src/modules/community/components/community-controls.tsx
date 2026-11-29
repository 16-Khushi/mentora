"use client"

import { Menu } from "@base-ui/react/menu"
import {
  ArrowUpDown,
  Check,
  ChevronDown,
  SlidersHorizontal,
} from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"
import { useTransition } from "react"

import { cn } from "@/lib/utils"
import type { CommunityView } from "@/types/community"

const TRIGGER =
  "flex h-12 shrink-0 cursor-pointer items-center gap-2 rounded-full border border-line bg-paper px-4 font-semibold text-ink transition-colors hover:bg-lavender/60 focus-visible:ring-3 focus-visible:ring-violet/40 focus-visible:outline-none data-[popup-open]:bg-lavender"
const POPUP =
  "w-64 origin-[var(--transform-origin)] rounded-tile border border-line bg-paper p-1.5 shadow-float transition-[transform,opacity] data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0"
const LABEL =
  "px-3 pt-2 pb-1 text-xs font-bold tracking-wider text-plum uppercase"
const ITEM =
  "flex cursor-pointer items-center gap-3 rounded-control px-3 py-2.5 text-[0.95rem] text-slate outline-none select-none data-[highlighted]:bg-lavender data-[highlighted]:text-ink"

const LENGTHS = [
  { id: "any", label: "Any length" },
  { id: "short", label: "Under 1 hour" },
  { id: "medium", label: "1 to 5 hours" },
  { id: "long", label: "Over 5 hours" },
] as const
const KINDS = [
  { id: "any", label: "Videos and playlists" },
  { id: "video", label: "Single videos" },
  { id: "playlist", label: "Playlists" },
] as const
const SORTS = [
  { id: "newest", label: "Newest" },
  { id: "popular", label: "Most learners" },
  { id: "shortest", label: "Shortest" },
  { id: "longest", label: "Longest" },
] as const

/** A radio row: the tick shows on the chosen one. */
function Option({ value, label }: { value: string; label: string }) {
  return (
    <Menu.RadioItem value={value} closeOnClick className={ITEM}>
      <span className="flex size-4 items-center justify-center">
        <Menu.RadioItemIndicator>
          <Check className="size-4 text-teal-deep" aria-hidden />
        </Menu.RadioItemIndicator>
      </span>
      {label}
    </Menu.RadioItem>
  )
}

/**
 * Filter (length, videos or playlists, hide ones you've joined) and Sort, right of the search.
 * Each choice updates the URL straight away, so a filtered view can be shared or reloaded.
 */
export default function CommunityControls({
  view,
  signedIn,
}: {
  view: Pick<CommunityView, "length" | "kind" | "hideJoined" | "sort">
  /** Signed-out visitors have no courses yet, so "Hide courses I've added" is left out. */
  signedIn: boolean
}) {
  const router = useRouter()
  const params = useSearchParams()
  const [, startTransition] = useTransition()

  /** Set one URL param, or drop it when it's back to its default. */
  const set = (key: string, value: string, fallback: string) => {
    const next = new URLSearchParams(params)
    if (value === fallback) next.delete(key)
    else next.set(key, value)
    next.delete("show") // a new filter starts from the first page
    startTransition(() =>
      router.replace(`/community?${next}`, { scroll: false })
    )
  }

  const active =
    Number(view.length !== "any") +
    Number(view.kind !== "any") +
    Number(view.hideJoined)
  const sortLabel = SORTS.find((s) => s.id === view.sort)?.label ?? "Newest"

  return (
    <div className="flex shrink-0 gap-2">
      <Menu.Root>
        <Menu.Trigger aria-label="Filter courses" className={TRIGGER}>
          <SlidersHorizontal className="size-4" aria-hidden />
          <span className="max-sm:sr-only">Filter</span>
          {active > 0 && (
            <span className="flex size-5 items-center justify-center rounded-full bg-violet text-xs text-white tabular-nums">
              {active}
            </span>
          )}
          <ChevronDown
            className="size-4 text-slate-muted max-sm:hidden"
            aria-hidden
          />
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Positioner
            align="end"
            sideOffset={8}
            collisionPadding={16}
            className="z-50"
          >
            <Menu.Popup className={POPUP}>
              <Menu.Group>
                <Menu.GroupLabel className={LABEL}>Length</Menu.GroupLabel>
                <Menu.RadioGroup
                  value={view.length}
                  onValueChange={(v) => set("length", String(v), "any")}
                >
                  {LENGTHS.map((o) => (
                    <Option key={o.id} value={o.id} label={o.label} />
                  ))}
                </Menu.RadioGroup>
              </Menu.Group>
              <Menu.Separator className="my-1.5 h-px bg-line" />
              <Menu.Group>
                <Menu.GroupLabel className={LABEL}>Made from</Menu.GroupLabel>
                <Menu.RadioGroup
                  value={view.kind}
                  onValueChange={(v) => set("kind", String(v), "any")}
                >
                  {KINDS.map((o) => (
                    <Option key={o.id} value={o.id} label={o.label} />
                  ))}
                </Menu.RadioGroup>
              </Menu.Group>
              {signedIn && (
                <>
                  <Menu.Separator className="my-1.5 h-px bg-line" />
                  <Menu.CheckboxItem
                    checked={view.hideJoined}
                    onCheckedChange={(on) => set("mine", on ? "hide" : "", "")}
                    closeOnClick
                    className={ITEM}
                  >
                    <span className="flex size-4 items-center justify-center">
                      <Menu.CheckboxItemIndicator>
                        <Check className="size-4 text-teal-deep" aria-hidden />
                      </Menu.CheckboxItemIndicator>
                    </span>
                    Hide courses I&apos;ve added
                  </Menu.CheckboxItem>
                </>
              )}
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>

      <Menu.Root>
        <Menu.Trigger aria-label={`Sort: ${sortLabel}`} className={cn(TRIGGER)}>
          <ArrowUpDown className="size-4" aria-hidden />
          <span className="max-sm:sr-only">{sortLabel}</span>
          <ChevronDown
            className="size-4 text-slate-muted max-sm:hidden"
            aria-hidden
          />
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Positioner
            align="end"
            sideOffset={8}
            collisionPadding={16}
            className="z-50"
          >
            <Menu.Popup className={cn(POPUP, "w-52")}>
              <Menu.Group>
                <Menu.GroupLabel className={LABEL}>Sort by</Menu.GroupLabel>
                <Menu.RadioGroup
                  value={view.sort}
                  onValueChange={(v) => set("sort", String(v), "newest")}
                >
                  {SORTS.map((o) => (
                    <Option key={o.id} value={o.id} label={o.label} />
                  ))}
                </Menu.RadioGroup>
              </Menu.Group>
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>
    </div>
  )
}
