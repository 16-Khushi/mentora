/**
 * Who can open /admin: the emails in ADMIN_EMAILS (comma-separated, any case). Empty or unset
 * means nobody, so a fresh deploy never shows the admin page by accident.
 */
export function isAdmin(email: string | null | undefined) {
  if (!email) return false
  const admins = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
  return admins.includes(email.toLowerCase())
}
