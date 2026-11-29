import type { Metadata } from "next"

import LandingPage from "@/modules/landingPage/landing-page"

export const metadata: Metadata = {
  title: {
    absolute: "Mentora · Turn any YouTube video into a course you finish",
  },
}

export default function Page() {
  return <LandingPage />
}
