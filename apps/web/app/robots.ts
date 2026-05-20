import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/dashboard",
          "/bookings",
          "/experts",
          "/farmers",
          "/payouts",
          "/login",
          "/delete-account",
          "/api/",
        ],
      },
    ],
    sitemap: "https://croply.in/sitemap.xml",
    host: "https://croply.in",
  };
}
