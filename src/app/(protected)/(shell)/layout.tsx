import AppShell from "@/components/layout/app-shell"
import { auth } from "@/lib/auth"

// Every page with the app navigation: a sidebar on desktop, a bottom tab bar on phones.
// Full-screen pages (the build screen, the placement test) live outside this group.
export default async function ShellLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <AppShell session={await auth()}>{children}</AppShell>
}
