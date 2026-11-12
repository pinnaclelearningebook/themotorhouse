import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { knowledgeBase, knowledgeAsText } from "@/agent/knowledge";
import { FAQ } from "@/config/faq";
import { runGuards } from "@/agent/guards";

/**
 * The knowledge base may contain only what the site already says.
 *
 * Deriving it from config/faq.ts removes most of the risk, but not all:
 * the two hand-written pages quote published copy, and a quote can rot
 * when the page it came from is edited. These tests fail the build in that
 * case, rather than leaving Maya confidently reciting last month's policy.
 */

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

describe("knowledge base", () => {
  it("carries every answered FAQ entry and no unanswered one", () => {
    const answered = FAQ.filter((e) => e.answer !== null);
    const pending = FAQ.filter((e) => e.answer === null);

    const titles = knowledgeBase().map((p) => p.title);
    for (const entry of answered) expect(titles).toContain(entry.question);
    for (const entry of pending) expect(titles).not.toContain(entry.question);
  });

  it("gives every page a source", () => {
    for (const page of knowledgeBase()) {
      expect(page.source, `${page.id} has no source`).toBeTruthy();
      expect(page.body.trim().length).toBeGreaterThan(0);
    }
  });

  it("quotes only promises that are published", () => {
    // The fees line is the largest type on /how-it-works, and the
    // seven-day validity and the change reasons are on the same page.
    // If any is reworded there, this fails and the knowledge page must
    // follow. (Until 12 November 2026 this checked "No deductions",
    // which the owner replaced with a written list of change reasons.)
    const howItWorks = read("app/(site)/how-it-works/page.tsx");
    expect(howItWorks).toContain("No fees of any kind.");
    expect(howItWorks).toContain("OFFER_CHANGE_REASONS");
    expect(knowledgeAsText()).toContain("No fees of any kind");
    expect(knowledgeAsText()).toMatch(/stands for 7 days/);
  });

  it("says any make, as the site does", () => {
    // "Any car, any age" went on 12 November 2026, when the owner set a
    // guide of age, mileage and value. The knowledge base has to agree
    // with the section that leads on it, and with the header.
    const section = read("components/sections/WhatWeBuy.tsx");
    expect(section).toContain("Any make.");
    const header = read("components/ui/Header.tsx");
    expect(header).toContain("Any other car");
    expect(knowledgeAsText()).toMatch(/buys any make/i);
    expect(knowledgeAsText()).not.toMatch(/any age/i);
  });

  it("never promises a provenance report, which is unpublished", () => {
    // The intent is in CLAUDE.md section 4 but reached no page, so it is
    // not ours to offer. An HPI check *at collection* is published (it is
    // one of the reasons an offer can change), so the word may appear —
    // what may not is a report, summary or certificate for the seller.
    expect(knowledgeAsText()).not.toMatch(
      /\b(HPI|provenance)\s+(report|summary|certificate)\b/i,
    );
  });

  it("passes its own guards", () => {
    // Anything here can be repeated to a seller verbatim, so it must not
    // contain a price, a frequency claim or an internal routing term.
    for (const page of knowledgeBase()) {
      for (const sentence of page.body.split("\n").filter(Boolean)) {
        const result = runGuards(sentence, {});
        expect(
          result.ok,
          `${page.id} would be blocked: ${result.ok ? "" : result.matched}`,
        ).toBe(true);
      }
    }
  });
});
