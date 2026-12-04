import { FAQ } from "@/config/faq";
import {
  EXPORT_MARKET,
  KEEPER_AT_COLLECTION,
  OFFER_CHANGE_REASONS,
  OPENING_HOURS_LINE,
  PROMISES,
  SITE,
  WHAT_WE_BUY,
} from "@/config/site";

/**
 * The grounded knowledge base.
 *
 * Built from the site's own content rather than written alongside it.
 * SESSION-PROMPTS.md says "grounded pages only, each sourced from existing
 * site copy or SOURCES.md. Nothing new that isn't already verified" — and
 * the surest way to honour that is to leave no second copy to drift.
 *
 * The FAQ pages below ARE config/faq.ts. Change an answer on the site and
 * Maya's answer changes with it, in the same deploy, with no chance of the
 * two disagreeing. Entries awaiting a business decision (answer: null) are
 * excluded here exactly as they are excluded from the page's JSON-LD: an
 * unanswered question should produce "I don't know, a person will
 * confirm", not a placeholder delivered confidently.
 *
 * These pages hold facts only. What Maya may do with a fact — including
 * that she never tells a seller which route their own car took — is
 * behaviour, and lives in agent/prompt.md. Keeping instructions out of the
 * knowledge means every page here can be read aloud to a seller as it
 * stands, which is what the guard test below actually checks.
 *
 * The handful of pages that cannot be derived quote published copy
 * verbatim. test/knowledge.test.ts
 * asserts those quotes still appear in the pages they came from, so
 * editing the site breaks the build rather than silently leaving Maya
 * saying last month's policy.
 */

export interface KnowledgePage {
  id: string;
  title: string;
  body: string;
  /** Where this came from, shown in the review log. */
  source: string;
}

function faqPages(): KnowledgePage[] {
  return FAQ.filter((entry) => entry.answer !== null).map((entry, index) => ({
    id: `faq-${index + 1}`,
    title: entry.question,
    body: entry.answer as string,
    source: "config/faq.ts — published at /faq",
  }));
}

function promisePage(): KnowledgePage {
  return {
    id: "promises",
    title: "What we promise, in full",
    body: [
      `One final offer ${PROMISES.offerWindow}. Opening hours are ${OPENING_HOURS_LINE}.`,
      `The offer stands for ${PROMISES.offerValidDays} days, as long as the mileage and condition stay as described.`,
      `${PROMISES.collection}. ${PROMISES.collectionAim} — an aim, not a promise. For now, collection does not cover ${PROMISES.collectionExclusions}.`,
      `${KEEPER_AT_COLLECTION.join(". ")}.`,
      "We pay by Faster Payments bank transfer, only into the keeper's bank account, never cash. We take the car only once the money has landed.",
      `${PROMISES.fees}: no admin fee, no collection fee, no transfer fee.`,
      "The offer can only change at collection, and only for one of these reasons:",
      ...OFFER_CHANGE_REASONS.map((reason) => `- ${reason}.`),
      "You can cancel free at any point before we pay you. Once the payment has landed, the sale is final.",
      "",
      "This list is complete. Anything not on it is not promised, however reasonable it sounds.",
    ].join("\n"),
    source: "config/site.ts PROMISES, HOW_WE_BUY, OFFER_CHANGE_REASONS + /how-it-works",
  };
}

function scopePage(): KnowledgePage {
  return {
    id: "what-we-buy",
    title: "What we buy",
    body: [
      `${SITE.name} buys any make — cars, vans and motorbikes — collected anywhere in ${PROMISES.collectionArea}.`,
      `As a guide, up to ${WHAT_WE_BUY.guide.maxAgeYears} years old and under ${WHAT_WE_BUY.guide.maxMileage.toLocaleString("en-GB")} miles, but that is a guide and not a rule; the form takes any vehicle.`,
      "Category N, yes. Category S, no. Non-runners case by case. No part-exchange. We need the V5C.",
      "",
      `Some cars are in demand in ${EXPORT_MARKET}, which drives on the left like the UK. That demand is why offers on certain young premium SUVs can beat a general buyer's.`,
    ].join("\n"),
    source: "config/site.ts WHAT_WE_BUY, config/faq.ts, /export — published copy",
  };
}

export function knowledgeBase(): KnowledgePage[] {
  return [promisePage(), scopePage(), ...faqPages()];
}

/** The knowledge base as it is injected into the system prompt. */
export function knowledgeAsText(): string {
  return knowledgeBase()
    .map((page) => `## ${page.title}\n\n${page.body}`)
    .join("\n\n");
}
