import { JsonLd } from "@/components/seo/JsonLd";
import { ORG_ID } from "@/components/seo/SiteJsonLd";
import { absoluteUrl } from "@/config/site";
import { ukDate } from "@/lib/format";

/**
 * "Last updated 4 December 2026", and the WebPage schema that says the
 * same thing, from one date.
 *
 * The visible line and `dateModified` are rendered together on purpose:
 * a page whose schema claims a date its reader cannot see, or the other
 * way round, is the kind of disagreement that makes both untrustworthy.
 * The date comes from config/page-dates.ts (or a model's own entry),
 * which the sitemap reads too.
 *
 * Guides do not use this: BlogPosting already carries their dates.
 */
export function LastUpdated({
  path,
  date,
  name,
  description,
  tone = "dark",
  className = "",
}: {
  path: string;
  /** ISO date. */
  date: string;
  name: string;
  description: string;
  /** "dark" on an ink banner, "light" on paper. */
  tone?: "dark" | "light";
  className?: string;
}) {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          "@id": absoluteUrl(path) + "#webpage",
          url: absoluteUrl(path),
          name,
          description,
          dateModified: date,
          inLanguage: "en-GB",
          publisher: { "@id": absoluteUrl("/") + ORG_ID },
        }}
      />
      <p
        className={`text-sm ${tone === "dark" ? "text-paper/70" : "text-structure"} ${className}`}
      >
        Last updated{" "}
        <time dateTime={date} className="data-inline font-mono">
          {ukDate(date)}
        </time>
      </p>
    </>
  );
}
