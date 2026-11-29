import type { Session } from "next-auth"
import { cookies } from "next/headers"

import AppSidebar from "@/components/layout/app-sidebar"
import AppTabBar from "@/components/layout/app-tab-bar"
import { SIDEBAR_COOKIE } from "@/components/layout/sidebar-state"
import { isAdmin } from "@/lib/admin"

/**
 * The signed-in app frame: a sidebar on desktop, a bottom tab bar on phones. Used by every page
 * in (protected)/(shell), and by Community when the visitor is signed in.
 */
export default async function AppShell({
  session,
  children,
}: {
  session: Session | null
  children: React.ReactNode
}) {
  const jar = await cookies()
  const user = {
    name: session?.user?.name ?? "Learner",
    email: session?.user?.email ?? "",
    image: session?.user?.image ?? null,
  }
  return (
    <div className="flex min-h-dvh flex-1">
      <AppSidebar
        user={user}
        initialCollapsed={jar.get(SIDEBAR_COOKIE)?.value === "collapsed"}
        showAdmin={isAdmin(session?.user?.email)}
      />
      <main className="flex min-w-0 flex-1 flex-col pb-24 lg:pb-0">
        {children}
      </main>
      <AppTabBar />
    </div>
  )
}
