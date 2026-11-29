"use client"

import ErrorView from "@/components/error-view"

// Catches errors on any page below the root layout (the app's sidebar stays when it can).
export default function Error({
  error,
  retry,
}: {
  error: unknown
  retry: () => void
}) {
  return (
    <main className="flex min-h-dvh flex-col bg-cream">
      <ErrorView error={error} retry={retry} />
    </main>
  )
}
