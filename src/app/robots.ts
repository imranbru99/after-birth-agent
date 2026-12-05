import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = process.env.APP_URL || "http://localhost:3000";
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin",
        "/dashboard",
        "/count-from",
        "/logs",
        "/days",
        "/calendar",
        "/export",
        "/guide",
        "/notifications",
        "/profile",
        "/settings",
        "/matter",
        "/api",
      ],
    },
    sitemap: `${base}/sitemap.xml`,
  };
}
