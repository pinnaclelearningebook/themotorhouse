import type { Metadata } from "next";
import { CtaBand } from "@/components/sections/CtaBand";
import { FaqJsonLd } from "@/components/seo/FaqJsonLd";
import { Accordion } from "@/components/ui/Accordion";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { PUBLISHED_FAQ, FAQ_GROUPS } from "@/config/faq";
import { PHOTOGRAPHY } from "@/config/photography";
import { LastUpdated } from "@/components/seo/LastUpdated";
import { TextLink } from "@/components/ui/TextLink";
import { pageUpdated } from "@/config/page-dates";

/**
 * Where the short answers on this page have a long one. Content-depth
 * pass, 4 December 2026: the FAQ was a dead end for anyone whose
 * question needed more than two sentences.
 */
const FURTHER = [
  { href: "/blog/selling-a-car-with-outstanding-finance", label: "Selling a car with outstanding finance" },
  { href: "/blog/what-documents-you-need-to-sell-your-car", label: "The documents you need to sell" },
  { href: "/blog/what-is-a-v5c-and-what-if-you-have-lost-it", label: "What a V5C is, and replacing a lost one" },
  { href: "/blog/what-is-a-category-n-write-off", label: "Category N and S write-offs" },
  { href: "/blog/selling-a-non-runner", label: "Selling a car that does not run" },
  { href: "/blog/getting-paid-safely-when-you-sell-your-car", label: "Getting paid safely" },
  { href: "/blog/private-sale-vs-part-exchange-vs-car-buying-service", label: "Private sale, part-exchange or a buying service" },
  { href: "/blog/what-affects-your-cars-value", label: "What affects your car's value" },
] as const;

export const metadata: Metadata = {
  title: "Frequently asked questions",
  description:
    "Straight answers on selling your car to us: outstanding finance, collection, payment, write-offs, documents, the V5C and when an offer can change.",
  alternates: { canonical: "/faq" },
};

export default function FaqPage() {
  return (
    <main id="main-content" tabIndex={-1}>
      <FaqJsonLd entries={PUBLISHED_FAQ} />

      <PageHero
        eyebrow="Questions"
        heading="Straight answers, including the awkward ones."
        intro="Finance, damage, write-offs, what happens if you change your mind. If yours is not here, ask when we call."
        image={PHOTOGRAPHY.faqInterior}
        crumbs={[{ name: "FAQ", path: "/faq" }]}
      >
        <LastUpdated
          path="/faq"
          date={pageUpdated("/faq")}
          name="Frequently asked questions"
          description={metadata.description as string}
          className="mt-7"
        />
      </PageHero>

      {FAQ_GROUPS.map((group, index) => {
        const entries = PUBLISHED_FAQ.filter((entry) => entry.group === group);
        if (entries.length === 0) return null;
        const id = `faq-${index}`;
        return (
          <Section
            key={group}
            ground={index % 2 === 0 ? "paper" : "paper-warm"}
            labelledBy={id}
          >
            <div className="grid gap-10 lg:grid-cols-[minmax(0,18rem)_1fr] lg:gap-16">
              <SectionHeader
                id={id}
                eyebrow={`0${index + 1}`}
                heading={group}
                className="lg:sticky lg:top-28 lg:self-start"
              />
              <Accordion
                items={entries.map((entry) => ({
                  question: entry.question,
                  answer: entry.answer,
                }))}
              />
            </div>
          </Section>
        );
      })}

      <Section
        ground={FAQ_GROUPS.length % 2 === 0 ? "paper" : "paper-warm"}
        labelledBy="faq-further-heading"
      >
        <SectionHeader
          id="faq-further-heading"
          eyebrow="Going further"
          heading="Where do I find the longer answers?"
          intro="Some questions need more than two sentences. These guides take the common ones in full, with the official sources linked."
        />
        <ul className="mt-8 grid gap-x-10 sm:grid-cols-2">
          {FURTHER.map((link) => (
            <li key={link.href} className="border-t border-line py-2">
              <TextLink href={link.href}>{link.label}</TextLink>
            </li>
          ))}
        </ul>
        <p className="mt-10">
          <TextLink href="/valuation">Get my offer</TextLink>
        </p>
      </Section>

      <CtaBand heading="Ready for your number?" />
    </main>
  );
}
