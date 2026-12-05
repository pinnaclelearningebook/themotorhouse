import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { DevConfigBanner } from "@/components/ui/DevConfigBanner";
import { ValuationFormV2 } from "@/components/forms/ValuationFormV2";
import { ValuationReassurance } from "@/components/forms/ValuationReassurance";
import { LastUpdated } from "@/components/seo/LastUpdated";
import { QuestionList, type Question } from "@/components/sections/QuestionList";
import { Section } from "@/components/ui/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { TextLink } from "@/components/ui/TextLink";
import { pageUpdated } from "@/config/page-dates";
import {
  AGENT_LAUNCHER_PUBLIC,
  HOW_WE_BUY,
  OFFER_CHANGE_REASONS,
  PROMISES,
} from "@/config/site";
import { agentAccess } from "@/lib/agent/access";

const DESCRIPTION =
  "Tell us about your car. One final offer within 2 hours during opening hours, free collection and no fees.";

export const metadata: Metadata = {
  title: "Get my offer",
  description: DESCRIPTION,
  alternates: { canonical: "/valuation" },
};

/**
 * What the form asks, step by step, in the words the form uses. A
 * seller deciding whether to start is owed the length of the thing
 * before they begin it. Content-depth pass, 4 December 2026.
 */
const FORM_STEPS = [
  {
    title: "Your car",
    body: "The registration. We look it up and show you the make, year, colour and fuel from the DVLA record, and the model and last recorded mileage from its MOT history when it has one, so you can confirm it is yours.",
  },
  {
    title: "Its condition",
    body: "The mileage, service history, keepers, the condition of the bodywork, interior, mechanics and tyres, any warning lights, known faults and modifications, and up to 12 photos.",
  },
  {
    title: "The sale",
    body: "What is prompting it, when you would like to sell, whether there is finance outstanding, and whether you have had other offers. A fair price in your mind is optional.",
  },
  {
    title: "How to reach you",
    body: "How you would like us to get in touch, your phone number, your name and postcode, and an email if you would like the offer that way.",
  },
] as const;

const QUESTIONS: Question[] = [
  {
    question: "What is the difference between an online valuation and your offer?",
    answer:
      "An online valuation is an estimate of what a car might fetch, worked out without anyone looking at it. Ours is an offer to buy your car, from a person who has read what you sent and seen your photos, and it is the figure we pay if the car is as you described it.",
    link: { href: "/blog/what-affects-your-cars-value", label: "What affects a car's value" },
  },
  {
    question: "Does it cost anything to get an offer?",
    answer: `No. ${PROMISES.fees}: no admin fee, no collection fee and no transfer fee, and no obligation to accept the offer.`,
  },
  {
    question: "When can the offer change?",
    answer: `Only at collection, and only for one of five reasons: ${OFFER_CHANGE_REASONS.map((reason) => reason.charAt(0).toLowerCase() + reason.slice(1)).join("; ")}.`,
    link: { href: "/how-it-works", label: "How a purchase runs" },
  },
  {
    question: "Why do you need my phone number?",
    answer:
      "So we can reach you with your firm offer, whichever way you ask us to get in touch. We ask for it on the last step, not the first, and we do not pass your details to other buyers.",
  },
];

export default async function ValuationPage({
  searchParams,
}: {
  searchParams: Promise<{ reg?: string }>;
}) {
  const { reg } = await searchParams;
  // Resolved server-side so a seller is never offered an assistant that
  // would immediately fail, and so the page and the endpoints agree on
  // one answer. agent_enabled seeds false, which leaves "off" for a
  // seller and "preview" for a signed-in admin.
  const { mode } = await agentAccess();

  return (
    <main id="main-content" tabIndex={-1}>
      <div className="bg-paper pt-28 pb-16 md:pt-36 md:pb-24">
        <Container>
          <div className="mb-8 empty:hidden">
            <DevConfigBanner />
          </div>
          <div className="max-w-2xl">
            <Breadcrumbs
              tone="light"
              className="mb-6"
              trail={[{ name: "Get my offer", path: "/valuation" }]}
            />
            <p className="text-caption font-semibold tracking-[0.16em] text-oxblood uppercase">
              Your car
            </p>
            <h1
              id="valuation-heading"
              className="mt-4 font-display text-display-3 md:text-display-2"
            >
              Get my offer
            </h1>
            <p className="mt-5 max-w-prose text-lg leading-relaxed text-ink/80">
              A person replies with one final offer {PROMISES.offerWindow}.
              No fees of any kind, and no obligation to accept it.
            </p>
            <LastUpdated
              path="/valuation"
              date={pageUpdated("/valuation")}
              name="Get my offer"
              description={DESCRIPTION}
              tone="light"
              className="mt-6"
            />
          </div>

          {/*
           * The form first in the source order, so a phone and a screen
           * reader both reach the registration input before the panel
           * explaining why it is worth filling in.
           */}
          <div className="mt-12 grid items-start gap-10 lg:mt-16 lg:grid-cols-[minmax(0,36rem)_minmax(0,22rem)] lg:gap-16">
            {/*
              * The wrapper is load-bearing. ValuationFormV2 returns a
              * fragment — the progress indicator and the step beside it —
              * and a fragment's children become grid items in their own
              * right, which put the progress bar in one column and the
              * step in the other.
              */}
            <div>
              <ValuationFormV2
                initialReg={reg}
                agentEnabled={AGENT_LAUNCHER_PUBLIC && mode !== "off"}
                agentPreview={AGENT_LAUNCHER_PUBLIC && mode === "preview"}
              />
            </div>
            <div className="lg:sticky lg:top-28">
              <ValuationReassurance />
            </div>
          </div>
        </Container>
      </div>

      <Section ground="paper-warm" labelledBy="form-steps-heading">
        <SectionHeader
          id="form-steps-heading"
          eyebrow="Before you start"
          heading="What will the form ask?"
          intro="Four short steps. The registration comes first and on its own; everything else follows once we have shown you the car we found."
        />
        <ol className="mt-10 grid gap-x-12 md:grid-cols-2">
          {FORM_STEPS.map((step, index) => (
            <li key={step.title} className="flex gap-5 border-t border-line py-6">
              <span className="font-mono text-sm text-structure">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="font-display text-2xl">{step.title}</h3>
                <p className="mt-2 max-w-prose leading-relaxed text-ink/80">
                  {step.body}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Section ground="paper" labelledBy="after-heading">
        <SectionHeader
          id="after-heading"
          eyebrow="After you send it"
          heading="What happens next?"
          intro={`A person reads what you sent and replies with one final offer ${PROMISES.offerWindow}. From there:`}
        />
        <ol className="mt-10 max-w-3xl">
          {HOW_WE_BUY.slice(2).map((step) => (
            <li key={step.title} className="border-t border-line py-5">
              <p className="font-medium">{step.title}</p>
              <p className="mt-1.5 leading-relaxed text-ink/80">{step.body}</p>
            </li>
          ))}
        </ol>
        <p className="mt-8 flex flex-wrap gap-x-8">
          <TextLink href="/how-it-works">How it works, in full</TextLink>
          <TextLink href="/blog/what-documents-you-need-to-sell-your-car">
            The documents to have ready
          </TextLink>
        </p>
      </Section>

      <Section ground="paper-warm" labelledBy="valuation-questions-heading">
        <SectionHeader
          id="valuation-questions-heading"
          eyebrow="Questions"
          heading="Asked before the first step"
        />
        <QuestionList items={QUESTIONS} />
        <p className="mt-8 flex flex-wrap gap-x-8">
          <TextLink href="/faq">Every question</TextLink>
          <TextLink href="#valuation-heading">Back to the form</TextLink>
        </p>
      </Section>
    </main>
  );
}
