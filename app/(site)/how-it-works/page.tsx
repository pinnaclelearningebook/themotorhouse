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

export default function HowItWorksPage() {
  return (
    <main>
      <PageHero
        eyebrow="How it works"
        heading="Eight steps, written down before you start."
        intro="From the registration to the money in your account, this is the whole of it — including the only reasons an offer can change."
        image={PHOTOGRAPHY.handover}
        crumbs={[{ name: "How it works", path: "/how-it-works" }]}
      />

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
              <h3 className="font-display text-2xl">Who needs to be there</h3>
              <p className="mt-4 leading-relaxed text-ink/80">
                {KEEPER_AT_COLLECTION.map((rule) => `${rule}.`).join(" ")}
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

      <CtaBand heading="One final offer, and no fees." />
    </main>
  );
}
