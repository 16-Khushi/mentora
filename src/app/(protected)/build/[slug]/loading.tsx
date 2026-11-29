import { LoaderCircle } from "lucide-react"

import Mascot from "@/components/mascot"

// While a full-screen page loads (the build screen, the placement test or its result): Thena and a
// spinner on cream, so clicking "Take the placement test" answers straight away.
export default function Loading() {
  return (
    <div
      role="status"
      className="flex min-h-dvh flex-col items-center justify-center gap-5 bg-cream px-4 text-center"
    >
      <Mascot pose="thinking" size={160} preload className="w-32" />
      <p className="flex items-center gap-2 font-semibold text-slate">
        <LoaderCircle className="size-5 animate-spin" aria-hidden />
        Opening…
      </p>
    </div>
  )
}
