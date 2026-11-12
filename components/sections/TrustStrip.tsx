import { Container } from "@/components/ui/Container";
import { COMPANY, hasValue, showCompanyIdentity } from "@/config/site";

/**
 * Two registrations a seller can check for themselves.
 *
 * Both link out to the public register rather than asserting anything
 * on our own authority, which is the point: a badge we drew is a claim,
 * a link to Companies House is evidence.
 *
 * Each item appears only when it is real. The company is held back on
 * production until Alex confirms it (config/site.ts), and the ICO
 * number does not exist yet — so on production today this renders
 * nothing at all, which is the correct thing for it to do.
 */
export function TrustStrip() {
  const company = showCompanyIdentity();
  const ico = hasValue(COMPANY.icoNumber);
  if (!company && !ico) return null;

  return (
    <section aria-label="Registrations" className="border-y border-line bg-paper py-6">
      <Container>
        <ul className="flex flex-col gap-3 text-sm text-structure sm:flex-row sm:flex-wrap sm:gap-x-10">
          {company && (
            <li>
              Registered at Companies House,{" "}
              <a
                href={COMPANY.companiesHouseUrl}
                className="link-draw text-ink"
              >
                company no.{" "}
                <span className="data-inline font-mono">{COMPANY.companyNumber}</span>
              </a>
            </li>
          )}
          {ico && (
            <li>
              Registered with the Information Commissioner&apos;s Office,{" "}
              <a
                href="https://ico.org.uk/ESDWebPages/Search"
                className="link-draw text-ink"
              >
                number{" "}
                <span className="data-inline font-mono">{COMPANY.icoNumber}</span>
              </a>
            </li>
          )}
        </ul>
      </Container>
    </section>
  );
}
