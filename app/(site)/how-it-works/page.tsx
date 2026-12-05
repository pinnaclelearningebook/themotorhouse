import type { Metadata } from "next";
import {
  BadgePoundSterling,
  CalendarCheck,
  Camera,
  FileCheck,
  KeyRound,
  Landmark,
  MailCheck,
  SearchCheck,
} from "lucide-react";
import { CtaBand } from "@/components/sections/CtaBand";
import { StepTimeline, type Step } from "@/components/sections/StepTimeline";
import { Card } from "@/components/ui/Card";
import { PageHero } from "@/components/ui/PageHero";
import { Photo } from "@/components/ui/Photo";
import { Section } from "@/components/ui/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { TextLink } from "@/components/ui/TextLink";
import { LastUpdated } from "@/components/seo/LastUpdated";
import { QuestionList, type Question } from "@/components/sections/QuestionList";
import { pageUpdated } from "@/config/page-dates";
import { PHOTOGRAPHY } from "@/config/photography";
import {
  DOCUMENTS,
  DROP_OFF,
  HOW_WE_BUY,
  KEEPER_AT_COLLECTION,
  OFFER_CHANGE_REASONS,
  OPENING_HOURS_LINE,
  PROMISES,
  dropOffAvailable,
} from "@/config/site";

export const metadata: Metadata = {
  title: "How it works",
  description:
    "How selling your car to us works: one final offer within 2 hours during opening hours, free collection, and payment before we take the car. No fees.",
  alternates: { canonical: "/how-it-works" },
};

/**
 * The eight steps, from config/site.ts HOW_WE_BUY — the same list the
 * FAQ and the terms draw on, so the three cannot describe different
 * processes. Supplied by Alex, 12 November 2026.
 */
const ICONS = [
  Camera,
  FileCheck,
  CalendarCheck,
  KeyRound,
  SearchCheck,
  Landmark,
  BadgePoundSterling,
  MailCheck,
];

const steps: Step[] = HOW_WE_BUY.map((step, index) => ({
  icon: ICONS[index],
  title: step.title,
  body: step.body,
}));

/**
 * The process questions people search for, answered from the same
 * config the steps come from. No timescale here that is not already a
 * published promise: the two-hour reply (during opening hours), the
 * seven-day offer and the 48-hour collection aim, stated as an aim.
 */
const QUESTIONS: Question[] = [
  {
    question: "How long does it take to sell my car to you?",
    answer: `You get one final offer ${PROMISES.offerWindow}, and it stands for ${PROMISES.offerValidDays} days. ${PROMISES.collectionAim}. On the day, we pay you before we take the car, so the sale is finished when you see the money in your account.`,
  },
  {
    question: "Can I sell my car if there is finance on it?",
    answer:
      "Yes. Send us the settlement letter from your lender. We pay the lender directly and pay the balance to you. If the finance is more than our offer, you pay the shortfall before collection, or the sale does not go ahead.",
    link: {
      href: "/blog/selling-a-car-with-outstanding-finance",
      label: "Selling a car with outstanding finance",
    },
  },
  {
    question: "How do I get paid, and when?",
    answer:
      "By Faster Payments bank transfer, at collection, into the bank account of the keeper named on the V5C. Never cash. We take the car only once the money has landed in your account, so you never hand over keys against a promise.",
    link: {
      href: "/blog/getting-paid-safely-when-you-sell-your-car",
      label: "Getting paid safely when you sell a car",
    },
  },
  {
    question: "Do I need to tell the DVLA I have sold it?",
    answer:
      "We do it with you, on the spot at collection, and you get the DVLA's confirmation email.",
    link: {
      href: "/blog/telling-the-dvla-you-have-sold-your-car",
      label: "How the change of keeper works",
    },
  },
  {
    question: "Where do you collect from?",
    answer: `Anywhere in ${PROMISES.collectionArea}, free. For now, collection does not cover ${PROMISES.collectionExclusions}.`,
  },
  {
    question: "What if I have lost the V5C?",
    answer:
      "We cannot buy a vehicle without the V5C in your name, so apply to the DVLA for a replacement first, and tell us about it when you enquire.",
    link: {
      href: "/blog/what-is-a-v5c-and-what-if-you-have-lost-it",
      label: "What a V5C is, and replacing a lost one",
    },
  },
];

export default function HowItWorksPage() {
  return (
    <main id="main-content" tabIndex={-1}>
      <PageHero
        eyebrow="How it works"
        heading="Eight steps, written down before you start."
        intro="From the registration to the money in your account, this is the whole of it, including the only reasons an offer can change."
        image={PHOTOGRAPHY.handover}
        crumbs={[{ name: "How it works", path: "/how-it-works" }]}
      >
        <LastUpdated
          path="/how-it-works"
          date={pageUpdated("/how-it-works")}
          name="How it works"
          description={metadata.description as string}
          className="mt-7"
        />
      </PageHero>

      <Section ground="paper" labelledBy="steps-heading">
        <SectionHeader
          id="steps-heading"
          eyebrow="The process"
          heading="How does selling your car to us work?"
          intro={`You send the registration, mileage, a description and photos; we reply ${PROMISES.offerWindow} with one final offer. Accept it and we collect free, pay you by bank transfer, and only then take the car.`}
        />
        <StepTimeline steps={steps} />
        <p className="mt-10 max-w-prose text-sm text-structure">
          Opening hours: {OPENING_HOURS_LINE}. Outside them, you hear from us
          when we next open.
        </p>
      </Section>

      {/*
       * The fees policy: its own band, largest type on the page, and the
       * only oxblood ground here. CLAUDE.md section 8 gave this band to
       * "no deductions"; on 12 November 2026 the owner set out the
       * specific reasons an offer can change, so the absolute claim
       * went and the band now carries the promise that is absolute.
       */}
      <Section ground="oxblood" labelledBy="policy-heading">
        <div className="max-w-4xl">
          <p className="text-caption font-semibold tracking-[0.16em] text-paper/70 uppercase">
            The part that matters
          </p>
          <h2
            id="policy-heading"
            className="mt-5 font-display text-display-3 md:text-display-1"
          >
            No fees of any kind.
          </h2>
          <p className="mt-7 max-w-prose text-lg leading-relaxed text-paper/90">
            No admin fee, no collection fee, no transfer fee. The offer we send
            is final, not a provisional figure to be talked down on the day,
            and the amount that lands in your account is
            the amount we agreed, minus any finance we settle with your lender for you.
          </p>
        </div>
      </Section>

      <Section ground="paper" labelledBy="change-heading">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <SectionHeader
              id="change-heading"
              eyebrow="Written down"
              heading="When can the offer change?"
              intro="Only at collection, and only for one of these reasons. If none of them applies, the offer stands."
            />
            <ul className="mt-8 space-y-3">
              {OFFER_CHANGE_REASONS.map((reason) => (
                <li
                  key={reason}
                  className="border-l-2 border-oxblood pl-4 leading-relaxed"
                >
                  {reason}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <SectionHeader
              id="cancel-heading"
              eyebrow="Your choice"
              heading="Can I change my mind?"
              intro="Yes, free, at any point before we pay you. Once the payment has landed in your account, the sale is final."
            />
            <p className="mt-8 max-w-prose leading-relaxed text-ink/80">
              The offer stands for {PROMISES.offerValidDays} days, provided the
              mileage and condition stay as you described them. You do not have
              to accept it, and there is nothing to pay if you don&apos;t.
            </p>
          </div>
        </div>
      </Section>

      {/*
        * Drop-off: built, switched off (owner's decision, 19 November
        * 2026). Renders nothing until DROP_OFF is enabled with a real
        * address.
        */}
      {dropOffAvailable() && (
        <Section ground="paper" labelledBy="dropoff-heading">
          <SectionHeader
            id="dropoff-heading"
            eyebrow="Another option"
            heading="Can I drop my car off instead?"
            intro={`Yes. Bring it to ${DROP_OFF.address} instead of having it collected, and we add £${DROP_OFF.bonusPounds} to the offer.`}
          />
        </Section>
      )}

      <Section ground="paper-warm" labelledBy="bring-heading">
        <div className="grid items-start gap-12 lg:grid-cols-[1fr_minmax(0,22rem)] lg:gap-16">
          <div>
            <SectionHeader
              id="bring-heading"
              eyebrow="Before collection"
              heading="What documents do I need?"
              intro="Have these ready on the day. If something is missing, tell us before the offer rather than after."
            />
            <ul className="mt-10 grid gap-4 sm:grid-cols-2">
              {DOCUMENTS.map((doc) => (
                <Card as="li" key={doc.item} tone="paper">
                  <h3 className="font-display text-xl">{doc.item}</h3>
                  {doc.detail && (
                    <p className="mt-3 text-sm leading-relaxed text-ink/75">
                      {doc.detail}
                    </p>
                  )}
                </Card>
              ))}
            </ul>
            <div className="mt-12 max-w-[68ch] border-t border-line pt-8">
              <h3 className="font-display text-2xl">Who needs to be there?</h3>
              <p className="mt-4 leading-relaxed text-ink/80">
                {KEEPER_AT_COLLECTION.map((rule) => `${rule}.`).join(" ")}
              </p>
              <p className="mt-6">
                <TextLink href="/blog/what-documents-you-need-to-sell-your-car">
                  Each document, and why it is needed
                </TextLink>
              </p>
            </div>
          </div>
          <Photo
            slot={PHOTOGRAPHY.paperwork}
            sizes="(min-width: 1024px) 22rem, 100vw"
            quality={72}
            className="h-full w-full rounded object-cover lg:aspect-[3/4]"
          />
        </div>
      </Section>

      <Section ground="paper" labelledBy="process-questions-heading">
        <SectionHeader
          id="process-questions-heading"
          eyebrow="The details"
          heading="What people ask about the process"
        />
        <QuestionList items={QUESTIONS} />
        <div className="mt-10 flex flex-wrap gap-x-8">
          <TextLink href="/valuation">Get my offer</TextLink>
          <TextLink href="/faq">Every other question</TextLink>
        </div>
      </Section>

      <CtaBand heading="One final offer, and no fees." />
    </main>
  );
}
