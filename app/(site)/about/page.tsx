import type { Metadata } from "next";
import { Handshake, MapPin, ShieldCheck } from "lucide-react";
import { CtaBand } from "@/components/sections/CtaBand";
import { Card } from "@/components/ui/Card";
import { IconList } from "@/components/ui/IconList";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { PHOTOGRAPHY } from "@/config/photography";
import { MODELS } from "@/config/models";
import {
  COMPANY,
  CONTACT,
  OPENING_HOURS_LINE,
  PROMISES,
  REGISTERED_OFFICE_LINE,
  SITE,
  SPECIAL_CASES,
  showCompanyIdentity,
} from "@/config/site";
import { LastUpdated } from "@/components/seo/LastUpdated";
import { QuestionList, type Question } from "@/components/sections/QuestionList";
import { pageUpdated } from "@/config/page-dates";
import { TrustStrip } from "@/components/sections/TrustStrip";
import { TextLink } from "@/components/ui/TextLink";

export const metadata: Metadata = {
  title: "About us",
  description:
    "Who we are: a UK car buying service that buys cars, vans and motorbikes of any make. One final offer, free collection in mainland Great Britain, no fees.",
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
    icon: ShieldCheck,
    title: "One final offer",
    detail:
      `Not a provisional figure to be talked down on the day. ${PROMISES.offerHolds}, and the reasons are written down.`,
  },
  {
    icon: MapPin,
    title: "We come to you",
    detail:
      `Free collection anywhere in ${PROMISES.collectionArea}. ${PROMISES.collectionAim}. No depot to drive to, and no fees of any kind.`,
  },
  {
    icon: Handshake,
    title: "Paid before we take the car",
    detail:
      "By Faster Payments, to an account in the name of the keeper on the V5C. Never cash, and the car only goes once the money has landed.",
  },
];

/**
 * What a sceptical seller asks before trusting a buyer they have never
 * heard of. Every answer is a published business fact from
 * config/site.ts or the FAQ; nothing here is new.
 */
const QUESTIONS: Question[] = [
  {
    question: "What do you buy?",
    answer:
      `Any make, including vans and motorbikes, on the same terms as a car. Category N write-offs, yes. Category S, no. Non-runners case by case. ${SPECIAL_CASES.nonRunner}. We do not take part-exchanges: we buy your vehicle outright.`,
    link: { href: "/faq", label: "Every question we get asked" },
  },
  {
    question: "Where do you collect from?",
    answer: `Anywhere in ${PROMISES.collectionArea}, free. For now that does not cover ${PROMISES.collectionExclusions}. ${PROMISES.collectionAim}.`,
  },
  {
    question: "How do you decide what to offer?",
    answer:
      "A person who trades your kind of car looks at the model, age, mileage, specification, condition and service history, and at where the car will sell best. The offer is final: it changes at collection only for one of five reasons we publish in advance.",
    link: {
      href: "/blog/what-affects-your-cars-value",
      label: "What affects your car's value",
    },
  },
  {
    question: "What happens to the cars you buy?",
    answer:
      "Most are sold on through the UK motor trade. Some, mainly young premium SUVs, are sold overseas, which is why our offers on those cars can be stronger. You never need to know or care which route a car takes; the offer and the terms are the same.",
    link: { href: "/export", label: "Why export demand changes what we pay" },
  },
];

export default function AboutPage() {
  const identity = showCompanyIdentity();
  return (
    <main id="main-content" tabIndex={-1}>

      <PageHero
        eyebrow="About us"
        heading={`${SITE.name} buys cars. That is the whole business.`}
        intro="Not as a marketplace, not as a middleman passing your details to dealers: we buy them ourselves, for one final offer and no fees."
        image={PHOTOGRAPHY.aboutRoad}
        crumbs={[{ name: "About", path: "/about" }]}
      >
        <LastUpdated
          path="/about"
          date={pageUpdated("/about")}
          name="About us"
          description={metadata.description as string}
          className="mt-7"
        />
      </PageHero>

      {/*
        * Who you are dealing with, answered first and in full. The
        * question a seller has on this page is "is this a real
        * business", and the answer is the register, not adjectives.
        */}
      <Section ground="paper" labelledBy="who-heading">
        <div className="grid gap-10 lg:grid-cols-[1fr_minmax(0,24rem)] lg:gap-16">
          <div>
            <SectionHeader
              id="who-heading"
              eyebrow="Who we are"
              heading="Who are The Motor House?"
            />
            <div className="mt-6 flex max-w-prose flex-col gap-4 leading-relaxed text-ink/80">
              <p>
                {SITE.name} is a UK car buying service. We buy cars, vans and
                motorbikes of any make, outright, for one final offer, and we
                collect them free from anywhere in {PROMISES.collectionArea}.
              </p>
              {identity && (
                <p>
                  {SITE.name} is a trading name of {COMPANY.registeredName},
                  a company registered in {COMPANY.jurisdiction}. You can check
                  the register yourself: the company number is below, and it
                  links to the Companies House record.
                </p>
              )}
              <p>
                A person, not an algorithm, reads every enquiry and makes every
                offer. We reply {PROMISES.offerWindow}, and we pay by bank
                transfer before we take the car.
              </p>
            </div>
          </div>
          <Card tone="paper" className="self-start">
            <dl className="flex flex-col gap-5 text-sm">
              {identity && (
                <>
                  <div>
                    <dt className="text-caption font-semibold tracking-[0.12em] text-structure uppercase">
                      Registered company
                    </dt>
                    <dd className="mt-1">{COMPANY.registeredName}</dd>
                  </div>
                  <div>
                    <dt className="text-caption font-semibold tracking-[0.12em] text-structure uppercase">
                      Company number
                    </dt>
                    <dd className="mt-1">
                      <a
                        href={COMPANY.companiesHouseUrl}
                        className="link-draw data-inline font-mono text-oxblood"
                      >
                        {COMPANY.companyNumber}
                      </a>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-caption font-semibold tracking-[0.12em] text-structure uppercase">
                      Registered office
                    </dt>
                    <dd className="mt-1">{REGISTERED_OFFICE_LINE}</dd>
                  </div>
                </>
              )}
              <div>
                <dt className="text-caption font-semibold tracking-[0.12em] text-structure uppercase">
                  Email
                </dt>
                <dd className="mt-1">
                  <a href={`mailto:${CONTACT.email}`} className="link-draw text-oxblood">
                    {CONTACT.email}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-caption font-semibold tracking-[0.12em] text-structure uppercase">
                  Opening hours
                </dt>
                <dd className="mt-1">{OPENING_HOURS_LINE}</dd>
              </div>
            </dl>
          </Card>
        </div>
      </Section>

      <Section ground="paper-warm" labelledBy="why-heading">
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
            to sell a car properly: one final offer from someone who knows the
            car, free collection, and payment before we take it. So that is
            the entire service.
          </p>
        </div>
        <IconList entries={principles} columns={3} className="mt-14" />
      </Section>

      <Section ground="ink" labelledBy="specialism-heading">
        <div className="grid gap-10 lg:grid-cols-[1fr_minmax(0,24rem)] lg:gap-16">
          <SectionHeader
            id="specialism-heading"
            eyebrow="Where we are strongest"
            heading="We look at any make, and we actively look for some"
            tone="dark"
            intro="On young premium SUVs we also sell to exporters we work with, into a market where right-hand drive is the local standard and a good one is worth more than a UK retail buyer will pay. That demand flows straight into what we can offer you."
          />
          <Card tone="ink" className="self-start">
            <p className="text-caption font-semibold tracking-[0.16em] text-paper/60 uppercase">
              Actively looking for
            </p>
            <ul className="mt-5 flex flex-col gap-2">
              {MODELS.filter((model) => model.sought).map((model) => (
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

      <Section ground="paper" labelledBy="questions-heading">
        <SectionHeader
          id="questions-heading"
          eyebrow="Before you trust us with your car"
          heading="The questions worth asking any buyer"
        />
        <QuestionList items={QUESTIONS} />
      </Section>

      <Section ground="paper-warm" labelledBy="how-heading">
        <SectionHeader
          id="how-heading"
          eyebrow="How we buy"
          heading="What happens when you sell to us?"
          intro={`You tell us about the car and we reply ${PROMISES.offerWindow} with one final offer. If you accept, we arrange free collection, check the car and its documents, pay you by bank transfer, and only then take it.`}
        />
        <div className="mt-8 flex flex-wrap gap-x-8">
          <TextLink href="/how-it-works">
            All eight steps, and when an offer can change
          </TextLink>
          <TextLink href="/valuation">Get my offer</TextLink>
        </div>
      </Section>

      <TrustStrip />

      <CtaBand heading="See what we would pay for yours." />
    </main>
  );
}
