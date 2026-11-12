import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  COMPANY,
  COMPANY_IDENTITY_CONFIRMED,
  showCompanyIdentity,
} from "@/config/site";

/**
 * The company name is on hold for production.
 *
 * Owner's instruction, 12 November 2026: do not deploy the registered
 * company name to production until Alex confirms it stays. Preview
 * builds show it so it can be reviewed; production builds do not.
 */
afterEach(() => vi.unstubAllEnvs());

describe("the company identity hold", () => {
  it("is on until someone flips it on purpose", () => {
    expect(COMPANY_IDENTITY_CONFIRMED).toBe(false);
  });

  it("hides the name on a production build and shows it on a preview", () => {
    vi.stubEnv("VERCEL_ENV", "production");
    expect(showCompanyIdentity()).toBe(false);
    vi.stubEnv("VERCEL_ENV", "preview");
    expect(showCompanyIdentity()).toBe(true);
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
