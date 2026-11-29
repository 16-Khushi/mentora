import type { MetadataRoute } from "next"

const base = process.env.APP_URL ?? "http://localhost:3000"

// Search engines see the public pages only; everything behind sign-in stays out.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/terms", "/privacy"],
      disallow: [
        "/dashboard",
        "/courses",
        "/new",
        "/community",
        "/admin",
        "/settings",
        "/build",
        "/api",
        "/styleguide",
      ],
    },
    sitemap: `${base}/sitemap.xml`,
  }
}
