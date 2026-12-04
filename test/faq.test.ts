import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { FAQ, PUBLISHED_FAQ } from "@/config/faq";
import {
  KEEPER_AT_COLLECTION,
  OFFER_CHANGE_REASONS,
  OPENING_HOURS_LINE,
  PROMISES,
} from "@/config/site";

/**
 * A question the site cannot answer yet must not be asked on the page.
 *
 * On 31 October 2026 the live /faq carried three questions with
 * nothing under them — their answers were null pending a decision, and
 * the fallback rendered as nothing in production. They were switched
 * off that day, and on 12 November 2026 Alex answered all three, so
 * they are published again with his wording.
 *
 * `PUBLISHED_FAQ` stays the one array the visible list and the FAQPage
 * schema both read, so any future undecided question can be switched
 * off the same way.
 */

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");
const answerTo = (q: string) => PUBLISHED_FAQ.find((e) => e.question === q)?.answer;

describe("the published FAQ", () => {
  it("never carries a question without a real answer", () => {
    for (const entry of PUBLISHED_FAQ) {
      expect(entry.answer, entry.question).toBeTruthy();
      expect(entry.answer.trim().length, entry.question).toBeGreaterThan(8);
    }
  });

  it("publishes the three answers Alex gave on 12 November 2026", () => {
    expect(answerTo("Do you buy non-runners?")).toMatch(/^Case by case\./);
    expect(answerTo("Do you buy Category N or Category S write-offs?")).toMatch(
      /^Category N, yes\. Category S, no\./,
    );
    expect(answerTo("Do you take a car in part-exchange?")).toMatch(/^No\./);
  });

  it("states the opening hours and the change reasons from config, not retyped", () => {
    expect(answerTo("What are your opening hours?")).toBe(`${OPENING_HOURS_LINE}.`);
    const change = answerTo("Can the offer change after you have seen the car?") ?? "";
    for (const reason of OFFER_CHANGE_REASONS) {
      expect(change.toLowerCase()).toContain(reason.toLowerCase());
    }
  });

  it("carries the three answers of 4 December 2026", () => {
    // Collection is an aim, not a promise.
    expect(answerTo("Where do you collect, and what does it cost?")).toContain(
      `${PROMISES.collectionAim}.`,
    );
    // The keeper, their photo ID, payment only to them, and exceptions
    // only by prior arrangement — with no detail of what one looks like.
    const keeper = answerTo("Do I need to be there when you collect the car?") ?? "";
    for (const rule of KEEPER_AT_COLLECTION) expect(keeper).toContain(rule);
    expect(keeper).not.toMatch(/authoris|power of attorney|letter of authority/i);
    // Bank holidays: the England and Wales calendar, said wherever the
    // hours are.
    expect(OPENING_HOURS_LINE).toContain("England and Wales bank holidays");
    expect(answerTo("What are your opening hours?")).toContain("England and Wales");
  });

  it("is the one array both the page and the schema read", () => {
    const page = read("app/(site)/faq/page.tsx");
    expect(page).toMatch(/<FaqJsonLd entries=\{PUBLISHED_FAQ\} \/>/);
    expect(page).toMatch(/PUBLISHED_FAQ\.filter\(/);
    expect(page).not.toMatch(/\bFAQ\.filter\(/);
    expect(page).not.toMatch(/AwaitingInfo/);

    // Since 4 December 2026 the home teaser asks its own questions and
    // emits its own FAQPage schema, so it must not repeat one of these:
    // the same question published as two FAQPage answers on two pages
    // is the duplication the teaser used to avoid by emitting none.
    const teaser = read("components/sections/FaqTeaser.tsx");
    const teaserQuestions = [...teaser.matchAll(/question: "([^"]+)"/g)].map((m) => m[1]);
    expect(teaserQuestions.length).toBeGreaterThan(0);
    const published = new Set(PUBLISHED_FAQ.map((entry) => entry.question));
    for (const question of teaserQuestions) {
      expect(published.has(question), `"${question}" is on /faq too`).toBe(false);
    }
  });

  it("publishes exactly the answered entries, so a null answer stays hidden", () => {
    const answered = FAQ.filter((entry) => entry.answer !== null);
    expect(PUBLISHED_FAQ.map((e) => e.question)).toEqual(
      answered.map((e) => e.question),
    );
  });
});
