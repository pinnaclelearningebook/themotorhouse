/**
 * Single source of truth for all business details.
 * Nothing in here may be invented. Unknown values carry the
 * AWAITING_RESPONSE prefix and a matching line in PENDING-INFO.md.
 */

const AWAITING = "AWAITING_RESPONSE";

/** True while a config value is still a placeholder. */
export function isAwaiting(value: string): boolean {
  return value.startsWith(AWAITING);
}

export const SITE = {
  name: "The Motor House",
  domain: "www.selltothemotorhouse.co.uk",
} as const;

/**
 * The home page's title and description. Read by the root metadata and
 * by the home page's WebPage schema, so the two cannot disagree.
 */
export const HOME_META = {
  title: `${SITE.name}: a firm offer for your car`,
  description:
    "Any make, collected free in mainland Great Britain. One final offer within 2 hours during opening hours, no fees, and paid before we take the car.",
} as const;

/**
 * Absolute base URL, needed for canonicals, the sitemap and OG images.
 *
 * NEXT_PUBLIC_SITE_URL is the real domain, set in all three Vercel
 * environments on 15 October 2026. Before it was set, every page on
 * www.selltothemotorhouse.co.uk carried a canonical pointing at
 * themotorhouse.vercel.app — two hosts serving identical content with
 * the wrong one declared the original, which is the one configuration
 * mistake that can stop a new domain ranking at all.
 *
 * The fallback is `SITE.domain`, not the deployment hostname. That arm
 * was how the wrong canonical got out in the first place: the
 * platform variable it read is the *project's* production hostname,
 * so it returned themotorhouse.vercel.app on every build, production
 * included, and a single missing or blank environment variable was
 * enough to put it back on every page. The domain is not a secret and
 * does not change per environment, so it is committed — an unset
 * variable now degrades to the correct answer, and test/seo.test.ts
 * fails if that arm is ever reinstated.
 *
 * Localhost only in development, where an absolute URL has to point at
 * the machine serving the page.
 */
export function siteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, "");
  if (process.env.NODE_ENV === "development") return "http://localhost:3000";
  return `https://${SITE.domain}`;
}

export function absoluteUrl(path: string): string {
  return `${siteUrl()}${path === "/" ? "" : path}`;
}

/**
 * The only export market we currently supply. Never widen this without
 * evidence (SOURCES.md).
 *
 * Named in exactly four places, and nowhere else:
 *   /export                            the explainer page
 *   the FAQ                            where a seller asks directly
 *   /blog/why-uk-cars-are-exported     the explainer in long form, where
 *                                      naming one checkable market
 *                                      instead of gesturing at a
 *                                      continent IS the argument
 *   /llms.txt                          the plain summary for AI search,
 *                                      which restates /export
 *
 * Everywhere else — home, about, model pages, every other post — the
 * story is told as "export demand" or "the exporters we work with". The
 * site is a general car buying service first, and export is why some
 * offers are strong rather than what the business is about.
 */
export const EXPORT_MARKET = "Cyprus" as const;

/**
 * How a seller reaches us.
 *
 * Supplied 12 November 2026. The phone and WhatsApp numbers are not
 * yet decided, and a placeholder renders nothing — `hasValue()` is what
 * every surface checks, so a missing number hides its link rather than
 * printing a dead one.
 */
export const CONTACT = {
  email: "hello@selltothemotorhouse.co.uk",
  privacyEmail: "privacy@selltothemotorhouse.co.uk",
  phone: `${AWAITING}: business phone number`,
  whatsapp: `${AWAITING}: WhatsApp number`,
} as const;

/**
 * Who the seller is dealing with in law.
 *
 * Checked against the Companies House register on 12 November 2026
 * (SOURCES.md): name, number and registered office all match, status
 * active, incorporated 10 November 2026, SIC 45112.
 *
 * The registered office is a registered office, not a trading address.
 * It goes in the footer and the legal pages because the Companies Act
 * requires it; it must not become a Google Business Profile address or
 * an AutoDealer street address that implies cars are handled there.
 */
export const COMPANY = {
  tradingName: "The Motor House",
  registeredName: "GB Vehicle Exports (CYP) Ltd",
  companyNumber: "17571894",
  jurisdiction: "England and Wales",
  registeredOffice: {
    streetAddress: "128 City Road",
    locality: "London",
    postcode: "EC1V 2NX",
    country: "GB",
  },
  companiesHouseUrl:
    "https://find-and-update.company-information.service.gov.uk/company/17571894",
  /** Not VAT registered, so there is no number to show. */
  vatRegistered: false,
  icoNumber: `${AWAITING}: ICO registration number`,
} as const;

export const REGISTERED_OFFICE_LINE = `${COMPANY.registeredOffice.streetAddress}, ${COMPANY.registeredOffice.locality} ${COMPANY.registeredOffice.postcode}`;

/** True once a config value is real rather than a placeholder. */
export function hasValue(value: string | null | undefined): value is string {
  return Boolean(value) && !isAwaiting(value as string);
}

/**
 * Whether this build may show the registered company name.
 *
 * Held for production from 12 November 2026 while Alex decided whether
 * GB Vehicle Exports (CYP) Ltd stayed; approved on 19 November 2026.
 * The flag stays so that a change of company is again one line, and
 * every surface that names the company still reads it.
 *
 * `VERCEL_ENV` is read at build time, and these pages are statically
 * generated per deployment, so a preview and production built from the
 * same commit differ in exactly this and nothing else.
 */
export const COMPANY_IDENTITY_CONFIRMED = true;

export function showCompanyIdentity(): boolean {
  return COMPANY_IDENTITY_CONFIRMED || process.env.VERCEL_ENV !== "production";
}

/**
 * When a person is here to answer. UK time throughout.
 *
 * One value, read by every page that mentions the two-hour reply, by
 * the FAQ, and by the openingHoursSpecification in the site schema.
 * `PublicHolidays` is a schema.org DayOfWeek, which is how "bank
 * holidays" is expressed there.
 */
export const OPENING_HOURS = [
  {
    label: "Monday to Friday",
    short: "Mon–Fri",
    schemaDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    opens: "08:00",
    closes: "20:00",
    display: "8am–8pm",
  },
  {
    label: "Saturday",
    short: "Sat",
    schemaDays: ["Saturday"],
    opens: "09:00",
    closes: "18:00",
    display: "9am–6pm",
  },
  {
    label: "Sunday and bank holidays",
    short: "Sun and bank holidays",
    schemaDays: ["Sunday", "PublicHolidays"],
    opens: "10:00",
    closes: "16:00",
    display: "10am–4pm",
  },
] as const;

export const OPENING_HOURS_TIMEZONE = "Europe/London";

/**
 * Which bank holidays the Sunday hours apply to. Owner's decision,
 * 4 December 2026: the England and Wales calendar, whichever nation
 * the seller is in. Scotland and Northern Ireland have different ones.
 */
export const BANK_HOLIDAYS = {
  calendar: "England and Wales",
  source: "https://www.gov.uk/bank-holidays",
} as const;

/**
 * "Mon–Fri 8am–8pm, Sat 9am–6pm, Sun and bank holidays 10am–4pm (UK
 * time, England and Wales bank holidays)"
 */
export const OPENING_HOURS_LINE = `${OPENING_HOURS.map(
  (row) => `${row.short} ${row.display}`,
).join(", ")} (UK time, ${BANK_HOLIDAYS.calendar} bank holidays)`;

/**
 * The virtual employee (CLAUDE.md section 10).
 *
 * The name is here rather than in the prompt because it appears in four
 * places — the widget, agent/prompt.md, the seller auto-reply and the AI
 * disclosure — and a name that lives in one of them drifts out of the
 * others. agent/prompt.md carries {{AGENT_NAME}} and is templated at
 * load time.
 *
 * "Maya" is a working name pending a decision in PENDING-INFO.md.
 */
export const AGENT = {
  name: "Maya",
  /**
   * Shown on first contact and in the widget. UK GDPR and the CAP rules
   * both point the same way: a seller should never be unsure whether
   * they are talking to a person.
   */
  disclosure: "I'm an assistant, not a person",
} as const;

/**
 * What we commit to. Supplied by Alex, 12 November 2026.
 *
 * The two-hour reply is qualified by opening hours everywhere it
 * appears. `offerWindow` is the only phrasing the site uses for it;
 * test/promises.test.ts fails the build on a two-hour promise that does
 * not say "opening hours" within the same sentence.
 */
/**
 * Drop your car off instead of having it collected, for a bonus.
 *
 * Owner's decision, 19 November 2026: built, switched off, and no
 * address shown until he says otherwise. It stays off without a real
 * address even if `enabled` is flipped, because an offer to drop a car
 * off with nowhere to drop it is worse than no offer at all.
 */
export const DROP_OFF = {
  enabled: false,
  bonusPounds: 50,
  address: `${AWAITING}: drop-off address`,
} as const;

export function dropOffAvailable(): boolean {
  return DROP_OFF.enabled && hasValue(DROP_OFF.address);
}

/**
 * Whether the assistant's launcher may appear on any public page.
 *
 * Owner's instruction, 12 November 2026: Maya stays off and her
 * launcher is hidden on every public page until further notice. This
 * sits above the `agent_enabled` setting and the admin preview: with it
 * false, no public page offers her to anyone, signed in or not. The
 * agent endpoints are untouched — they still answer only to the access
 * rules in lib/agent/access.ts — so admin testing from /admin/review
 * keeps working.
 */
export const AGENT_LAUNCHER_PUBLIC = false;

/**
 * Vercel Web Analytics: cookieless page-view counts (small fixes,
 * 5 December 2026). Vercel adds its script route to a deployment only
 * once Web Analytics is enabled on the project; a deployment without it
 * answers the script path with a 404 and an error in every page's
 * console. Checked 5 December 2026: the preview built from this commit
 * serves the script. If Web Analytics is ever switched off on the
 * project, set this to false in the same change. The cookie policy and
 * the privacy policy read the same switch, so they describe the
 * counting only while it happens.
 */
export const WEB_ANALYTICS_ENABLED = true;

export const PROMISES = {
  offerWithinHours: 2,
  offerWindow: "within 2 hours during opening hours",
  offerValidDays: 7,
  /**
   * The one way the site says whether the offer can move (owner's
   * decision, 5 December 2026). It names both halves of the five
   * published reasons, the description and the history check, so it
   * can never read as "the offer never changes". test/promises.test.ts
   * fails the build on the older unconditional lines.
   */
  offerHolds: "Your offer stands unless the vehicle isn't as described or a history check flags a problem",
  collectionWithinHours: 48,
  /**
   * An aim, never a promise (owner's decision, 4 December 2026). This
   * exact sentence is the only way the site states it.
   */
  collectionAim: "We aim to collect within 48 hours of you accepting",
  collectionArea: "mainland Great Britain",
  collectionExclusions: "Northern Ireland, the Scottish Highlands and the islands",
  collection: "Free collection anywhere in mainland Great Britain",
  payment: "Paid by bank transfer before we take the car",
  fees: "No fees of any kind",
  mileageTolerance: 500,
} as const;

/**
 * How a purchase actually runs, in order. The how-it-works page, the
 * home summary, the FAQ and the terms all draw from this list.
 */
export const HOW_WE_BUY = [
  {
    title: "Tell us about the car",
    body: "Your registration, the mileage, an honest description of its condition and some photos.",
  },
  {
    title: `One final offer ${PROMISES.offerWindow}`,
    body: "A person reviews what you sent and replies with one final offer, not a provisional figure to be revisited later.",
  },
  {
    title: `The offer stands for ${PROMISES.offerValidDays} days`,
    body: "Unless the vehicle isn't as described or a history check flags a problem.",
  },
  {
    title: "Accept, and we arrange collection",
    body: `${PROMISES.collectionAim}. Collection is free.`,
  },
  {
    title: "A short check at collection",
    body: "The keeper named on the V5C needs to be there, with photo ID that matches it. We look the car over, check the documents and run an HPI check.",
  },
  {
    title: "We pay you",
    body: "By Faster Payments bank transfer, only into the keeper's bank account. Never cash.",
  },
  {
    title: "Then we take the car",
    body: "Only once the money has landed in your account.",
  },
  {
    title: "We tell the DVLA together",
    body: "We notify the DVLA on the spot with you, and you get the DVLA's confirmation email.",
  },
] as const;

/**
 * Who has to be at collection, and who gets paid. Owner's decision,
 * 4 December 2026. The exception sentence stays exactly this general:
 * what an exception looks like is agreed case by case, and is not
 * published.
 */
export const KEEPER_AT_COLLECTION = [
  "The keeper named on the V5C needs to be there at collection, with photo ID that matches the V5C",
  "We pay only into the keeper's bank account",
  "Any exception has to be arranged with us before collection",
] as const;

/**
 * Two cases with no published process yet (owner's decision, 5 December
 * 2026). Until Alex settles them, the site says only this, in these
 * words, wherever the question comes up. [NEEDS ALEX] in CONTENT-PLAN.md.
 */
export const SPECIAL_CASES = {
  companyKeeper: "If the vehicle is registered to a company, tell us when you submit and we'll explain what we need",
  nonRunner: "If it doesn't drive, tell us when you submit and we'll confirm how we can collect it",
} as const;

/**
 * The only reasons the offer can change at collection. Shown in full,
 * as a list, on how-it-works, the terms and the FAQ.
 */
export const OFFER_CHANGE_REASONS = [
  "Damage that was not shown in your photos or described",
  "Warning lights or mechanical faults that were not declared",
  `Mileage more than ${PROMISES.mileageTolerance} miles over what you declared`,
  "Keys, the V5C or service history you declared turn out to be missing",
  "The HPI check flags something",
] as const;

/** What to have ready at collection. */
export const DOCUMENTS = [
  { item: "V5C logbook", detail: "In your name, matching your photo ID.", phrase: "the V5C logbook in your name" },
  { item: "Photo ID", detail: "A driving licence or passport.", phrase: "photo ID that matches it" },
  { item: "Proof of address", detail: null, phrase: "proof of address" },
  { item: "Your bank details", detail: "For an account in the same name as the V5C.", phrase: "bank details for an account in the same name" },
  { item: "Service history", detail: "Whatever you have: book, invoices or digital records.", phrase: "your service history" },
  { item: "All the keys", detail: "Including the spare.", phrase: "every key, spare included" },
  { item: "Locking wheel nut", detail: "If the car has them.", phrase: "the locking wheel nut" },
  { item: "MOT certificate", detail: "If the car needs one.", phrase: "the MOT certificate if the car needs one" },
  { item: "Finance settlement letter", detail: "If there is finance outstanding.", phrase: "a finance settlement letter if there is finance outstanding" },
] as const;

/**
 * What we buy. Public pages say "any make" and nothing more.
 *
 * The guide figures are the owner's sense of what suits us best, and
 * are internal only (owner's decision, 4 December 2026): shown to staff
 * on /admin/settings, never on a public page or by Maya.
 * test/promises.test.ts fails the build if one reaches the public
 * output. They are a guide, not limits: the form accepts any vehicle
 * and never turns one away.
 */
export const WHAT_WE_BUY = {
  summary: "Any make",
  guide: {
    maxAgeYears: 15,
    maxMileage: 150_000,
    minValuePounds: 3_000,
  },
} as const;

/** The models we actively target for the export pipeline. */
export const TARGET_MODELS = [
  "Range Rover",
  "Range Rover Sport",
  "Range Rover Evoque",
  "Range Rover Velar",
  "Discovery Sport",
  "Land Rover Defender",
  "Lexus",
  "Mercedes GLE",
] as const;
