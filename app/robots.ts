import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/config/site";

/** Never crawled, by anyone: the dashboard, the API, and pages with nothing to find. */
const PRIVATE = ["/valuation/thank-you", "/admin", "/api", "/form-preview"];

/**
 * Search and AI crawlers welcome on every public page (small fixes,
 * 5 December 2026). Named explicitly so that the intent is on record
 * and a future blanket rule cannot shut them out by accident; each
 * named group repeats the disallows, because a crawler that finds its
 * own group ignores the `*` one.
 */
const NAMED = ["GPTBot", "ClaudeBot", "PerplexityBot", "Google-Extended", "Bingbot"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      ...NAMED.map((userAgent) => ({ userAgent, allow: "/", disallow: PRIVATE })),
      { userAgent: "*", allow: "/", disallow: PRIVATE },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
