import type { MetadataRoute } from "next";
import { SUPPORTED_LANGUAGES } from "@/lib/i18n";

const SITE_URL =
  process.env.NEXT_PUBLIC_BASE_URL || "https://assisi-concierge.vercel.app";

const ROUTES = [
  "",
  "/chat",
  "/map",
  "/partners",
  "/auth",
  "/privacy",
  "/terms",
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return ROUTES.map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1.0 : 0.8,
    alternates: {
      languages: Object.fromEntries(
        SUPPORTED_LANGUAGES.map((lang) => [
          lang,
          `${SITE_URL}${route}?lang=${lang}`,
        ]),
      ),
    },
  }));
}
