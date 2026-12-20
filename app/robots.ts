import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://onneshax.vercel.app")
    .trim()
    .replace(/\/+$/, "");

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/dashboard", "/write"],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
