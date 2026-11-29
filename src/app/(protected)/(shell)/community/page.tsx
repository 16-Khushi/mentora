import type { Metadata } from "next"

import CommunityPage from "@/modules/community/community-page"

export const metadata: Metadata = { title: "Community" }

export default function Page({ searchParams }: PageProps<"/community">) {
  return <CommunityPage searchParams={searchParams} />
}
