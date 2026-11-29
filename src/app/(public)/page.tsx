import type { Metadata } from "next"

import LandingPage from "@/modules/landingPage/landing-page"

export const metadata: Metadata = {
  title: {
    absolute: "Mentora · Turn any YouTube video into a course you finish",
  },
}

// The landing page is static, refreshed every 10 minutes so new community courses show up.
export const revalidate = 600

export default function Page() {
  return <LandingPage />
}
