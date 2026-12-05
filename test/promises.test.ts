import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join } from "node:path";
import { describe, expect, it } from "vitest";
import { PROMISES } from "@/config/site";

/**
 * What we promise, and the one place it is written down.
 *
 * On 11 October 2026 the home page's assurance strip said "Same-day
 * payment" while every other surface said payment happens before the
 * transporter leaves. Those are not the same promise: one is a
 * deadline nobody agreed to, the other is a sequence we control. The
 * stricter-sounding one was the one on the home page, typed straight
 * into a component as a literal, where nothing could see it drift.
 *
 * So the promises live in config/site and the surfaces read them.
 */

const BANNED = /same[-\s]?day\s+payment|paid\s+same[-\s]?day/i;

const SOURCE_DIRS = ["app", "components", "config", "content", "agent", "lib"];
const SOURCE_EXT = new Set([".ts", ".tsx", ".mdx", ".md", ".json", ".html"]);
const BUILD_EXT = new Set([".html", ".js", ".json", ".txt", ".rsc"]);

function walk(dir: string, keep: (f: string) => boolean): string[] {
  if (!existsSync(dir)) return [];
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    if (entry === "node_modules" || entry === ".git" || entry === "cache") continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...walk(full, keep));
    else if (keep(full)) out.push(full);
  }
  return out;
}

/**
 * Comments are not published, and the rule has to be writable down in
 * the component it governs. Same reasoning as test/trademark.test.ts.
 */
function withoutComments(text: string): string {
  return text.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/(^|[^:])\/\/.*$/gm, "$1");
}

function offenders(files: string[], stripComments = false): string[] {
  const hits: string[] = [];
  for (const file of files) {
    let text: string;
    try {
      text = readFileSync(file, "utf8");
    } catch {
      continue;
    }
    if (stripComments) text = withoutComments(text);
    const match = BANNED.exec(text);
    if (match) {
      const at = Math.max(0, match.index - 40);
      hits.push(`${file}: …${text.slice(at, match.index + 60).replace(/\s+/g, " ")}…`);
    }
  }
  return hits;
}

describe("a payment promise nobody made", () => {
  it("is nowhere in the source", () => {
    const files = SOURCE_DIRS.flatMap((d) =>
      walk(d, (f) => SOURCE_EXT.has(extname(f))),
    );
    expect(files.length).toBeGreaterThan(50);
    expect(offenders(files, true)).toEqual([]);
  });

  it("is nowhere in the built output", () => {
    if (!existsSync(".next")) {
      expect(existsSync(".next"), "run `npm run build` to check the output too").toBe(false);
      return;
    }
    const files = ["/server", "/static"].flatMap((sub) =>
      walk(`.next${sub}`, (f) => BUILD_EXT.has(extname(f))),
    );
    expect(files.length).toBeGreaterThan(10);
    expect(offenders(files)).toEqual([]);
  });

  it("catches the phrasings it is meant to", () => {
    for (const bad of [
      "Same-day payment",
      "same day payment",
      "SAME-DAY PAYMENT",
      "You are paid same day.",
    ]) {
      expect(BANNED.test(bad), bad).toBe(true);
    }
    for (const fine of [
      "Payment before the transporter leaves",
      "Do it the same day.",
      "You'll hear back same-day.",
    ]) {
      expect(BANNED.test(fine), fine).toBe(false);
    }
  });
});

describe("the assurance strip", () => {
  const strip = readFileSync("components/sections/AssuranceStrip.tsx", "utf8");
  const code = withoutComments(strip);

  it("reads every promise from config rather than retyping it", () => {
    expect(strip).toMatch(/PROMISES\.collection/);
    expect(strip).toMatch(/PROMISES\.payment/);
    expect(strip).toMatch(/PROMISES\.offerWithinHours/);
  });

  it("states no promise the config does not", () => {
    // Anything in quotes in this file that reads like a claim is a
    // claim nobody else can see. The only literals allowed are the
    // words around the constants.
    expect(code).not.toMatch(/Same-day/i);
    expect(code).not.toMatch(/Free UK collection/);
    // And the comment that explains the rule really is still there, or
    // the assertion above is passing on an empty file.
    expect(strip).toMatch(/Same-day/);
  });

  it("is the published wording, to the word", () => {
    // Supplied by Alex, 12 November 2026.
    expect(PROMISES.collection).toBe("Free collection anywhere in mainland Great Britain");
    expect(PROMISES.payment).toBe("Paid by bank transfer before we take the car");
    expect(PROMISES.offerWithinHours).toBe(2);
    expect(PROMISES.offerWindow).toBe("within 2 hours during opening hours");
  });
});

/**
 * The two-hour reply, always with its qualifier.
 *
 * From 12 November 2026 the business publishes opening hours, and the
 * two-hour reply holds during them. A two-hour promise that does not say
 * so is the old, unconditional one — the thing a seller who enquires at
 * 11pm on a Sunday would be entitled to quote back at us.
 *
 * So every sentence that promises two hours must also say "opening
 * hours", in the source and in the built pages. A sentence that
 * disclaims rather than promises ("I don't know whether…") is not a
 * promise and is not checked.
 */
const TWO_HOURS = /\b(?:within|in)\s+(?:2|two)\s+hours?\b/gi;
const QUALIFIER = /opening hours/i;
const DISCLAIMER = /\b(?:don'?t know|can'?t say|not sure|whether)\b/i;

/** Files that describe the rule rather than make the promise. */
const RULE_FILES = new Set([
  join("agent", "guards.ts"),
  join("test", "promises.test.ts"),
]);

function sentenceAround(text: string, index: number): string {
  const before = text.slice(0, index);
  const start = Math.max(
    before.lastIndexOf(". "),
    before.lastIndexOf("? "),
    before.lastIndexOf("! "),
    before.lastIndexOf("\n\n"),
    before.lastIndexOf(">"),
  );
  const after = text.slice(index);
  const ends = [". ", ".\n", '."', ".`", "? ", "! ", "\n\n", "<"]
    .map((mark) => after.indexOf(mark))
    .filter((at) => at > 0);
  const end = ends.length ? Math.min(...ends) : after.length;
  return text.slice(start + 1, index + end).replace(/\s+/g, " ");
}

function unqualified(text: string): string[] {
  const hits: string[] = [];
  for (const match of text.matchAll(TWO_HOURS)) {
    const sentence = sentenceAround(text, match.index ?? 0);
    if (QUALIFIER.test(sentence) || DISCLAIMER.test(sentence)) continue;
    hits.push(sentence.trim().slice(0, 160));
  }
  return hits;
}

describe("the two-hour promise", () => {
  it("is never made without opening hours in the source", () => {
    const files = SOURCE_DIRS.flatMap((d) =>
      walk(d, (f) => SOURCE_EXT.has(extname(f))),
    ).filter((f) => !RULE_FILES.has(f));
    const hits: string[] = [];
    for (const file of files) {
      const text = withoutComments(readFileSync(file, "utf8"));
      for (const hit of unqualified(text)) hits.push(`${file}: ${hit}`);
      // The number used directly, rather than through offerWindow, must
      // carry the qualifier within the same stretch of markup.
      if (file !== join("config", "site.ts")) {
        for (const use of text.matchAll(/offerWithinHours/g)) {
          const at = use.index ?? 0;
          // Substituting the number into a {{OFFER_HOURS}} template is not
          // a promise; the template itself is checked where it is written.
          if (/OFFER_HOURS/.test(text.slice(Math.max(0, at - 90), at))) continue;
          const tail = text.slice(at, at + 160);
          if (!QUALIFIER.test(tail)) hits.push(`${file}: …${tail.replace(/\s+/g, " ").slice(0, 100)}`);
        }
      }
    }
    expect(hits).toEqual([]);
  });

  it("is never made without opening hours in the built pages", () => {
    if (!existsSync(".next")) {
      expect(existsSync(".next"), "run `npm run build` to check the output too").toBe(false);
      return;
    }
    const pages = walk(join(".next", "server", "app"), (f) => f.endsWith(".html"));
    expect(pages.length).toBeGreaterThan(10);
    const hits: string[] = [];
    for (const page of pages) {
      const visible = readFileSync(page, "utf8")
        .replace(/<script[\s\S]*?<\/script>/g, " ")
        .replace(/<!-- -->/g, "")
        .replace(/<[^>]+>/g, " ");
      for (const hit of unqualified(visible)) hits.push(`${page}: ${hit}`);
    }
    expect(hits).toEqual([]);
  });

  it("catches the phrasing it is meant to, and passes the qualified one", () => {
    expect(unqualified("A firm offer within two hours.")).toHaveLength(1);
    expect(unqualified("You'll hear from us in 2 hours, guaranteed.")).toHaveLength(1);
    expect(unqualified("One final offer within 2 hours during opening hours.")).toHaveLength(0);
    expect(unqualified("During opening hours you get an offer within two hours.")).toHaveLength(0);
    expect(unqualified("I don't know whether the 2 hours holds on a Sunday.")).toHaveLength(0);
  });
});

/**
 * The 48-hour collection figure is an aim, never a promise.
 *
 * Owner's decision, 4 December 2026: "We aim to collect within 48 hours
 * of you accepting." Until then the site said "we book collection
 * within 48 hours", which a seller can fairly read as a deadline. So any
 * sentence that ties 48 hours to collection must say "aim", in the
 * source and in the built pages.
 */
const FORTY_EIGHT = /\b48[\s-]hours?\b/gi;

function collectionPromises(text: string): string[] {
  const hits: string[] = [];
  for (const match of text.matchAll(FORTY_EIGHT)) {
    const sentence = sentenceAround(text, match.index ?? 0);
    if (!/\bcollect/i.test(sentence) || /\baim\b/i.test(sentence)) continue;
    hits.push(sentence.trim().slice(0, 160));
  }
  return hits;
}

describe("the 48-hour collection aim", () => {
  it("is worded as an aim, from the one config value", () => {
    expect(PROMISES.collectionAim).toBe(
      `We aim to collect within ${PROMISES.collectionWithinHours} hours of you accepting`,
    );
  });

  it("is never stated as a promise in the source", () => {
    const files = SOURCE_DIRS.flatMap((d) =>
      walk(d, (f) => SOURCE_EXT.has(extname(f))),
    ).filter((f) => !RULE_FILES.has(f));
    const hits: string[] = [];
    for (const file of files) {
      const text = withoutComments(readFileSync(file, "utf8"));
      for (const hit of collectionPromises(text)) hits.push(`${file}: ${hit}`);
      // The bare number, outside config, is how the old wording was built.
      if (file !== join("config", "site.ts") && /collectionWithinHours/.test(text)) {
        hits.push(`${file}: uses collectionWithinHours instead of collectionAim`);
      }
    }
    expect(hits).toEqual([]);
  });

  it("is never stated as a promise in the built pages", () => {
    if (!existsSync(".next")) return;
    const pages = walk(join(".next", "server", "app"), (f) => f.endsWith(".html"));
    const hits: string[] = [];
    for (const page of pages) {
      const visible = readFileSync(page, "utf8")
        .replace(/<script[\s\S]*?<\/script>/g, " ")
        .replace(/<!-- -->/g, "")
        .replace(/<[^>]+>/g, " ");
      for (const hit of collectionPromises(visible)) hits.push(`${page}: ${hit}`);
    }
    expect(hits).toEqual([]);
  });

  it("catches the old wording and passes the new", () => {
    expect(collectionPromises("When you accept, we book free collection within 48 hours.")).toHaveLength(1);
    expect(collectionPromises("We collect within 48 hours.")).toHaveLength(1);
    expect(collectionPromises("We aim to collect within 48 hours of you accepting.")).toHaveLength(0);
  });
});

/**
 * The buying guide is internal (owner's decision, 4 December 2026).
 *
 * Public pages say "any make". The age, mileage and value figures in
 * config/site.ts WHAT_WE_BUY.guide are shown to staff on
 * /admin/settings and nowhere else — not on a page, in the FAQ schema,
 * or in Maya's knowledge.
 */
describe("the internal buying guide", () => {
  const ALLOWED = new Set([
    join("config", "site.ts"),
    join("app", "admin", "(workspace)", "settings", "page.tsx"),
  ]);

  it("is read only by config and the admin settings page", () => {
    const files = SOURCE_DIRS.flatMap((d) =>
      walk(d, (f) => SOURCE_EXT.has(extname(f))),
    );
    const readers = files.filter(
      (f) => !ALLOWED.has(f) && /WHAT_WE_BUY|\.guide\.(?:maxAgeYears|maxMileage|minValuePounds)/.test(readFileSync(f, "utf8")),
    );
    expect(readers).toEqual([]);
  });

  it("never reaches a public page in the build", () => {
    if (!existsSync(".next")) return;
    const pages = walk(join(".next", "server", "app"), (f) => f.endsWith(".html"))
      .filter((f) => !f.includes(`${join(".next", "server", "app", "admin")}`));
    const hits: string[] = [];
    for (const page of pages) {
      const text = readFileSync(page, "utf8");
      for (const figure of [/£3,000/, /150,000 miles/, /\b15 years old\b/]) {
        if (figure.test(text)) hits.push(`${page}: ${figure}`);
      }
    }
    expect(hits).toEqual([]);
  });
});

/**
 * Whether the offer can move, said one way.
 *
 * Until 5 December 2026 the home headline said "a firm offer that
 * doesn't change", the assurance strip "It only changes if the car is
 * not as described", and the panel beside the form much the same. None
 * of them was true as written: the fifth published reason, the history
 * check flagging something, is not about the description at all. The
 * owner's decision is one sentence, PROMISES.offerHolds, read by every
 * surface that makes the claim. These are the older lines, and any of
 * them coming back fails the build.
 */
const UNCONDITIONAL = [
  // "never changes", "doesn't change", "will not change"… said of the offer.
  /\b(?:offers?|figures?|numbers?)\b[^.!?\n]{0,40}\b(?:doesn['’]t|does not|do not|don['’]t|won['’]t|will not|never|cannot|can['’]t)\s+changes?\b/i,
  /\bfirm offer that doesn['’]t change\b/i,
  // Conditional, but on the description alone.
  /\bonly changes?\b[^.!?\n]{0,30}\bif the (?:car|vehicle) is(?:n['’]t| not) as (?:you )?described\b/i,
  /\bchanges? at collection only if the (?:car|vehicle) is(?:n['’]t| not) as\b/i,
];

/** Internal notes about the admin's offer record, not public claims. */
const INTERNAL = /^(?:app[\\/]admin|components[\\/]admin|lib[\\/]admin)/;

function unconditionalIn(files: string[], stripComments: boolean): string[] {
  const hits: string[] = [];
  for (const file of files) {
    if (INTERNAL.test(file) || file === join("test", "promises.test.ts")) continue;
    let text: string;
    try {
      text = readFileSync(file, "utf8");
    } catch {
      continue;
    }
    if (stripComments) text = withoutComments(text);
    for (const pattern of UNCONDITIONAL) {
      const match = pattern.exec(text);
      if (match) hits.push(`${file}: …${match[0]}…`);
    }
  }
  return hits;
}

describe("the offer-holds wording", () => {
  it("is the owner's sentence, to the word", () => {
    expect(PROMISES.offerHolds).toBe(
      "Your offer stands unless the vehicle isn't as described or a history check flags a problem",
    );
  });

  it("is read from config by every surface that makes the claim", () => {
    for (const file of [
      "components/sections/Hero.tsx",
      "components/sections/AssuranceStrip.tsx",
      "components/sections/Comparison.tsx",
      "components/sections/Promise.tsx",
      "components/forms/ValuationReassurance.tsx",
      "app/(site)/valuation/thank-you/page.tsx",
      "app/(site)/about/page.tsx",
    ]) {
      expect(readFileSync(file, "utf8"), file).toMatch(/PROMISES\.offerHolds/);
    }
  });

  it("has replaced the unconditional lines in the source", () => {
    const files = SOURCE_DIRS.flatMap((d) => walk(d, (f) => SOURCE_EXT.has(extname(f))));
    expect(unconditionalIn(files, true)).toEqual([]);
  });

  it("has replaced them in the built pages", () => {
    if (!existsSync(".next")) {
      expect(existsSync(".next"), "run `npm run build` to check the output too").toBe(false);
      return;
    }
    const files = walk(".next/server/app", (f) => extname(f) === ".html");
    expect(files.length).toBeGreaterThan(10);
    expect(unconditionalIn(files, false)).toEqual([]);
  });

  it("catches the old lines and lets the new one through", () => {
    const caught = (text: string) => UNCONDITIONAL.some((p) => p.test(text));
    for (const bad of [
      "Sell your car for a firm offer that doesn't change.",
      "It only changes if the car is not as described.",
      "It only changes if the car isn't as described",
      "and only changes at collection if the vehicle is not as you described it.",
      "It changes at collection only if the car is not as you described it.",
      "Our offers stand for seven days and do not change on collection.",
      "The offer never changes.",
    ]) {
      expect(caught(bad), bad).toBe(true);
    }
    for (const fine of [
      `${PROMISES.offerHolds}.`,
      "We make one final offer for the car. The finance does not change it.",
      "What does not change is the paperwork.",
    ]) {
      expect(caught(fine), fine).toBe(false);
    }
  });
});
