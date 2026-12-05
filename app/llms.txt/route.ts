import {
  COMPANY,
  CONTACT,
  EXPORT_MARKET,
  HOME_META,
  HOW_WE_BUY,
  OFFER_CHANGE_REASONS,
  OPENING_HOURS_LINE,
  PROMISES,
  REGISTERED_OFFICE_LINE,
  SITE,
  SPECIAL_CASES,
  absoluteUrl,
  showCompanyIdentity,
} from "@/config/site";
import { MODELS } from "@/config/models";
import { getAllPosts } from "@/lib/blog";

/**
 * /llms.txt: a plain summary of the business for AI search tools
 * (small fixes, 5 December 2026), following the llmstxt.org layout.
 *
 * Built from the same config the pages read, so it cannot say anything
 * the site does not: every sentence below is a published fact or a
 * page's own description. Nothing about any particular car, and none
 * of the internal guide figures, reaches it.
 */
export const dynamic = "force-static";

const link = (title: string, path: string, note: string) =>
  `- [${title}](${absoluteUrl(path)}): ${note}`;

function body(): string {
  const identity = showCompanyIdentity()
    ? `${COMPANY.tradingName} is a trading name of ${COMPANY.registeredName}, registered in ${COMPANY.jurisdiction}, company no. ${COMPANY.companyNumber}, registered office ${REGISTERED_OFFICE_LINE}.`
    : `${SITE.name} buys cars from private sellers in Great Britain.`;

  return [
    `# ${SITE.name}`,
    "",
    `> A UK car buying service. Any make of car, van or motorbike, collected free in ${PROMISES.collectionArea}. One final offer ${PROMISES.offerWindow}, no fees, and paid before we take the car.`,
    "",
    identity,
    "",
    "We buy as principal: we are not a marketplace or an auction, and we do not pass your details to dealers. A person reviews every enquiry and makes every offer.",
    "",
    "## What we buy",
    "",
    "- Any make: cars, vans and motorbikes.",
    `- ${SPECIAL_CASES.nonRunner}.`,
    `- ${SPECIAL_CASES.companyKeeper}.`,
    "",
    "## How it works",
    "",
    ...HOW_WE_BUY.map((step, index) => `${index + 1}. ${step.title}. ${step.body}`),
    "",
    "## The offer",
    "",
    `- One final offer ${PROMISES.offerWindow}, not a provisional figure.`,
    `- It stands for ${PROMISES.offerValidDays} days. ${PROMISES.offerHolds}.`,
    `- ${PROMISES.fees}.`,
    `- ${PROMISES.payment}, into the bank account of the keeper named on the V5C.`,
    "",
    "The only reasons an offer can change at collection:",
    "",
    ...OFFER_CHANGE_REASONS.map((reason) => `- ${reason}`),
    "",
    "## Coverage and hours",
    "",
    `- ${PROMISES.collection}. For now, collection does not cover ${PROMISES.collectionExclusions}.`,
    `- ${PROMISES.collectionAim}.`,
    `- Opening hours: ${OPENING_HOURS_LINE}.`,
    `- Email: ${CONTACT.email}`,
    "",
    "## Why some offers are stronger",
    "",
    `Some of the cars we buy are sold to buyers in ${EXPORT_MARKET}, where traffic drives on the left and UK right-hand-drive cars are the local standard. That demand is why our offers on some younger, well-specified models can be stronger. Every other car is priced against the UK trade.`,
    "",
    "## Key pages",
    "",
    link("Home", "/", HOME_META.description),
    link("Get my offer", "/valuation", "The form: registration first, then the car, the sale and how to reach you."),
    link("How it works", "/how-it-works", "The eight steps from registration to payment, and the reasons an offer can change."),
    link("Why we pay more for some cars", "/export", "The export market behind our stronger offers on some models."),
    link("Frequently asked questions", "/faq", "Finance, collection, payment, write-offs, documents and the V5C."),
    link("About us", "/about", "Who we are and how we buy."),
    "",
    "## Model pages",
    "",
    ...MODELS.map((model) => link(model.h1, `/${model.slug}`, model.metaDescription)),
    "",
    "## Guides",
    "",
    ...getAllPosts().map((post) => link(post.title, `/blog/${post.slug}`, post.seoDescription ?? post.description)),
    "",
    "## Legal",
    "",
    link("Privacy policy", "/privacy", "What we collect, why, who we share it with and how long we keep it."),
    link("Terms of service", "/terms", "The terms on which we make offers, collect cars and pay sellers."),
    link("Cookie policy", "/cookies", "What the site stores in your browser."),
    "",
  ].join("\n");
}

export function GET(): Response {
  return new Response(body(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
