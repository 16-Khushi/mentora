import type { Metadata } from "next"
import Link from "next/link"

import Mascot from "@/components/mascot"
import { buttonVariants } from "@/components/ui/button"
import Wordmark from "@/components/wordmark"

export const metadata: Metadata = { title: "Page not found" }

/** Any address that doesn't exist, or a course or lesson that's gone. */
export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-cream px-6 py-16 text-center">
      <Link href="/" aria-label="Mentora home" className="rounded-control">
        <Wordmark className="text-4xl" />
      </Link>
      <Mascot pose="thinking" size={200} preload className="w-40 sm:w-48" />
      <div className="flex flex-col gap-2">
        <p className="eyebrow text-plum">404</p>
        <h1 className="type-h2 text-ink">Thena can&apos;t find this page</h1>
        <p className="max-w-[42ch] text-slate">
          The link may be old, or the course was removed. Your courses are safe
          and waiting.
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/dashboard" className={buttonVariants()}>
          Go to Today
        </Link>
        <Link href="/" className={buttonVariants({ variant: "outline" })}>
          Home page
        </Link>
      </div>
    </main>
  )
}
