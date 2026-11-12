import { ClipboardList, PhoneCall, Truck, Banknote } from "lucide-react";
import { Section } from "@/components/ui/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { StepTimeline } from "@/components/sections/StepTimeline";
import { TextLink } from "@/components/ui/TextLink";
import { PROMISES } from "@/config/site";

const STEPS = [
  {
    icon: ClipboardList,
    title: "Tell us about the car",
    body: "Registration, mileage, an honest description and some photos.",
  },
  {
    icon: PhoneCall,
    title: `One final offer ${PROMISES.offerWindow}`,
    body: `Not a provisional figure. It stands for ${PROMISES.offerValidDays} days if the mileage and condition stay as described.`,
  },
  {
    icon: Truck,
    title: "We collect, free",
    body: `Booked within ${PROMISES.collectionWithinHours} hours of you accepting, anywhere in ${PROMISES.collectionArea}.`,
  },
  {
    icon: Banknote,
    title: "Paid before we take the car",
    body: "By Faster Payments, to an account in the V5C keeper's name. The car only goes once the money has landed.",
  },
];

export function HowItWorks() {
  return (
    <Section ground="paper" labelledBy="how-heading">
      <SectionHeader
        eyebrow="Start to finish"
        id="how-heading"
        heading="How it works"
        intro="Four steps, and a person at the other end of every one."
      />
      <StepTimeline steps={STEPS} ground="paper" />
      {/*
        * The section is called How it works and did not link to the
        * page called How it works — which is how /how-it-works ended
        * up with no inbound link from any page's body, reachable only
        * through the footer.
        */}
      <p className="mt-10">
        <TextLink href="/how-it-works">
          The whole process, and when an offer can change
        </TextLink>
      </p>
    </Section>
  );
}
