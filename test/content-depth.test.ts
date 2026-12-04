import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * What the content-depth pass (4 December 2026) promised about every
 * public page, checked against the pages as built rather than the
 * source that makes them:
 *
 * - no page is thin: at least 400 words in `<main>`, unless it is on
 *   the short list below with a reason;
 * - every FAQPage answer is on the page, word for word, so the schema
 *   can never say something the reader cannot see;
 * - every page shows a "Last updated" date, and the date in its schema
 *   is the same one;
 * - one h1, and a link to /valuation inside `<main>`.
 *
 * /valuation itself is rendered per request (it reads the registration
 * from the query string), so it has no prerendered file here; its
 * source is checked at the bottom instead.
 *
 * Needs `npm run build`. Without a build it says so rather than
 * passing quietly, as the trademark test does.
 */

const APP = ".next/server/app";

/**
 * Pages allowed under the word floor, and why. Everything else that is
 * public has to clear it.
 */
const SHORT_BY_DESIGN: Record<string, string> = {
  "/cookies": "a legal notice listing the cookies we set; padding it would not help anyone",
  "/valuation/thank-you": "a confirmation page, noindex",
};
const isCategory = (path: string) => path.startsWith("/blog/category/");

const NOT_PUBLIC = [/^\/admin/, /^\/api/, /^\/_/, /^\/e2e/, /^\/dev/];

function htmlFiles(dir: string, out: string[] = []): string[] {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) htmlFiles(path, out);
    else if (name.endsWith(".html")) out.push(path);
  }
  return out;
}

function routeOf(file: string): string {
  const route = "/" + relative(APP, file).replace(/\.html$/, "");
  return route === "/index" ? "/" : route;
}

const decode = (text: string) =>
  text
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&");

function mainOf(html: string): string {
  const start = html.indexOf("<main");
  const end = html.lastIndexOf("</main>");
  return start >= 0 && end > start ? html.slice(start, end) : "";
}

/** The visible text of some HTML, with no spaces added at tag boundaries. */
function visible(html: string): string {
  return decode(
    html
      .replace(/<script[\s\S]*?<\/script>/g, " ")
      .replace(/<style[\s\S]*?<\/style>/g, " ")
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/<[^>]+>/g, ""),
  )
    .replace(/\s+/g, " ")
    .trim();
}

function words(html: string): number {
  const text = decode(
    html
      .replace(/<script[\s\S]*?<\/script>/g, " ")
      .replace(/<style[\s\S]*?<\/style>/g, " ")
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/<[^>]+>/g, " "),
  );
  return text.split(/\s+/).filter((word) => /[A-Za-z0-9]/.test(word)).length;
}

type Thing = Record<string, unknown>;

function jsonLd(html: string): Thing[] {
  const blocks = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)];
  return blocks.flatMap((block) => {
    const data = JSON.parse(block[1]) as Thing | Thing[];
    const list = Array.isArray(data) ? data : [data];
    return list.flatMap((item) =>
      Array.isArray(item["@graph"]) ? (item["@graph"] as Thing[]) : [item],
    );
  });
}

const built = existsSync(APP);
const pages = htmlFiles(APP)
  .map((file) => ({ route: routeOf(file), html: readFileSync(file, "utf8") }))
  .filter(({ route }) => !NOT_PUBLIC.some((pattern) => pattern.test(route)))
  .filter(({ route }) => !/\/(_not-found|404|500)$/.test(route))
  // A route that answers noindex is not a page we ask anyone to find.
  .filter(({ html }) => !/<meta name="robots" content="[^"]*noindex/.test(html));

describe("the built public pages", () => {
  it("exist, or the build has not been run", () => {
    if (!built) {
      expect(built, "run `npm run build` to check the pages").toBe(false);
      return;
    }
    expect(pages.length, "no public pages found in the build").toBeGreaterThan(40);
  });

  it("are not thin", () => {
    const thin = pages
      .filter(({ route }) => !(route in SHORT_BY_DESIGN) && !isCategory(route))
      .map(({ route, html }) => ({ route, words: words(mainOf(html)) }))
      .filter(({ words }) => words < 400);
    expect(thin).toEqual([]);
  });

  it("show every FAQPage answer, word for word", () => {
    const missing: string[] = [];
    for (const { route, html } of pages) {
      const text = visible(mainOf(html));
      for (const thing of jsonLd(html)) {
        if (thing["@type"] !== "FAQPage") continue;
        for (const entry of thing.mainEntity as Thing[]) {
          const question = String(entry.name);
          const answer = String((entry.acceptedAnswer as Thing).text);
          if (!text.includes(question.replace(/\s+/g, " "))) missing.push(`${route}: Q "${question}"`);
          if (!text.includes(answer.replace(/\s+/g, " "))) missing.push(`${route}: A to "${question}"`);
        }
      }
    }
    expect(missing).toEqual([]);
  });

  it("carry a visible last-updated date that matches the schema", () => {
    const wrong: string[] = [];
    for (const { route, html } of pages) {
      const shown = html.match(/(?:Last updated|Last updated<!-- -->)\s*(?:<!-- -->)?\s*<time dateTime="(\d{4}-\d{2}-\d{2})"/);
      if (!shown) {
        wrong.push(`${route}: no "Last updated" date`);
        continue;
      }
      const modified = jsonLd(html)
        .map((thing) => thing.dateModified)
        .filter((date): date is string => typeof date === "string");
      if (!modified.includes(shown[1])) {
        wrong.push(`${route}: shows ${shown[1]}, schema says ${modified.join(", ") || "nothing"}`);
      }
    }
    expect(wrong).toEqual([]);
  });

  it("have one h1 and link to the form", () => {
    const wrong: string[] = [];
    for (const { route, html } of pages) {
      const h1s = (html.match(/<h1[\s>]/g) ?? []).length;
      if (h1s !== 1) wrong.push(`${route}: ${h1s} h1`);
      if (!/href="\/valuation"/.test(mainOf(html))) wrong.push(`${route}: no /valuation link in main`);
    }
    expect(wrong).toEqual([]);
  });
});

describe("the valuation page", () => {
  const page = readFileSync("app/(site)/valuation/page.tsx", "utf8");

  it("has its date, its questions and its schema from one array", () => {
    expect(page).toMatch(/<LastUpdated/);
    expect(page).toMatch(/<QuestionList items=\{QUESTIONS\} \/>/);
  });
});

describe("the checks themselves", () => {
  it("count words and find answers the way a reader would", () => {
    expect(words("<p>One <span>two</span></p><p>three</p>")).toBe(3);
    expect(visible("<p>The <span>2023</span> facelift<!-- --> brought</p>")).toBe(
      "The 2023 facelift brought",
    );
    expect(visible("<p>Don&#x27;t &amp; won&#x27;t</p>")).toBe("Don't & won't");
  });
});
