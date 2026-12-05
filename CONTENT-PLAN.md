# Content plan

## Step 4 — content depth (4 December 2026)

Branch `content-depth`, preview only. Batch B business facts are used throughout. Not claimed anywhere, because none of it is true yet: a plate lookup that returns full model details (Car Analytics is not connected), a phone or WhatsApp number, drop-off, reviews, statistics, or how long we have traded.

**Status at the start.** SEO Phase 2 (model page upgrades, `/sell-my-range-rover-sport`, `/sell-my-discovery`, the V5C guide and five more guides) had **not been started**. All of it is done in this branch.

**Rules every page now meets** (checked by `test/content-depth.test.ts` against the build): at least 400 words in `<main>` except `/cookies` and the guide category pages; every FAQPage answer appears on the page word for word; a visible "Last updated" date in UK format that matches `dateModified` in the schema; one `h1`; a link to `/valuation` inside `<main>`. Titles ≤60 and descriptions ≤155 were already tested in `test/seo.test.ts`.

### Every public page

Word counts are the text inside `<main>`, measured on a production build. "Thin sections" are sections of under 45 words before the pass; most were CTA bands and sibling links, which are short by design and were left alone.

| Page | Words before | Words after | Thin sections before | Main question | What was added |
|---|---|---|---|---|---|
| `/` | 963 | 991 | Hero (headline + one line); (no heading); Ready when you are. | How do I sell my car, and why you? | Last updated line + WebPage schema; four home-only questions with answers and FAQPage schema (how to sell, which vehicles, finance, what to have ready), each linked to its guide; description cut to 146 |
| `/valuation` | 171 | 688 | none | How do I get an offer for my car? | What the form asks, step by step; what happens after you send it (the eight steps); four questions with FAQPage schema (valuation vs offer, cost, when the offer can change, why the phone number); Last updated |
| `/export` | 544 | 564 | Find out what yours is worth. | Why can you pay more for some cars? | Last updated; link to /valuation for any other make |
| `/how-it-works` | 576 | 867 | Eight steps, written down before y; One final offer, and no fees. | How does selling my car to you work? | Six process questions with FAQPage schema (timescale as our aim, finance, payment, DVLA, collection area, lost V5C), each linked to its guide; documents guide link; Last updated |
| `/faq` | 1086 | 1357 | Straight answers, including the aw; Ready for your number? | What do people ask before selling to you? | Four new answers (valuation vs offer, obligation, how we contact you, someone else selling); vans and motorbikes and V5C answers expanded; links to eight guides; Last updated |
| `/about` | 377 | 728 | The Motor House buys cars. That is; (no heading); See what we would pay for yours. | Who are The Motor House? | Company card (registered name, number, office, email, hours); four questions with FAQPage schema; links to how-it-works and /valuation; Last updated |
| `/blog` | 537 | 969 | Advice for people selling a car; Or skip the reading and get your n | Where do I find advice on selling a car? | Ten new guides listed; Last updated; /valuation link |
| `/privacy` | 739 | 743 | Privacy policy | How do you use my data? | Last updated in UK format with WebPage schema; /valuation link |
| `/terms` | 574 | 578 | Terms of service | What are the terms of sale? | As privacy |
| `/cookies` | 241 | 245 | Cookie policy | Which cookies do you set? | As privacy. Short by design (exempt from the floor) |
| `/sell-my-range-rover` | 847 | 1449 | We also buy; One registration is all we need to | How do I sell my Range Rover? | Generations table, what affects value, what buyers check by engine/year, what we need from you, sources under each section, Last updated |
| `/sell-my-range-rover-sport` | new | 1252 | none | How do I sell my Range Rover Sport? | New page. Generations table, what affects value, what buyers check by engine/year, what we need from you, sources under each section, Last updated |
| `/sell-my-range-rover-evoque` | 747 | 1246 | We also buy; One registration is all we need to | How do I sell my Range Rover Evoque? | Generations table, what affects value, what buyers check by engine/year, what we need from you, sources under each section, Last updated |
| `/sell-my-range-rover-velar` | 710 | 1222 | Where the number gets stronger; We also buy; One registration is all we need to | How do I sell my Range Rover Velar? | Generations table, what affects value, what buyers check by engine/year, what we need from you, sources under each section, Last updated |
| `/sell-my-discovery` | new | 1055 | none | How do I sell my Land Rover Discovery? | New page. Generations table, what affects value, what buyers check by engine/year, what we need from you, sources under each section, Last updated |
| `/sell-my-discovery-sport` | 715 | 1186 | We also buy; One registration is all we need to | How do I sell my Discovery Sport? | Generations table, what affects value, what buyers check by engine/year, what we need from you, sources under each section, Last updated |
| `/sell-my-land-rover-defender` | 759 | 1257 | We also buy; One registration is all we need to | How do I sell my Land Rover Defender? | Generations table, what affects value, what buyers check by engine/year, what we need from you, sources under each section, Last updated |
| `/sell-my-lexus` | 734 | 1341 | We also buy; One registration is all we need to | How do I sell my Lexus? | Generations table, what affects value, what buyers check by engine/year, what we need from you, sources under each section, Last updated |
| `/sell-my-mercedes-gle` | 684 | 1212 | We also buy; One registration is all we need to | How do I sell my Mercedes GLE? | Generations table, what affects value, what buyers check by engine/year, what we need from you, sources under each section, Last updated |
| `/blog/getting-paid-safely-when-you-sell-your-car` | new | 708 | none | How to get paid safely when you sell your car | New guide |
| `/blog/selling-a-car-that-failed-its-mot` | new | 777 | none | Can you sell a car that has failed its MOT? | New guide |
| `/blog/selling-a-high-mileage-car` | new | 664 | none | Selling a high-mileage car | New guide |
| `/blog/selling-a-motorbike` | new | 622 | none | Sell my motorbike: how it works with us | New guide |
| `/blog/selling-a-non-runner` | new | 658 | none | Can you sell a car that does not run? | New guide |
| `/blog/selling-a-van` | new | 659 | none | Sell my van: how it works with us | New guide |
| `/blog/selling-an-imported-car` | new | 669 | none | Selling an imported car in the UK | New guide |
| `/blog/telling-the-dvla-you-have-sold-your-car` | new | 769 | none | How to tell the DVLA you have sold your car | New guide |
| `/blog/what-affects-your-cars-value` | new | 765 | none | What affects your car's value when you sell it? | New guide |
| `/blog/what-is-a-v5c-and-what-if-you-have-lost-it` | new | 808 | none | What is a V5C, and what if I've lost it? | New guide |
| `/blog/evoque-velar-or-discovery-sport-which-holds-value-best` | 1301 | 1315 | Selling one of these?; When you are ready, we will give y | Evoque vs Velar vs Discovery Sport: resale value | Published/updated dates in UK format; offer-change wording corrected where it said the offer never changes |
| `/blog/getting-your-car-ready-to-sell` | 1482 | 2006 | Getting your car ready to sell: wh; Selling one of these?; When you are ready, we will give y | Getting your car ready to sell: what adds value | Expanded (see below) |
| `/blog/how-car-buying-services-calculate-an-offer` | 1332 | 1353 | How car buying services calculate ; Selling one of these?; When you are ready, we will give y | How car buying services calculate an offer | Published/updated dates in UK format; offer-change wording corrected where it said the offer never changes |
| `/blog/how-much-is-my-range-rover-worth` | 1678 | 1691 | How much is my Range Rover worth i; Selling one of these?; When you are ready, we will give y | How much is my Range Rover worth in 2026? | Published/updated dates in UK format; offer-change wording corrected where it said the offer never changes |
| `/blog/private-sale-vs-part-exchange-vs-car-buying-service` | 1404 | 1730 | Private sale, part-exchange or a b; Selling one of these?; When you are ready, we will give y | Private sale vs part-exchange vs buying service | Expanded (see below) |
| `/blog/range-rover-sport-buyers-guide` | 1349 | 1368 | Range Rover Sport buyer's guide: w; Selling one of these?; When you are ready, we will give y | Range Rover Sport buyer's guide: what affects resale value | Published/updated dates in UK format; offer-change wording corrected where it said the offer never changes |
| `/blog/selling-a-car-with-outstanding-finance` | 1477 | 1697 | Selling one of these?; When you are ready, we will give y | Selling a car with outstanding finance in the UK | Expanded (see below) |
| `/blog/selling-a-defender` | 1493 | 1507 | Selling a Defender: why demand for; Selling one of these?; When you are ready, we will give y | Selling a Defender: why demand for this one is different | Published/updated dates in UK format; offer-change wording corrected where it said the offer never changes |
| `/blog/what-documents-you-need-to-sell-your-car` | 1466 | 1789 | Selling one of these?; When you are ready, we will give y | What documents you need to sell your car in the UK | Expanded (see below) |
| `/blog/what-is-a-category-n-write-off` | 1639 | 1905 | What is a Category N write-off, an; Selling one of these?; When you are ready, we will give y | What is a Category N write-off? Effect on value | Expanded (see below) |
| `/blog/why-range-rover-values-have-fallen` | 1653 | 1668 | Why Range Rover values fell, and w; Selling one of these?; When you are ready, we will give y | Why Range Rover values fell, and what has changed since | Published/updated dates in UK format; offer-change wording corrected where it said the offer never changes |
| `/blog/why-uk-cars-are-exported` | 1420 | 1435 | Selling one of these?; When you are ready, we will give y | Why UK cars get exported, and what you get paid | Published/updated dates in UK format; offer-change wording corrected where it said the offer never changes |
| `/blog/category/valuations` | 124 | 211 | Valuations; Ready for your number? | Category listing | Last updated; /valuation link. Exempt from the floor |
| `/blog/category/selling-guides` | 211 | 566 | Selling guides; Ready for your number? | Category listing | Last updated; /valuation link. Exempt from the floor |
| `/blog/category/model-guides` | 169 | 179 | Model guides; Ready for your number? | Category listing | Last updated; /valuation link. Exempt from the floor |
| `/blog/category/market-insight` | 131 | 141 | Market insight; Ready for your number? | Category listing | Last updated; /valuation link. Exempt from the floor |
| `/blog/category/ownership` | 82 | 93 | Ownership; Ownership guides; Ready for your number? | Category listing | Last updated; /valuation link. Exempt from the floor |

### New pages

- `/sell-my-range-rover-sport`, `/sell-my-discovery`
- `/blog/what-is-a-v5c-and-what-if-you-have-lost-it`
- `/blog/telling-the-dvla-you-have-sold-your-car`
- `/blog/selling-a-car-that-failed-its-mot`
- `/blog/getting-paid-safely-when-you-sell-your-car`
- `/blog/selling-an-imported-car`
- `/blog/selling-a-high-mileage-car`
- `/blog/what-affects-your-cars-value`
- `/blog/selling-a-non-runner`
- `/blog/selling-a-van`
- `/blog/selling-a-motorbike`

All in the sitemap. The two model pages are in the header mega-menu, the footer, the home "what we buy" grid and `/export`, because all four read `config/models.ts`. The guides are linked from the blog index, their categories, the FAQ, how-it-works, the home questions and each other.

### Guides expanded

Each now answers its question in the first two sentences.

- **Outstanding finance:** how settlement works with us, the shortfall rule, the seven-working-day settlement figure (SI 1983/1564).
- **Documents:** our real list from `config/site.ts`, the keeper rule, the Lexus warranty correction.
- **Private sale vs part-exchange vs a buying service:** we do not offer part-exchange, said plainly; what the law asks of a private seller (Sale of Goods Act 1979 ss.12–14); the five reasons an offer can change, replacing "do not change on collection".
- **Getting your car ready:** how to photograph it (the form's own shot list), how to describe it, what to declare and why.
- **Category N:** our policy (Category N yes, Category S no) and GOV.UK on what each category means for the logbook.
- **Corrected, not expanded:** "how buying services calculate an offer" and "how much is my Range Rover worth" both said our offers "do not change on collection". They now point to the five reasons.

### Step 4 — [NEEDS ALEX]

Reviewed by the owner on 5 December 2026. Answered items are struck through with the decision, so the reasoning survives.

1. ~~"Doesn't change" against the five reasons.~~ **Answered 5 December 2026:** one sentence everywhere, `PROMISES.offerHolds`: "Your offer stands unless the vehicle isn't as described or a history check flags a problem." The home headline is now "Sell your car for one firm offer, from a person." `test/promises.test.ts` fails the build if any of the old unconditional lines returns, in the source or the built pages.
2. ~~Range Rover Sport.~~ **Answered 5 December 2026:** a target model. Added to `target_models` in `supabase/seed.sql`, in staging, and in production, each with an `audit_log` row (`setting.updated:target_models`). Staging also picked up the Evoque and the Velar, which production has had since 4 December, so the two now match.
3. **Discovery (the full-size one).** Left as it is: a page with no export section, not on the "actively looking for" list. Still pending your decision.
4. ~~The part-exchange question on the form.~~ **Answered 5 December 2026:** removed from the form, the validation, the lead patch, Maya's writable fields and the lead page in `/admin`. The `part_exchange_interest` column and every value already in it are untouched.
5. **A keeper that is a company.** Until you decide the process, the FAQ, the documents guide, the van guide and Maya's knowledge say only: "If the vehicle is registered to a company, tell us when you submit and we'll explain what we need." (`SPECIAL_CASES.companyKeeper`). We still need: what do you actually ask for?
6. **Non-runners.** Same approach: the FAQ, the home questions, `/about`, the non-runner guide and Maya say "If it doesn't drive, tell us when you submit and we'll confirm how we can collect it." (`SPECIAL_CASES.nonRunner`). We still need: can collection take a car that doesn't drive, and how?
7. ~~Em dashes.~~ **Deferred to Step 7** (owner, 5 December 2026).
8. **Recall references** cite UK motoring publications and send readers to GOV.UK's recall checker. No recall count is stated beyond what a source supports. No action needed unless you want one.

All "Last updated" dates were set to the merge date, 5 December 2026, on the owner's instruction. That includes guides whose words did not change.

### Found on the way

- The ABI salvage-code PDF linked from the Category N guide returns a Cloudflare bot check to automated requests, so it cannot be verified from here (it was logged as a 404 on 31 October). The guide now also cites GOV.UK for the categories, so the claim stands without it.
- The Citizens Advice private-seller page has been withdrawn (404). The comparison guide cites the Sale of Goods Act on legislation.gov.uk instead.


## Batch B — business facts from Alex (12 November 2026)

Branch `business-facts`, preview only. Every fact below came from the owner's brief; anything the brief did not settle is in **[NEEDS ALEX]**, not on the page.

### Not on the site, by instruction

- **Drop-off and the £50 drop-off bonus.** Built on 19 November 2026 (how-it-works section, FAQ entry, terms clause) and switched off: `DROP_OFF.enabled` is false and there is no address, so nothing renders, including in the FAQPage schema.
- **Phone and WhatsApp numbers.** Config slots exist (`CONTACT.phone`, `CONTACT.whatsapp`); every link is hidden while they are placeholders.
- **ICO number.** Config slot exists; the trust strip, footer and privacy page show it only once it is set.
- **Founder names, bios, photos, team, premises.** Removed from `/about`.
- **Reviews.** There was no reviews section to hide — none has ever been built. Nothing renders.
- **Maya.** `agent_enabled` stays false and the launcher is hidden on every public page (`AGENT_LAUNCHER_PUBLIC = false`).

### [NEEDS ALEX]

Answered items are kept, struck through, with the date, so the reasoning survives.

**Company and contact**

1. ~~Confirm the company name stays.~~ **Approved 19 November 2026.**
2. **Phone / WhatsApp number**, once decided.
3. **ICO registration number**, once registered.
4. ~~Name a privacy contact?~~ **Answered 4 December 2026:** `privacy@selltothemotorhouse.co.uk` and the company. No person named.

**How we buy**

5. ~~"We book free collection within 48 hours."~~ **Answered 4 December 2026:** "We aim to collect within 48 hours of you accepting." Never promised.
6. ~~Who has to be at collection.~~ **Answered 4 December 2026:** the V5C keeper, with matching photo ID; paid only into the keeper's bank account; exceptions only by prior arrangement.
7. ~~Two unconfirmed lines.~~ **Answered 4 December 2026:** leave both out ("collection takes under half an hour", "seven days can be extended").
8. ~~"We pull the car up from the DVLA record".~~ **Answered 4 December 2026:** now "we look up your car from its registration" (home); the form says "vehicle".
9. ~~"We buy with our own money".~~ **Answered 4 December 2026:** removed from `/about`, its hero and its description.
10. ~~Bank holidays — which calendar?~~ **Answered 4 December 2026:** England and Wales.
11. **Finance and the amount paid.** "The amount that lands in your account is the amount we agreed" now adds "minus any finance we settle with your lender for you" on how-it-works, the thank-you page and the FAQ (4 December 2026).

**What we buy**

12. ~~Vans and motorbikes, form wording.~~ **Answered 4 December 2026:** the form's help text, hints, buttons and photo prompts say "vehicle" where it reads naturally; headings, titles and SEO copy keep "car". Photo prompts for "the seats and the wheel" and "the back seats" are unchanged and optional. Still not tested end to end with a van or bike registration — there are no DVLA keys yet.
13. ~~Guide figures on the page.~~ **Answered 4 December 2026:** public pages say "any make". The 15-year, 150,000-mile and £3,000 figures are internal: shown on `/admin/settings`, gone from the home page, the FAQ (and its schema) and Maya's knowledge, and her guard no longer allows a pound figure.

**Retention — all answered 4 December 2026, in `config/retention.ts` and migration `20261204090000`**

14. ~~What counts as a sold car.~~ A lead whose status is purchased or completed: `collected`, `listed`, `shipped` or `sold`.
15. ~~When the 12-month clock starts.~~ From the last activity on the lead.
16. ~~"Postcode area".~~ The letters only, "SW" from "SW1A 1AA".
17. ~~Anonymise or delete after six years.~~ **Delete.** The lead, its offers, checks, costs, conversations and audit rows, and its vehicle unless another lead uses it. Photos go first; the record on the next daily run.
18. ~~Text-chat transcripts.~~ 90 days, the same as voice.
19. **When to switch it on.** Production runs it daily as a **dry run** — it logs what it would delete and deletes nothing — until Alex says "switch on" at launch.

**Legal (for the solicitor)**

20. **No solicitor has reviewed the new privacy policy, terms or cookie policy.** Noted in PENDING-INFO.md.
21. ~~International transfers.~~ **Answered 4 December 2026:** the privacy policy says transfers outside the UK, for example to US-based providers, are protected by the UK International Data Transfer Addendum to the Standard Contractual Clauses. Still worth the solicitor's eye.
22. **If Maya is switched on,** the privacy and cookie policies must first add Anthropic, ElevenLabs and the assistant's storage. In PENDING-INFO.md.

**Admin and alerts**

23. ~~`target_models` in production.~~ **Answered 4 December 2026:** Evoque and Velar added, with an `audit_log` row.
24. **SMS alerts.** Recommended provider: The SMS Works (3.1p + VAT per UK text, Nov 2026). To switch on: an account, the JSON Web Token as `SMS_API_KEY`, `SMS_PROVIDER=thesmsworks`, and the team's numbers in `OPERATOR_SMS_NUMBERS`.
25. **Team emails** for `OPERATOR_EMAILS`. The alert already goes to every address in it.

### Found on the way, for the small-fixes session

- `/api/cron/enrich` accepts any request carrying an `x-vercel-cron` header, which anyone can add. The new retention route accepts only `CRON_SECRET`. Not tested against production, since that would trigger a production job.
- The ABI salvage-code PDF linked from the Category N guide still 404s (audit, 31 October).
