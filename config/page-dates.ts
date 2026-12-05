/**
 * When each page's content last changed, as an ISO date.
 *
 * One map, read by three things that used to be able to disagree: the
 * sitemap's `lastModified`, the "Last updated" line a reader sees, and
 * the `dateModified` in the page's WebPage schema. Content-depth pass,
 * 4 December 2026.
 *
 * **This is the content's date, not the build's.** Bump an entry when
 * the words on that page change; leave it when only a shared component
 * or a style moves. A date that changes on every deploy tells a crawler
 * and a reader the same useless thing.
 *
 * Guides carry their own `publishedAt` / `updatedAt` in frontmatter and
 * are not listed here.
 */
export const PAGE_UPDATED: Record<string, string> = {
  "/": "2026-12-05",
  "/valuation": "2026-12-05",
  "/export": "2026-12-05",
  "/how-it-works": "2026-12-05",
  "/faq": "2026-12-05",
  "/about": "2026-12-05",
  "/blog": "2026-12-05",
  "/privacy": "2026-12-05",
  "/terms": "2026-12-05",
  "/cookies": "2026-12-05",
  "/recently-purchased": "2026-12-05",
};

/** Model pages share a template; each carries its own date in config/models.ts. */
export const CATEGORY_UPDATED = "2026-12-05";

export function pageUpdated(path: string): string {
  const date = PAGE_UPDATED[path];
  if (!date) throw new Error(`No PAGE_UPDATED entry for ${path}`);
  return date;
}
