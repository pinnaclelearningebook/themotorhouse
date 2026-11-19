import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  COMPANY,
  COMPANY_IDENTITY_CONFIRMED,
  showCompanyIdentity,
} from "@/config/site";

/**
 * Who the seller is dealing with in law.
 *
 * Held for production on 12 November 2026 and approved on 19 November:
 * the registered name now shows on every build. The mechanism stays, so
 * these tests check both the decision and that the switch still works.
 */
afterEach(() => vi.unstubAllEnvs());

describe("the company identity hold", () => {
  it("is approved, so production shows it (19 November 2026)", () => {
    expect(COMPANY_IDENTITY_CONFIRMED).toBe(true);
    vi.stubEnv("VERCEL_ENV", "production");
    expect(showCompanyIdentity()).toBe(true);
  });

  it("uses the exact registered name, (CYP) included", () => {
    expect(COMPANY.registeredName).toContain("(CYP)");
  });

  it("is checked by every surface that names the company", () => {
    for (const file of [
      "components/sections/Footer.tsx",
      "components/sections/TrustStrip.tsx",
      "components/seo/SiteJsonLd.tsx",
      "app/(site)/privacy/page.tsx",
      "app/(site)/terms/page.tsx",
    ]) {
      const source = readFileSync(join(process.cwd(), file), "utf8");
      if (source.includes("COMPANY.registeredName")) {
        expect(source, `${file} names the company without the hold`).toMatch(
          /showCompanyIdentity\(\)/,
        );
      }
    }
  });

  it("matches the Companies House register", () => {
    // Checked 12 November 2026 (SOURCES.md).
    expect(COMPANY.registeredName).toBe("GB Vehicle Exports (CYP) Ltd");
    expect(COMPANY.companyNumber).toBe("17571894");
    expect(COMPANY.companiesHouseUrl).toMatch(/\/company\/17571894$/);
  });
});
