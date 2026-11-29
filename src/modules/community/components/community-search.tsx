"use client"

import { LoaderCircle, Search } from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"
import { useEffect, useRef, useState, useTransition } from "react"

/** The search box: results follow as you type (300 ms after the last key), filters stay on. */
export default function CommunitySearch({ initial }: { initial: string }) {
  const router = useRouter()
  const params = useSearchParams()
  const [value, setValue] = useState(initial)
  const [pending, startTransition] = useTransition()
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const search = (q: string) => {
    clearTimeout(timer.current)
    const next = new URLSearchParams(params)
    if (q.trim()) next.set("q", q.trim())
    else next.delete("q")
    next.delete("show") // a new search starts from the first page
    startTransition(() =>
      router.replace(`/community?${next}`, { scroll: false })
    )
  }

  const Icon = pending ? LoaderCircle : Search
  return (
    <form
      role="search"
      action="/community"
      onSubmit={(e) => {
        e.preventDefault()
        search(value)
      }}
      className="flex h-12 min-w-0 flex-1 items-center gap-3 rounded-full border border-line bg-paper px-5 focus-within:ring-3 focus-within:ring-violet/40"
    >
      <Icon
        className={`size-5 shrink-0 text-slate-muted ${pending ? "animate-spin" : ""}`}
        aria-hidden
      />
      <label htmlFor="community-search" className="sr-only">
        Search courses
      </label>
      <input
        id="community-search"
        type="search"
        name="q"
        maxLength={80}
        autoComplete="off"
        value={value}
        onChange={(e) => {
          const q = e.target.value
          setValue(q)
          clearTimeout(timer.current)
          timer.current = setTimeout(() => search(q), 300)
        }}
        placeholder="Search by topic, title or channel"
        className="min-w-0 flex-1 bg-transparent text-slate outline-none placeholder:text-slate-muted"
      />
    </form>
  )
}
