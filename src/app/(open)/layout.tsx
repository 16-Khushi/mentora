import AppShell from "@/components/layout/app-shell"
import Footer from "@/components/layout/footer"
import Navbar from "@/components/layout/navbar"
import { auth } from "@/lib/auth"

// Pages anyone can open (Community). Signed in, they sit in the app frame like the rest of the
// app; signed out, they get the landing page's navbar and footer.
export default async function OpenLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const session = await auth()
  if (session?.user) return <AppShell session={session}>{children}</AppShell>
  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar />
      <main className="flex flex-1 flex-col">{children}</main>
      <Footer />
    </div>
  )
}
