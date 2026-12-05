import { describe, expect, it } from "vitest";
import robots from "@/app/robots";
import { GET } from "@/app/llms.txt/route";
import { COMPANY, PROMISES } from "@/config/site";
import { MODELS } from "@/config/models";
import { getAllPosts } from "@/lib/blog";

/**
 * AI search (small fixes, 5 December 2026): robots.txt welcomes the
 * named crawlers on public pages and keeps them out of the private
 * ones, and /llms.txt says only what the site already says.
 */

const NAMED = ["GPTBot", "ClaudeBot", "PerplexityBot", "Google-Extended", "Bingbot"];

describe("robots.txt", () => {
  const rules = [robots().rules].flat();

  it("allows each named crawler and still keeps /admin and /api private", () => {
    for (const agent of [...NAMED, "*"]) {
      const rule = rules.find((entry) => entry.userAgent === agent);
      expect(rule, agent).toBeDefined();
      expect(rule?.allow).toBe("/");
      expect(rule?.disallow).toEqual(expect.arrayContaining(["/admin", "/api"]));
    }
  });
});

describe("/llms.txt", async () => {
  const text = await GET().text();

  it("names the company and the trading name", () => {
    expect(text).toMatch(/^# The Motor House\n/);
    expect(text).toContain(`${COMPANY.tradingName} is a trading name of ${COMPANY.registeredName}`);
  });

  it("states the promises in the site's own words", () => {
    expect(text).toContain(PROMISES.offerWindow);
    expect(text).toContain(PROMISES.offerHolds);
    expect(text).toContain(PROMISES.collectionArea);
    expect(text).toMatch(/Opening hours: Mon/);
  });

  it("links every model page and every guide", () => {
    for (const model of MODELS) expect(text).toContain(`/${model.slug})`);
    for (const post of getAllPosts()) expect(text).toContain(`/blog/${post.slug})`);
  });

  it("leaves out the internal guide figures and the private pages", () => {
    expect(text).not.toMatch(/150,000|150000|£3,000|15 years/);
    expect(text).not.toMatch(/\/admin|\/api|thank-you|form-preview/);
    expect(text).not.toMatch(/—/);
  });
});
