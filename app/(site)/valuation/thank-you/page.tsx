import type { Metadata } from "next";
import { Camera, Mail, PhoneCall, ShieldCheck } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { TextLink } from "@/components/ui/TextLink";
import {
  DOCUMENTS,
  KEEPER_AT_COLLECTION,
  OPENING_HOURS_LINE,
  PROMISES,
} from "@/config/site";
import { readThankYouState } from "@/lib/thank-you-state";
import type { ContactMethod } from "@/lib/validation";

export const metadata: Metadata = {
  title: "Offer request received",
  description: "Your offer request is in. A person will reply within 2 hours during opening hours.",
  robots: { index: false },
};

/**
 * What happens next, in the order it happens.
 *
 * **The first card names the channel the seller chose.** They were
 * asked at step 4, so answering "we will email you" when they picked
 * WhatsApp is a question we took the trouble to ask and then ignored.
 *
 * **It still says a person will call**, whatever they picked, because
 * that is the published promise: a person rings with a firm number.
 * Choosing email changes which channel opens the conversation, not how
 * the offer is made, and the card for that case says both.
 *
 * **The email card only appears when there is an email.** This page
 * used to tell everyone "we have emailed you a confirmation" and
 * "reply to that email with a few photos" while the seller
 * confirmation was being rejected by Resend on every submission. A
 * page that tells someone to watch an inbox nothing is coming to is
 * worse than one that says less: it is the first thing we do after
 * taking their details, and it is false. An unknown outcome is treated
 * as no email — claiming nothing is always safe.
 *
 * Every line is published elsewhere: the response time, the offer
 * standing, the photo request the confirmation email itself carries.
 * No new promise is made here.
 *
 * No CtaBand either. The seller has just submitted; a band inviting
 * them to start again is the sort of thing a funnel does.
 */
const FIRST_CARD: Record<ContactMethod, { title: string; body: string }> = {
  call: {
    title: `A call ${PROMISES.offerWindow}`,
    body: "From a person who knows your car, with one final offer. Not a bot, not an estimate.",
  },
  whatsapp: {
    title: `A WhatsApp message ${PROMISES.offerWindow}`,
    body: "From a person who knows your car. If it is easier to talk it through, they will call you on the same number.",
  },
  sms: {
    title: `A text ${PROMISES.offerWindow}`,
    body: "From a person who knows your car. If it is easier to talk it through, they will call you on the same number.",
  },
  email: {
    title: `An email ${PROMISES.offerWindow}`,
    body: "A person will also call you on the number you gave. The final offer comes on the phone, whichever way we open.",
  },
};

const UNKNOWN_FIRST_CARD = {
  title: `Contact ${PROMISES.offerWindow}`,
  body: "From a person who knows your car, with one final offer. Not a bot, not an estimate.",
};

const EMAIL_CARDS = [
  {
    icon: Mail,
    title: "A confirmation by email",
    body: "It repeats what you told us, so you can check we have it right before we get in touch.",
  },
  {
    icon: Camera,
    title: "Photos, if you have them",
    body: "Reply to that email with the outside from each corner and the interior. It helps us stand behind the number.",
  },
];

const NO_EMAIL_CARDS = [
  {
    icon: ShieldCheck,
    title: "One final offer, no fees",
    body: "It only changes at collection if the car is not as you described it. The amount that lands in your account is the amount we agreed, minus any finance we settle with your lender for you.",
  },
  {
    icon: Camera,
    title: "Photos help, when we speak",
    body: "The outside from each corner and the interior. Have them to hand and the offer is one we can stand behind.",
  },
];

export default async function ThankYouPage() {
  const { method, confirmation } = await readThankYouState();
  const first = method ? FIRST_CARD[method] : UNKNOWN_FIRST_CARD;
  const next = [
    { icon: PhoneCall, ...first },
    ...(confirmation === "sent" ? EMAIL_CARDS : NO_EMAIL_CARDS),
  ];

  return (
    <main>
      <section
        aria-labelledby="thanks-heading"
        className="on-ink bg-ink pt-32 pb-16 text-paper md:pt-40 md:pb-24"
      >
        <Container>
          <div className="max-w-2xl">
            <p className="text-caption font-semibold tracking-[0.16em] text-paper/70 uppercase">
              Received
            </p>
            <h1
              id="thanks-heading"
              className="rise-in-solid mt-4 font-display text-display-3 md:text-display-1"
            >
              That is everything we need.
            </h1>
            <p className="rise-in-solid mt-6 text-lg leading-relaxed text-paper/85">
              You will hear from a person {PROMISES.offerWindow} — one
              final offer from someone who knows your car, and no obligation
              to accept it. Opening hours are {OPENING_HOURS_LINE}.
            </p>
          </div>
        </Container>
      </section>

      <Section ground="paper" labelledBy="next-heading">
        <SectionHeader
          id="next-heading"
          eyebrow="What happens next"
          heading="Three things, in this order"
        />
        <ul className="mt-10 grid gap-4 md:grid-cols-3">
          {next.map((item) => {
            const Icon = item.icon;
            return (
              <Card as="li" key={item.title} tone="warm">
                <Icon
                  aria-hidden="true"
                  size={24}
                  strokeWidth={1.5}
                  className="text-oxblood"
                />
                <h2 className="mt-5 font-display text-xl">{item.title}</h2>
                <p className="mt-3 text-sm leading-relaxed text-ink/75">
                  {item.body}
                </p>
              </Card>
            );
          })}
        </ul>
      </Section>

      {/*
        * The checklist, here because this is the moment a seller is
        * most likely to go and find the logbook. From config/site.ts
        * DOCUMENTS — the same list as /how-it-works and the FAQ.
        */}
      <Section ground="paper-warm" labelledBy="docs-heading">
        <SectionHeader
          id="docs-heading"
          eyebrow="While you wait"
          heading="What to have ready for collection"
          intro="If something on this list is missing, tell us when we get in touch — before the offer, not on the day."
        />
        <ul className="mt-10 grid max-w-3xl gap-x-10 gap-y-4 sm:grid-cols-2">
          {DOCUMENTS.map((doc) => (
            <li key={doc.item} className="flex gap-3">
              <span
                aria-hidden="true"
                className="mt-1.5 size-3 shrink-0 rounded-sm border border-oxblood"
              />
              <span>
                <span className="font-medium">{doc.item}</span>
                {doc.detail && (
                  <span className="block text-sm text-ink/70">{doc.detail}</span>
                )}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-10 max-w-[68ch] leading-relaxed text-ink/80">
          {KEEPER_AT_COLLECTION.map((rule) => `${rule}.`).join(" ")}
        </p>
        <p className="mt-12">
          <TextLink href="/">Back to the home page</TextLink>
        </p>
      </Section>
    </main>
  );
}
