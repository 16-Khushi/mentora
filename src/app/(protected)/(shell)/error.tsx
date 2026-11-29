"use client"

import ErrorView from "@/components/error-view"

// Errors inside the app: shown in the content area, so the sidebar stays usable.
export default function Error({
  error,
  retry,
}: {
  error: unknown
  retry: () => void
}) {
  return <ErrorView error={error} retry={retry} />
}
