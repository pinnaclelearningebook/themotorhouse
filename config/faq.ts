/**
 * FAQ content — single source for the /faq page and its FAQPage JSON-LD.
 *
 * An entry with `answer: null` is awaiting a business decision: it renders
 * on the page with an AwaitingInfo chip (dev only) and is EXCLUDED from
 * the JSON-LD, because publishing placeholder text to Google as a
 * structured answer is worse than omitting the question until it can be
 * answered. Each pending entry has a matching line in PENDING-INFO.md.
 */
/**
 * The four headings the /faq page groups by. Presentation only — the
 * answers are unchanged and the JSON-LD still emits one flat list,
 * because FAQPage has no notion of a section and inventing one would
 * be a change to what we publish rather than to how it is arranged.
 */
import {
  DOCUMENTS,
  DROP_OFF,
  dropOffAvailable,
  KEEPER_AT_COLLECTION,
  OFFER_CHANGE_REASONS,
  OPENING_HOURS_LINE,
  PROMISES,
  SPECIAL_CASES,
} from "@/config/site";

/** The reasons an offer can change, as one clause, from config/site.ts. */
function offerChangeSentence(): string {
  const parts = OFFER_CHANGE_REASONS.map(
    (reason) => reason.charAt(0).toLowerCase() + reason.slice(1),
  );
  return `for one of these reasons: ${parts.slice(0, -1).join("; ")}; or ${parts[parts.length - 1]}`;
}

/** The documents list as one sentence, from config/site.ts DOCUMENTS. */
function documentsSentence(): string {
  const phrases = DOCUMENTS.map((doc) => doc.phrase);
  const sentence = `${phrases.slice(0, -1).join(", ")} and ${phrases[phrases.length - 1]}.`;
  return sentence.charAt(0).toUpperCase() + sentence.slice(1);
}

export type FaqGroup =
  | "The offer"
  | "Your car"
  | "Collection and payment"
  | "After the sale";

export const FAQ_GROUPS: FaqGroup[] = [
  "The offer",
  "Your car",
  "Collection and payment",
  "After the sale",
];

export interface FaqEntry {
  question: string;
  group: FaqGroup;
  answer: string | null;
  /** AwaitingInfo label when answer is null. */
  pendingLabel?: string;
}

export const FAQ: FaqEntry[] = [
  {
    question: "How quickly will I get my offer?",
    group: "The offer",
    answer:
      `Within ${PROMISES.offerWithinHours} hours during opening hours, from a person, not an algorithm. We are open ${OPENING_HOURS_LINE}; if you enquire outside those hours, you hear from us when we next open.`,
  },
  {
    question: "Is the offer really firm, or will it change when you arrive?",
    group: "The offer",
    answer:
      `It is final. We send one offer, not a provisional figure to be revisited later. It can only change at collection, and only ${offerChangeSentence()}.`,
  },
  {
    question: "How long does my offer stand?",
    group: "The offer",
    answer:
      `${PROMISES.offerValidDays} days from the date we send it. ${PROMISES.offerHolds}.`,
  },
  {
    question: "Is your offer a valuation?",
    group: "The offer",
    answer:
      "No. A valuation is an estimate of what a car might fetch. Ours is an offer to buy it: one final figure, from a person, that we pay if the car is as you described it.",
  },
  {
    question: "Do I have to accept the offer?",
    group: "The offer",
    answer:
      `No. There is no obligation, and nothing to pay if you say no. The offer stands for ${PROMISES.offerValidDays} days, so you have time to compare it.`,
  },
  {
    question: "How will you contact me with the offer?",
    group: "The offer",
    answer:
      "The way you choose at the end of the form: a phone call, WhatsApp, a text message or an email. We ask for a phone number whichever you pick, so we can always reach you with your offer.",
  },
  {
    question: "How is the offer calculated?",
    group: "The offer",
    answer:
      "A person who trades your kind of car prices it on model, age, mileage, specification, condition and service history — and on where the car will sell best. For young premium SUVs that often means export demand, which is why our offers on those cars can beat a general buyer's.",
  },
  {
    question: "My car has outstanding finance. Can you still buy it?",
    group: "Your car",
    answer:
      "Yes. Send us the settlement letter from your finance company; we pay the lender directly and pay the balance to you. If the finance is more than our offer, you pay the shortfall before collection, or the sale does not go ahead.",
  },
  {
    question: "Do you take a car in part-exchange?",
    group: "Collection and payment",
    answer:
      "No. We buy your car outright; we do not offer part-exchange.",
  },
  {
    question: "Where do you collect, and what does it cost?",
    group: "Collection and payment",
    answer:
      `Collection is free, anywhere in ${PROMISES.collectionArea}. For now, collection does not cover ${PROMISES.collectionExclusions}. ${PROMISES.collectionAim}.`,
  },
  {
    question: "When and how do I get paid?",
    group: "Collection and payment",
    answer:
      "By Faster Payments bank transfer, in full, and only into the bank account of the keeper named on the V5C — never cash. We take the car only once the money has landed in your account.",
  },
  {
    question: "My car has damage or warning lights. Will you still buy it?",
    group: "Your car",
    answer:
      "Usually, yes. Describe it honestly and show it in your photos, and it is priced into the offer before we make it. Damage, warning lights or faults that were not shown or declared are among the few reasons an offer can change at collection.",
  },
  {
    question: "What if I do not have full service history?",
    group: "Your car",
    answer:
      "We still buy cars with partial or missing history. It affects the number, and we will check the manufacturer's digital service records where they exist, but it does not rule your car out.",
  },
  {
    question: "Do you buy non-runners?",
    group: "Your car",
    answer:
      `Case by case. We price a non-runner to reflect its condition, so tell us as much as you can about what is wrong. ${SPECIAL_CASES.nonRunner}.`,
  },
  {
    question: "Do you buy Category N or Category S write-offs?",
    group: "Your car",
    answer:
      "Category N, yes. Category S, no. Category N means the car was written off for non-structural damage; Category S means the damage was structural.",
  },
  {
    question: "What documents do I need to sell my car?",
    group: "Collection and payment",
    answer:
      `${documentsSentence()} If something is missing, tell us before the offer rather than after.`,
  },
  {
    question: "Can the offer change after you have seen the car?",
    group: "The offer",
    answer:
      `Only at collection, and only ${offerChangeSentence()}. If none of those applies, the offer stands.`,
  },
  {
    question: "Do I need to be there when you collect the car?",
    group: "Collection and payment",
    answer:
      `Yes. ${KEEPER_AT_COLLECTION.join(". ")}. We check the V5C against the photo ID, pay you, and notify the DVLA with you on the spot.`,
  },
  {
    question: "What happens to my car after you buy it?",
    group: "After the sale",
    answer:
      "Young premium SUVs often go to our buyers in Cyprus, where traffic drives on the left and right-hand-drive cars like yours are the local standard. Everything else is sold on through the motor trade. Nothing sits on our books for long, which is part of why we can pay properly.",
  },
  {
    question: "What if I change my mind?",
    group: "After the sale",
    answer:
      "You can cancel at any point before we pay you, free. Once the payment has landed in your account, the sale is final. There are no fees at any stage.",
  },
  {
    question: "Are there any fees?",
    group: "The offer",
    answer:
      "No. No admin fee, no collection fee and no transfer fee. The amount that lands in your account is the amount we agreed, minus any finance we settle with your lender for you.",
  },
  {
    question: "What are your opening hours?",
    group: "The offer",
    answer: `${OPENING_HOURS_LINE}.`,
  },
  {
    question: "What cars do you buy?",
    group: "Your car",
    answer: `Any make, so tell us about yours whatever it is. Range Rovers and other Jaguar Land Rover models are especially welcome.`,
  },
  {
    question: "Do you buy vans and motorbikes?",
    group: "Your car",
    answer:
      `Yes, both, on the same terms as a car: one final offer, free collection anywhere in ${PROMISES.collectionArea} and no fees.`,
  },
  {
    question: "Can I sell my car without the V5C?",
    group: "Your car",
    answer:
      "No. We need the V5C logbook in your name, matching your photo ID. If yours is lost, apply to the DVLA for a replacement before collection.",
  },
  {
    question: "Do you buy imported or modified cars, or cars without an MOT?",
    group: "Your car",
    answer:
      "Case by case. Tell us what you have, including what has been changed and when the MOT ran out, and we will look at it.",
  },
  {
    question: "Can someone else sell the car for me?",
    group: "Collection and payment",
    answer:
      `Only by prior arrangement. ${KEEPER_AT_COLLECTION.join(". ")}.`,
  },
  {
    question: "What if the vehicle is registered to a company?",
    group: "Collection and payment",
    answer: `${SPECIAL_CASES.companyKeeper}.`,
  },
  {
    question: "What happens at collection?",
    group: "Collection and payment",
    answer:
      "A quick look over the car, a check of your documents and an HPI check. Then we pay you, and we take the car only once the money has landed.",
  },
  {
    question: "Do you tell the DVLA?",
    group: "After the sale",
    answer:
      "Yes. We notify the DVLA together on the spot at collection, and you get the DVLA's confirmation email.",
  },
  {
    question: "Can I drop my car off instead?",
    group: "Collection and payment",
    // Off until drop-off is switched on with a real address
    // (config/site.ts DROP_OFF). A null answer keeps it off the page and
    // out of the FAQPage schema, the same way any undecided question is.
    answer: dropOffAvailable()
      ? `Yes. Bring it to ${DROP_OFF.address} instead of having it collected, and we add £${DROP_OFF.bonusPounds} to the offer.`
      : null,
  },
];

/**
 * The entries the public site shows and puts in FAQPage schema.
 *
 * On 31 October 2026 the pre-launch audit found three questions on the
 * live /faq with no answer under them: "Do you buy non-runners?",
 * "Do you buy Category N or Category S write-offs?" and "Do you take a
 * car in part-exchange?". Each has `answer: null` because the policy
 * is still Alex's to decide, and the page rendered an `<AwaitingInfo>`
 * in the answer slot — which is a dashed chip in development and
 * nothing at all in production. So a seller saw a question followed by
 * the next question, and an answer engine quoting the page would get
 * the same.
 *
 * The three stay in `FAQ`, switched off. Giving one an `answer` string
 * is the only change needed to publish it; the schema and the visible
 * list read from this same array, so they cannot disagree.
 */
export const PUBLISHED_FAQ: (FaqEntry & { answer: string })[] = FAQ.filter(
  (entry): entry is FaqEntry & { answer: string } => entry.answer !== null,
);
