import { JsonLd } from "@/components/seo/JsonLd";
import {
  SITE,
  CONTACT,
  COMPANY,
  OPENING_HOURS,
  PROMISES,
  absoluteUrl,
  hasValue,
  showCompanyIdentity,
} from "@/config/site";

/**
 * The business and the site, once, as a linked graph.
 *
 * Emitted from the public layout rather than per page. Two entities,
 * each with an `@id` so everything else can point at them instead of
 * describing the business again: a BlogPosting's publisher, a
 * BreadcrumbList's site, a future Product's seller. Repeating the
 * organisation on every page is how the same business ends up
 * described three slightly different ways.
 *
 * **AutoDealer, not Organization.** It is the specific type, and the
 * more specific type is always the better claim. It is also an
 * Organization subtype, so anything expecting one still resolves.
 *
 * **Only fields we actually have.** No telephone until there is a
 * number, no sameAs, and above all no aggregateRating — there are no
 * reviews, and a rating asserted without them is both a fabricated
 * business fact (CLAUDE.md section 3) and a manual action waiting to
 * happen.
 *
 * **The registered office is not the dealer's address.** It belongs to
 * the legal entity, so it sits on a separate Organization node that the
 * AutoDealer names as its `parentOrganization`. Putting it on the
 * AutoDealer would tell search engines that cars are handled at 128
 * City Road, which is a registered-office address and nothing more. The
 * dealer is a service-area business: `areaServed`, no street address.
 */
export const ORG_ID = "#organization";
export const COMPANY_ID = "#company";
export const SITE_ID = "#website";

export function SiteJsonLd() {
  const organisation: Record<string, unknown> = {
    "@type": "AutoDealer",
    "@id": absoluteUrl("/") + ORG_ID,
    name: SITE.name,
    url: absoluteUrl("/"),
    logo: absoluteUrl("/icon"),
    // A static file, not the OG route: Next serves that route at a
    // hashed path (/opengraph-image-xxxx), so the plain URL is a 404
    // and was one on the live site until 31 October 2026.
    image: absoluteUrl("/photography/hero-home.jpg"),
    description: `A UK car buying service. Any make, collected free anywhere in ${PROMISES.collectionArea}. One final offer, no fees, paid by bank transfer before we take the car.`,
    areaServed: {
      "@type": "AdministrativeArea",
      name: `Mainland Great Britain, excluding ${PROMISES.collectionExclusions}`,
    },
    knowsLanguage: "en-GB",
    email: CONTACT.email,
    openingHoursSpecification: OPENING_HOURS.map((row) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: row.schemaDays.map((day) => `https://schema.org/${day}`),
      opens: row.opens,
      closes: row.closes,
    })),
  };
  if (hasValue(CONTACT.phone)) organisation.telephone = CONTACT.phone;

  /*
   * HOLD: the legal entity is published on preview builds only until
   * Alex confirms the company (config/site.ts).
   */
  const company: Record<string, unknown> | null = showCompanyIdentity()
    ? {
        "@type": "Organization",
        "@id": absoluteUrl("/") + COMPANY_ID,
        legalName: COMPANY.registeredName,
        identifier: {
          "@type": "PropertyValue",
          propertyID: "Companies House company number",
          value: COMPANY.companyNumber,
        },
        address: {
          "@type": "PostalAddress",
          streetAddress: COMPANY.registeredOffice.streetAddress,
          addressLocality: COMPANY.registeredOffice.locality,
          postalCode: COMPANY.registeredOffice.postcode,
          addressCountry: COMPANY.registeredOffice.country,
        },
        url: COMPANY.companiesHouseUrl,
      }
    : null;
  if (company) {
    organisation.parentOrganization = { "@id": absoluteUrl("/") + COMPANY_ID };
  }

  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@graph": [
          organisation,
          ...(company ? [company] : []),
          {
            "@type": "WebSite",
            "@id": absoluteUrl("/") + SITE_ID,
            url: absoluteUrl("/"),
            name: SITE.name,
            inLanguage: "en-GB",
            publisher: { "@id": absoluteUrl("/") + ORG_ID },
            /*
             * No `potentialAction`/SearchAction. There is no site
             * search, and describing one that does not exist is a
             * claim about the page that the page does not support —
             * which is exactly what Google's structured data policy
             * calls mismatched content. It goes in when search does.
             */
          },
        ],
      }}
    />
  );
}
