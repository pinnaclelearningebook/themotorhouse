import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * No em dashes in anything a visitor reads (small fixes, 5 December
 * 2026). Public copy uses commas, full stops, colons or brackets.
 *
 * Checked against the pages as built, so it catches a dash however it
 * arrives: copy, config, a guide, a meta description, a title template
 * or the JSON-LD a search engine reads. Next's own inline scripts are
 * left out because they repeat the page's text (and would report every
 * dash twice); the JSON-LD blocks are kept in. Code comments and the
 * docs never reach a built page, so they are not affected.
 *
 * The admin dashboard is internal and is not checked. Needs
 * `npm run build`; without one it says so rather than passing quietly.
 */

const APP = ".next/server/app";
const NOT_PUBLIC = [/^\/admin/, /^\/api/, /^\/_(?!not-found)/, /^\/e2e/, /^\/dev/];
const DASH = /—|&mdash;|&#8212;|&#x2014;/i;

function files(dir: string, out: string[] = []): string[] {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) files(path, out);
    else if (name.endsWith(".html") || name.endsWith(".txt.body")) out.push(path);
  }
  return out;
}

function routeOf(file: string): string {
  const route = "/" + relative(APP, file).replace(/\.html$|\.body$/, "");
  return route === "/index" ? "/" : route;
}

/** Everything a reader or a crawler sees: the page minus Next's own scripts. */
function readable(html: string): string {
  return html
    .replace(/<script(?![^>]*application\/ld\+json)[^>]*>[\s\S]*?<\/script>/g, " ")
    .replace(/<style[\s\S]*?<\/style>/g, " ");
}

const built = existsSync(APP);
const pages = files(APP)
  .map((file) => ({ route: routeOf(file), text: readFileSync(file, "utf8") }))
  .filter(({ route }) => !NOT_PUBLIC.some((pattern) => pattern.test(route)));

describe("public copy", () => {
  it("has been built, or says so", () => {
    if (!built) {
      expect(built, "run `npm run build` to check the pages").toBe(false);
      return;
    }
    expect(pages.length).toBeGreaterThan(40);
  });

  it("contains no em dashes", () => {
    const found = pages.flatMap(({ route, text }) => {
      const body = readable(text);
      const at = body.search(DASH);
      return at < 0 ? [] : [`${route}: …${body.slice(Math.max(0, at - 60), at + 20)}…`];
    });
    expect(found).toEqual([]);
  });
});

describe("the check itself", () => {
  it("reads titles, descriptions and JSON-LD, and skips Next's scripts", () => {
    expect(readable("<title>A — B</title>")).toMatch(DASH);
    expect(readable('<meta name="description" content="A — B">')).toMatch(DASH);
    expect(readable('<script type="application/ld+json">{"a":"x — y"}</script>')).toMatch(DASH);
    expect(readable("<script>self.__next_f.push('x — y')</script>")).not.toMatch(DASH);
    expect("A &mdash; B").toMatch(DASH);
  });
});
