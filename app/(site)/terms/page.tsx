import type { Metadata } from "next";
import { LegalArticle } from "@/components/ui/LegalArticle";
import {
  COMPANY,
  CONTACT,
  DOCUMENTS,
  DROP_OFF,
  KEEPER_AT_COLLECTION,
  OFFER_CHANGE_REASONS,
  PROMISES,
  REGISTERED_OFFICE_LINE,
  SITE,
  dropOffAvailable,
  showCompanyIdentity,
} from "@/config/site";

export const metadata: Metadata = {
  title: "Terms of service",
  description:
    "The terms on which we make offers, collect cars and pay sellers: one final offer, valid seven days, the reasons it can change, and no fees.",
  alternates: { canonical: "/terms" },
};

/**
 * Rewritten 12 November 2026 from the owner's description of how a
 * purchase runs (config/site.ts HOW_WE_BUY, OFFER_CHANGE_REASONS,
 * DOCUMENTS). The lists render from that config, so these terms and
 * the how-it-works page cannot describe different processes.
 *
 * NOT REVIEWED BY A SOLICITOR (PENDING-INFO.md).
 */
export default function TermsPage() {
  const identity = showCompanyIdentity();
  return (
    <LegalArticle
      title="Terms of service"
      description={metadata.description as string}
      path="/terms"
      labelledBy="terms-heading"
    >
      <h2>Who we are</h2>
      {identity ? (
        <p>
          These terms cover selling your car to {COMPANY.tradingName}, a
          trading name of {COMPANY.registeredName}, registered in{" "}
          {COMPANY.jurisdiction}, company no.{" "}
          <span className="font-mono">{COMPANY.companyNumber}</span>,
          registered office {REGISTERED_OFFICE_LINE}.
        </p>
      ) : (
        <p>These terms cover selling your car to {SITE.name}.</p>
      )}
      <p>
        You can reach us at <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>.
      </p>

      <h2>The offer</h2>
      <p>
        We review what you send us — the registration, mileage, a description
        of the condition and your photos — and reply with one final offer. It
        is not a provisional figure.
      </p>
      <p>
        The offer stands for {PROMISES.offerValidDays} days from the date we
        send it, as long as the mileage and condition stay as you described
        them.
      </p>

      <h2>When the offer can change</h2>
      <p>Only at collection, and only for one of these reasons:</p>
      <ul>
        {OFFER_CHANGE_REASONS.map((reason) => (
          <li key={reason}>{reason}.</li>
        ))}
      </ul>
      <p>
        If one of them applies, we may make a revised offer or decline to buy.
        You are free to refuse a revised offer, and it costs you nothing to do
        so.
      </p>

      <h2>Fees</h2>
      <p>
        There are none. No admin fee, no collection fee and no transfer fee.
      </p>

      <h2>Collection</h2>
      <p>
        Collection is free. {PROMISES.collectionAim}; that is an aim, not a
        guarantee. We collect anywhere in {PROMISES.collectionArea}; for now
        that does not include {PROMISES.collectionExclusions}.
      </p>
      <p>{KEEPER_AT_COLLECTION.map((rule) => `${rule}.`).join(" ")}</p>
      {dropOffAvailable() && (
        <p>
          You can drop the car off at {DROP_OFF.address} instead, and we add £
          {DROP_OFF.bonusPounds} to the offer.
        </p>
      )}
      <p>
        At collection we look the car over, check the documents and run an HPI
        check. Please have these ready:
      </p>
      <ul>
        {DOCUMENTS.map((doc) => (
          <li key={doc.item}>
            {doc.item}
            {doc.detail ? ` — ${doc.detail.charAt(0).toLowerCase()}${doc.detail.slice(1)}` : ""}
          </li>
        ))}
      </ul>

      <h2>Payment</h2>
      <ul>
        <li>
          We pay by Faster Payments bank transfer, in full, and only into the
          bank account of the keeper named on the V5C, unless we have arranged
          otherwise with you before collection. We never pay in cash.
        </li>
        <li>We take the car only once the money has landed in your account.</li>
        <li>
          If there is finance outstanding, we pay the lender directly using
          your settlement letter and pay the balance to you. If the finance is
          more than our offer, you pay the shortfall before collection, or the
          sale does not go ahead.
        </li>
        <li>Ownership of the car passes to us when payment is made.</li>
        <li>
          We notify the DVLA together with you on the spot, and you receive the
          DVLA&apos;s confirmation email.
        </li>
      </ul>

      <h2>What we ask of you</h2>
      <ul>
        <li>
          That what you tell us about the car is accurate and honest, to the
          best of your knowledge.
        </li>
        <li>
          That you own the car, or are authorised to sell it, and that you tell
          us about any outstanding finance.
        </li>
      </ul>

      <h2>Changing your mind</h2>
      <p>
        You can cancel at any point before we pay you, free of charge. Once the
        payment has landed in your account, the sale is final.
      </p>

      <h2>Liability and law</h2>
      <p>
        Nothing in these terms limits any right you have under law that cannot
        be limited. These terms are governed by the law of England and Wales,
        and any dispute is subject to the jurisdiction of the courts of England
        and Wales.
      </p>
    </LegalArticle>
  );
}
