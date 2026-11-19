import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { DROP_OFF, dropOffAvailable } from "@/config/site";
import { FAQ, PUBLISHED_FAQ } from "@/config/faq";

/**
 * Drop-off and the £50 bonus: built, and switched off until the owner
 * says otherwise (19 November 2026). Nothing about it — no address, no
 * bonus, no FAQ answer — may reach a page while it is off.
 */
const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

describe("drop-off", () => {
  it("is switched off, with no address", () => {
    expect(DROP_OFF.enabled).toBe(false);
    expect(DROP_OFF.address).toMatch(/^AWAITING_RESPONSE/);
    expect(dropOffAvailable()).toBe(false);
  });

  it("keeps its FAQ question out of the page and the schema while off", () => {
    const entry = FAQ.find((e) => e.question === "Can I drop my car off instead?");
    expect(entry, "the question is built").toBeDefined();
    expect(entry?.answer).toBeNull();
    expect(PUBLISHED_FAQ.some((e) => e.question === entry?.question)).toBe(false);
  });

  it("is gated on availability everywhere it is built", () => {
    for (const file of ["app/(site)/how-it-works/page.tsx", "app/(site)/terms/page.tsx"]) {
      const source = read(file);
      expect(source, file).toMatch(/dropOffAvailable\(\) &&/);
    }
  });

  it("would stay off without a real address even if the flag were flipped", () => {
    const site = read("config/site.ts");
    expect(site).toMatch(/return DROP_OFF\.enabled && hasValue\(DROP_OFF\.address\);/);
  });
});
