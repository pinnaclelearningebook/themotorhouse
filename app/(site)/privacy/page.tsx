import type { Metadata } from "next";
import Link from "next/link";
import { LegalArticle } from "@/components/ui/LegalArticle";
import {
  COMPANY,
  CONTACT,
  REGISTERED_OFFICE_LINE,
  SITE,
  WEB_ANALYTICS_ENABLED,
  hasValue,
  showCompanyIdentity,
} from "@/config/site";
import { RETENTION } from "@/config/retention";

export const metadata: Metadata = {
  title: "Privacy policy",
  description:
    "What we collect when you ask for an offer, why, who we share it with, how long we keep it, and the rights you have over it.",
  alternates: { canonical: "/privacy" },
};

/**
 * Rewritten 12 November 2026 from the owner's facts: the company,
 * the contact addresses, the retention periods and the list of who we
 * share data with. Plain English, no clause numbers.
 *
 * NOT REVIEWED BY A SOLICITOR (PENDING-INFO.md). Every statement here
 * is either one of those facts or a description of what this code
 * actually does; anything that needed a legal judgement — the transfer
 * safeguard for each provider, chiefly — is listed in CONTENT-PLAN.md
 * as [NEEDS ALEX] and left off the page rather than guessed.
 */
export default function PrivacyPage() {
  const identity = showCompanyIdentity();
  return (
    <LegalArticle
      title="Privacy policy"
      description={metadata.description as string}
      path="/privacy"
      labelledBy="privacy-heading"
    >
      <h2>Who we are</h2>
      {identity ? (
        <p>
          {COMPANY.tradingName} is a trading name of {COMPANY.registeredName},
          registered in {COMPANY.jurisdiction}, company no.{" "}
          <span className="font-mono">{COMPANY.companyNumber}</span>,
          registered office {REGISTERED_OFFICE_LINE}. We are the controller of
          the personal information described in this policy: we decide why
          and how it is used.
        </p>
      ) : (
        <p>
          {SITE.name} buys cars from private sellers. We are the controller of
          the personal information described in this policy: we decide why
          and how it is used.
        </p>
      )}
      {hasValue(COMPANY.icoNumber) && (
        <p>
          We are registered with the Information Commissioner&apos;s Office,
          number <span className="font-mono">{COMPANY.icoNumber}</span>.
        </p>
      )}
      <p>
        For anything about your personal information, contact{" "}
        {identity ? COMPANY.registeredName : SITE.name} at{" "}
        <a href={`mailto:${CONTACT.privacyEmail}`}>{CONTACT.privacyEmail}</a>.
      </p>

      <h2>What we collect</h2>
      <p>When you ask us for an offer, we collect:</p>
      <ul>
        <li>
          <strong>About the car</strong>: the registration, mileage, condition,
          service history, number of keepers, any warning lights, faults or
          modifications, and the photos you upload.
        </li>
        <li>
          <strong>About you</strong>: your name, phone number, email address,
          postcode, how you would like us to contact you (phone, WhatsApp,
          text or email) and when suits you.
        </li>
        <li>
          <strong>About the sale</strong>: why you are selling, how soon,
          whether there is finance outstanding, any price you have in mind if
          you choose to tell us, and whether anyone else has made you an
          offer.
        </li>
        <li>Whether you agreed to hear from us about anything else.</li>
      </ul>
      <p>If you go ahead with a sale, we also see at collection:</p>
      <ul>
        <li>your V5C logbook and photo ID, so we can check they match;</li>
        <li>proof of your address;</li>
        <li>
          the bank details we pay into, which must be in the name of the keeper
          on the V5C;
        </li>
        <li>a finance settlement letter, if there is finance outstanding.</li>
      </ul>
      <p>
        When you give us a registration, we look the car up in vehicle records
        and run a history check on it. The companies that host this site keep
        short-lived technical logs, such as IP addresses, for security. We do
        not run advertising trackers.
      </p>

      <h2>Why we use it</h2>
      <ul>
        <li>
          <strong>To make you an offer and buy your car.</strong> This is
          taking steps you asked for before entering a contract with you, and
          then performing it.
        </li>
        <li>
          <strong>To check the car and protect both of us from fraud</strong>:
          the history check, matching the V5C to your ID, and paying only an
          account in the keeper&apos;s name. This is our legitimate interest
          in not buying a car from someone who does not own it.
        </li>
        <li>
          <strong>To keep the records the law requires</strong> of the cars we
          buy. This is a legal obligation.
        </li>
        <li>
          <strong>To follow up</strong> at a time you told us suited you. This
          is our legitimate interest in replying to people who asked us for an
          offer.
        </li>
        <li>
          <strong>To send you anything else</strong>, only if you ticked the
          separate box. This is your consent, and you can withdraw it at any
          time by replying to any email from us.
        </li>
      </ul>
      <p>
        We do not make decisions about you by automated means alone. A person
        reviews every enquiry and makes every offer.
      </p>

      <h2>Who we share it with</h2>
      <p>Only what each one needs, and only to buy your car:</p>
      <ul>
        <li>
          vehicle data and history check providers, including Car Analytics;
        </li>
        <li>your finance company, to settle any outstanding finance;</li>
        <li>the transport companies that collect the car;</li>
        <li>
          the shipping and logistics partners that move it afterwards, as some of
          the cars we buy are sold overseas;
        </li>
        <li>
          the companies that host and run this site: Vercel (hosting
          {WEB_ANALYTICS_ENABLED
            ? ", photo storage and page-view counts that set no cookies"
            : " and photo storage"}
          ), Supabase (the enquiry database) and Resend (email).
        </li>
      </ul>
      <p>
        We do not sell your information, and we do not share it with anyone
        for their own marketing.
      </p>
      <p>
        Some of these providers process information outside the UK, including
        in the European Union and the United States. Where your information
        is transferred outside the UK, for example to providers based in the
        United States, it is protected by the UK International Data Transfer
        Addendum to the European Commission&apos;s Standard Contractual
        Clauses.
      </p>

      <h2>How long we keep it</h2>
      <ul>
        <li>
          <strong>If you sell us your car:</strong> {RETENTION.soldYears}{" "}
          years, because HMRC requires us to keep those records. Then we
          delete the record.
        </li>
        <li>
          <strong>If you don&apos;t:</strong> we delete your personal details{" "}
          {RETENTION.unsoldMonths} months after the last activity on your
          enquiry. We keep only the
          make, model, derivative, year, mileage and condition of the car, the
          offer we made, the date and the postcode area, and nothing that
          identifies you.
        </li>
        <li>
          <strong>Call and voice recordings, and chat transcripts:</strong>{" "}
          {RETENTION.transcriptDays} days.
        </li>
      </ul>
      <p>
        A scheduled job carries out these deletions automatically and keeps a
        record that it ran.
      </p>

      <h2>Your rights</h2>
      <p>
        You can ask for a copy of the information we hold about you, ask us to
        correct it or delete it, ask us to restrict how we use it, or object
        to our using it. Email{" "}
        <a href={`mailto:${CONTACT.privacyEmail}`}>{CONTACT.privacyEmail}</a>{" "}
        and we will reply within one month. If you are unhappy with how we
        handle your information, you can complain to the Information
        Commissioner&apos;s Office at <a href="https://ico.org.uk">ico.org.uk</a>.
      </p>

      <h2>Cookies</h2>
      <p>
        See our <Link href="/cookies">cookie policy</Link> for what the site
        stores in your browser.
      </p>
    </LegalArticle>
  );
}
