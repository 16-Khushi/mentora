"use client"

import { RotateCw } from "lucide-react"
import Link from "next/link"

import Mascot from "@/components/mascot"
import { Button, buttonVariants } from "@/components/ui/button"

/**
 * What an error boundary shows: Thena, a plain explanation and "Try again". In production the
 * real message stays on the server; the reference helps match it in the logs.
 */
export default function ErrorView({
  error,
  retry,
}: {
  error: unknown
  retry: () => void
}) {
  const digest =
    error instanceof Error && "digest" in error
      ? String((error as Error & { digest?: string }).digest ?? "")
      : ""
  return (
    <section
      role="alert"
      className="flex flex-1 flex-col items-center justify-center gap-5 px-6 py-16 text-center"
    >
      <Mascot pose="sleeping" size={180} className="w-36 sm:w-44" />
      <div className="flex flex-col gap-2">
        <h1 className="type-h2 text-ink">Something went wrong</h1>
        <p className="max-w-[44ch] text-slate">
          Thena dozed off for a second. Try again, and if it keeps happening,
          come back in a minute.
        </p>
        {digest && (
          <p className="font-mono text-xs text-slate-muted">
            Reference: {digest}
          </p>
        )}
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <Button onClick={() => retry()}>
          <RotateCw aria-hidden />
          Try again
        </Button>
        <Link
          href="/dashboard"
          className={buttonVariants({ variant: "outline" })}
        >
          Go to Today
        </Link>
      </div>
    </section>
  )
}
