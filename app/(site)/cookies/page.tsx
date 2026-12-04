import type { Metadata } from "next";
import { LegalArticle } from "@/components/ui/LegalArticle";
import { ManageConsentButton } from "@/components/consent/ManageConsentButton";

export const metadata: Metadata = {
  title: "Cookie policy",
  description:
    "What this site stores in your browser — which is very little — and the choice you have over it.",
  alternates: { canonical: "/cookies" },
};

/**
 * Rewritten 12 November 2026. Every name below is one this code
 * actually sets; the pre-launch audit (31 October) found `tmh-thank-you`
 * being set and not listed, which this version fixes. The assistant's
 * storage is described as off because the assistant is: its launcher
 * is hidden on every public page (config/site.ts, AGENT_LAUNCHER_PUBLIC).
 *
 * NOT REVIEWED BY A SOLICITOR (PENDING-INFO.md).
 */
export default function CookiesPage() {
  return (
    <LegalArticle
      title="Cookie policy"
      description={metadata.description as string}
      path="/cookies"
      labelledBy="cookies-heading"
    >
      <h2>The short version</h2>
      <p>
        This site sets no advertising cookies and no analytics cookies. What
        it does store is listed below, and all of it is needed for the site to
        work.
      </p>

      <h2>What we store</h2>
      <ul>
        <li>
          <span className="font-mono">tmh-consent</span> — remembers your
          cookie choice so we do not ask on every visit. Kept in your
          browser&apos;s local storage, never sent to us, and kept until you
          clear it or change your choice.
        </li>
        <li>
          <span className="font-mono">tmh_leads</span> — records that this
          browser started a particular enquiry, so nothing can be added to it
          from anywhere else. A cookie only our server can read, and it
          expires after a day.
        </li>
        <li>
          <span className="font-mono">tmh-thank-you</span> — set when you send
          the form, so the confirmation page can tell you how we will be in
          touch. A cookie only our server can read, and it expires after 15
          minutes.
        </li>
      </ul>

      <h2>The assistant</h2>
      <p>
        We are not currently offering the on-site assistant. If we switch it
        on, this page will list what it stores before it does.
      </p>

      <h2>Staff sign-in</h2>
      <p>
        Our own staff dashboard sets sign-in cookies for the people who use
        it. They are never set for anyone selling a car.
      </p>

      <h2>Analytics</h2>
      <p>
        We may add privacy-respecting analytics to understand how the site is
        used. If we do, it will load only if you have chosen to allow it —
        nothing non-essential runs before that choice — and this page will
        name the provider and exactly what it sets.
      </p>

      <h2>Your choice</h2>
      <p>
        You can change your mind at any time. This button clears your stored
        choice and brings the banner back:
      </p>
      <p>
        <ManageConsentButton />
      </p>
    </LegalArticle>
  );
}
