import type { Metadata } from "next";
import { Banknote, Handshake, MapPin, ShieldCheck } from "lucide-react";
import { CtaBand } from "@/components/sections/CtaBand";
import { Card } from "@/components/ui/Card";
import { IconList } from "@/components/ui/IconList";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { PHOTOGRAPHY } from "@/config/photography";
import { MODELS } from "@/config/models";
import { PROMISES, SITE } from "@/config/site";
import { TrustStrip } from "@/components/sections/TrustStrip";
import { TextLink } from "@/components/ui/TextLink";

export const metadata: Metadata = {
  title: "About us",
  description:
    "A car buying service that buys any make with its own money: one final offer, free collection across mainland Great Britain, and no fees.",
  alternates: { canonical: "/about" },
};

/**
 * The four things the service is. Every line restates a promise that
 * is already published on /how-it-works or in the FAQ — this page
 * explains the business, it does not add to what the business owes.
 *
 * Owner's brief, 12 November 2026: this page is the brand and how we
 * buy. No founder names, bios, photographs, team or premises.
 */
const principles = [
  {
    icon: Banknote,
    title: "We buy with our own money",
    detail:
      "Not a marketplace, not a middleman passing your details to dealers. The offer comes from the person who pays it.",
  },
  {
    icon: ShieldCheck,
    title: "One final offer",
    detail:
      "Not a provisional figure to be talked down on the day. It changes at collection only if the car is not as you described it, and the reasons are written down.",
  },
  {
    icon: MapPin,
    title: "We come to you",
    detail:
      `Free collection anywhere in ${PROMISES.collectionArea}, booked within ${PROMISES.collectionWithinHours} hours of you accepting. No depot to drive to, and no fees of any kind.`,
  },
  {
    icon: Handshake,
    title: "Paid before we take the car",
    detail:
      "By Faster Payments, to an account in the name of the keeper on the V5C. Never cash, and the car only goes once the money has landed.",
  },
];

export default function AboutPage() {
  return (
    <main>

      <PageHero
        eyebrow="About us"
        heading={`${SITE.name} buys cars. That is the whole business.`}
        intro="Not as a marketplace, not as a middleman passing your details to dealers — we buy them ourselves, with our own money, for one final offer and no fees."
        image={PHOTOGRAPHY.aboutRoad}
        crumbs={[{ name: "About", path: "/about" }]}
      />

      <Section ground="paper" labelledBy="why-heading">
        <div className="grid gap-10 lg:grid-cols-[1fr_minmax(0,26rem)] lg:gap-16">
          <SectionHeader
            id="why-heading"
            eyebrow="Why it exists"
            heading="A pattern most owners of a good car will recognise"
            intro="An appealing number online, a long drive to a retail park, and a smaller number in person."
          />
          <p className="max-w-prose leading-relaxed text-ink/80 lg:pt-20">
            Selling privately avoids that but brings strangers, test drives and
            payment risk to your door instead. We think there should be a way
            to sell a car properly — one final offer from someone who knows the
            car, free collection, and payment before we take it. So that is
            the entire service.
          </p>
        </div>
        <IconList entries={principles} className="mt-14" />
      </Section>

      <Section ground="ink" labelledBy="specialism-heading">
        <div className="grid gap-10 lg:grid-cols-[1fr_minmax(0,24rem)] lg:gap-16">
          <SectionHeader
            id="specialism-heading"
            eyebrow="Where we are strongest"
            heading="We buy anything, and we actively look for some things"
            tone="dark"
            intro="On young premium SUVs we also sell to exporters we work with, into a market where right-hand drive is the local standard and a good one is worth more than a UK retail buyer will pay. That demand flows straight into what we can offer you."
          />
          <Card tone="ink" className="self-start">
            <p className="text-caption font-semibold tracking-[0.16em] text-paper/60 uppercase">
              Actively looking for
            </p>
            <ul className="mt-5 flex flex-col gap-2">
              {MODELS.map((model) => (
                // Model names are product names, not vehicle data, so
                // they take the body face. Mono is for the registration,
                // the mileage, the price (CLAUDE.md section 5).
                <li key={model.slug} className="text-paper/85">
                  {model.name}
                </li>
              ))}
            </ul>
            <p className="mt-6 text-sm leading-relaxed text-paper/65">
              Any other make is bought on the same terms: one final offer,
              free collection and no fees.
            </p>
          </Card>
        </div>
      </Section>

      <Section ground="paper-warm" labelledBy="how-heading">
        <SectionHeader
          id="how-heading"
          eyebrow="How we buy"
          heading="What happens when you sell to us?"
          intro={`You tell us about the car and we reply ${PROMISES.offerWindow} with one final offer. If you accept, we book free collection, check the car and its documents, pay you by bank transfer, and only then take it.`}
        />
        <p className="mt-8">
          <TextLink href="/how-it-works">
            All eight steps, and when an offer can change
          </TextLink>
        </p>
      </Section>

      <TrustStrip />

      <CtaBand heading="See what we would pay for yours." />
    </main>
  );
}
