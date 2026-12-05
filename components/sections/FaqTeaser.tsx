import { Section } from "@/components/ui/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { QuestionList, type Question } from "@/components/sections/QuestionList";
import { TextLink } from "@/components/ui/TextLink";
import { KEEPER_AT_COLLECTION, PROMISES, SPECIAL_CASES } from "@/config/site";

/**
 * The four questions a seller arrives at the home page with, answered
 * in the first sentence and pointed at the page that answers them at
 * length.
 *
 * These are the home page's own questions, not the first four from
 * /faq, so the FAQPage schema this emits never repeats the one /faq
 * publishes. Content-depth pass, 4 December 2026. The promises are read
 * from config/site rather than retyped, for the reason the assurance
 * strip gives.
 */
const HOME_QUESTIONS: Question[] = [
  {
    question: "How do I sell my car to The Motor House?",
    answer: `Enter your registration, confirm it is your car, then tell us about its condition and add some photos. A person reviews it and sends you one final offer ${PROMISES.offerWindow}. If you accept, collection is free and we pay you by bank transfer before we take the car.`,
    link: { href: "/how-it-works", label: "Every step, in order" },
  },
  {
    question: "Which vehicles do you buy?",
    answer: `Cars, vans and motorbikes of any make, collected free anywhere in ${PROMISES.collectionArea}. We buy Category N write-offs but not Category S. Non-runners are case by case: ${SPECIAL_CASES.nonRunner.charAt(0).toLowerCase()}${SPECIAL_CASES.nonRunner.slice(1)}.`,
    link: { href: "/blog/what-is-a-category-n-write-off", label: "What Category N means" },
  },
  {
    question: "Can I sell a car that still has finance on it?",
    answer:
      "Yes. Send us the settlement letter from your finance company, and we pay the lender directly and the balance to you. If the finance is more than our offer, you pay the shortfall before collection, or the sale does not go ahead.",
    link: {
      href: "/blog/selling-a-car-with-outstanding-finance",
      label: "Selling a car with finance",
    },
  },
  {
    question: "What do I need to have ready?",
    answer: `The V5C logbook in your name, photo ID that matches it, proof of address and bank details for an account in the same name. Bring your service history, every key and the locking wheel nut too, and a settlement letter if there is finance. ${KEEPER_AT_COLLECTION[0]}.`,
    link: {
      href: "/blog/what-documents-you-need-to-sell-your-car",
      label: "The documents, explained",
    },
  },
];

export function FaqTeaser() {
  return (
    <Section ground="paper-warm" labelledBy="faq-teaser-heading">
      <SectionHeader
        eyebrow="Asked first"
        id="faq-teaser-heading"
        heading="Before you type a registration"
      />
      <QuestionList items={HOME_QUESTIONS} />
      <p className="mt-8 flex flex-wrap gap-x-8">
        <TextLink href="/faq">Every question</TextLink>
        <TextLink href="/valuation">Get my offer</TextLink>
      </p>
    </Section>
  );
}
