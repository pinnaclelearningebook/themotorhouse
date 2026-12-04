/**
 * Model landing pages. One template, seven genuinely distinct sets of copy.
 *
 * Rules for anyone editing this file:
 * - Never template-spin. If a paragraph would read the same with the model
 *   name swapped, it is not good enough and Google treats it as a doorway page.
 * - Every model needs at least one detail only someone who actually trades
 *   that car would know (CLAUDE.md section 4, lever 8).
 * - Every external claim needs a source here AND a line in SOURCES.md.
 * - Data tokens (years, mileages, figures, money) are wrapped in [[...]] and
 *   render in mono. See renderCopy() in components/models/Prose.tsx.
 */

export interface ModelFaq {
  question: string;
  answer: string;
}

export interface ModelSource {
  label: string;
  url: string;
}

/** One generation, as a row in the "Which do you have?" table. */
export interface ModelGeneration {
  /** "L405" or "Second generation (L551)". */
  name: string;
  /** Data token: "[[2013]]–[[2021]]". */
  years: string;
  /** Engines in plain words. Displacements are product names: body face. */
  engines: string;
}

/** Something a buyer checks, tied to the engine or years it applies to. */
export interface ModelCheck {
  /** Which cars it applies to: "2.0 Ingenium diesel, [[2015]] on". */
  applies: string;
  issue: string;
}

export interface ModelEntry {
  slug: string;
  /** ISO date this entry's words last changed. Read by the page and the sitemap. */
  updatedAt: string;
  /**
   * Listed under "Actively looking for" on /about. False for a model we
   * buy on the same terms but have not been told to seek out.
   */
  sought: boolean;
  /** Display name, e.g. "Range Rover Evoque". */
  name: string;
  h1: string;
  metaTitle: string;
  metaDescription: string;
  /** Why we want this car and what moves its value. */
  opener: string[];
  specialist: {
    heading: string;
    body: string[];
    sources: ModelSource[];
  };
  /**
   * Model-specific framing of the export story. Never names the
   * destination — that belongs on /export only. Frame it as export
   * demand, and never as a condition of selling to us. Empty for a
   * model where we have no basis to say it, and the section is left out.
   */
  exportNote: string[];
  /** "Which [model] do you have?" Every row sourced. */
  generations: {
    intro: string;
    rows: ModelGeneration[];
    sources: ModelSource[];
  };
  /** "What affects the value of a [model]?" */
  value: {
    body: string[];
    sources: ModelSource[];
  };
  /** "What do buyers check on a [model]?" Only well-documented issues. */
  checks: {
    intro: string;
    items: ModelCheck[];
    sources: ModelSource[];
  };
  lookFor: string[];
  faqs: ModelFaq[];
  /** Three sibling slugs. */
  siblings: string[];
}

export const MODELS: ModelEntry[] = [
  {
    slug: "sell-my-range-rover",
    updatedAt: "2026-12-04",
    sought: true,
    name: "Range Rover",
    h1: "Sell your Range Rover",
    metaTitle: "Sell my Range Rover",
    metaDescription:
      "We buy every generation of Range Rover across Great Britain. One final offer within 2 hours during opening hours, free collection, no fees.",
    opener: [
      "The full-size Range Rover is the car the exporters we work with ask for by name, and it is the one where the gap between a general buyer's offer and ours tends to be widest. The Range Rover Sport has its own page, because its engines and known issues are different enough to need one.",
      "What actually moves the number: which generation you have, the engine, and the specification. An Autobiography with the right options is a different car commercially from a base HSE of the same age and mileage. Beyond that, and unusually for any car, a Range Rover's value in the UK has been shaped by something that has nothing to do with the car itself.",
    ],
    specialist: {
      heading: "The theft and insurance question, and why it works in your favour",
      body: [
        "Between roughly [[2018]] and [[2022]], Range Rover values in the UK were hit by a problem that was never about the cars being bad. Keyless relay theft made them a target, and insurers responded by pricing the risk brutally — some owners were quoted as much as [[£20,000]], and others could not get cover at any price. DVLA figures put more than [[5,500]] Range Rovers stolen across the UK in [[2023]].",
        "Jaguar Land Rover put around [[£15m]] into retrofitting security to older cars, updating more than [[65,000]] vehicles, and says thefts of [[2018]]–[[2022]] Range Rover and Range Rover Sport models fell by over [[40%]] as a result. It also launched its own insurance product for owners who had been priced out.",
        "Here is why that matters to you. The theft and insurance problem is a UK problem. It does not travel with the car. An export buyer is not pricing in a London insurance quote, which means the discount the UK market applies to your car is a discount we do not have to apply. It is also why the first thing we ask about a car from those years is whether the security update has been done — a question a general buyer will not think to ask.",
      ],
      sources: [
        {
          label: "JLR on the security programme and theft reduction",
          url: "https://www.fleetnews.co.uk/news/range-rover-thefts-fall-after-security-enhanced-with-10m-investment",
        },
        {
          label: "Autocar on insurance costs and JLR's response",
          url: "https://www.autocar.co.uk/car-news/new-cars/range-rover-thefts",
        },
      ],
    },
    exportNote: [
      "We buy every Range Rover, whatever its age. On the younger ones there is export demand as well as UK demand, and that is usually where our strongest numbers come from. On an older car the number is priced against the UK trade — still a firm offer, still collected free, just arrived at a different way.",
    ],
    generations: {
      "intro": "Three generations are still common on UK roads, and the generation sets the starting point for everything else. If you are not sure which you have, the registration tells us.",
      "rows": [
        {
          "name": "Third generation (L322)",
          "years": "[[2002]]–[[2012]]",
          "engines": "3.0 six-cylinder diesel and 4.4 petrol V8 at launch; the 3.6 TDV8 diesel from [[2006]]; later the 4.4 TDV8 diesel and 5.0 supercharged V8 petrol"
        },
        {
          "name": "Fourth generation (L405)",
          "years": "[[2013]]–[[2021]]",
          "engines": "3.0 TDV6, 4.4 SDV8 diesel and 5.0 supercharged V8 at launch; later a diesel hybrid, the SDV6, the P400e plug-in hybrid and the D300 and D350 diesels. Long-wheelbase versions from [[2014]]"
        },
        {
          "name": "Fifth generation (L460)",
          "years": "[[2022]] on",
          "engines": "D300 and D350 3.0 six-cylinder mild-hybrid diesels, the P400 petrol, the P530 V8 and the P440e and P510e plug-in hybrids, later replaced by updated versions"
        }
      ],
      "sources": [
        {
          "label": "PistonHeads, L322 buying guide",
          "url": "https://www.pistonheads.com/news/ph-buying-guides/ph/27046"
        },
        {
          "label": "Carbuyer, used Range Rover 2002–2013",
          "url": "https://www.carbuyer.co.uk/tips-and-advice/153127/used-range-rover-buying-guide-2002-2013-mk3"
        },
        {
          "label": "Auto Express, used Range Rover L405",
          "url": "https://www.autoexpress.co.uk/land-rover/range-rover/107204/used-range-rover-mk4-l405-2012-2021-review-and-buyers-guide"
        },
        {
          "label": "PistonHeads, L405 buying guide",
          "url": "https://www.pistonheads.com/news/ph-buying-guides/range-rover-l405-ph-used-buying-guide/43549"
        },
        {
          "label": "Auto Express, used Range Rover Mk5",
          "url": "https://www.autoexpress.co.uk/land-rover/range-rover/369075/used-range-rover-mk5-2021-date-buyers-guide"
        }
      ]
    },
    value: {
      "body": [
        "Generation and engine first. On the L405, PistonHeads names the 4.4 diesel V8 as the most desirable engine, and the panoramic roof and deployable side steps as options buyers look for.",
        "Specification after that. An Autobiography with the right options is a different car commercially from a base Vogue of the same age and mileage, and long-wheelbase cars sit in their own small market. Interior colour matters more than owners expect: PistonHeads notes that cars with unusual interior colours are harder to sell.",
        "Then condition and history. A full record, and evidence that the known issues below have been dealt with, does more for the number than low mileage alone."
      ],
      "sources": [
        {
          "label": "PistonHeads, L405 buying guide",
          "url": "https://www.pistonheads.com/news/ph-buying-guides/range-rover-l405-ph-used-buying-guide/43549"
        }
      ]
    },
    checks: {
      "intro": "These are the issues the established UK buying guides name, tied to the cars they affect. None of them stops us buying. Telling us about one up front means it is in the offer rather than a conversation at collection.",
      "items": [
        {
          "applies": "L322, [[2002]]–[[2012]]",
          "issue": "Front differential wear, which PistonHeads says is often the propshaft coupling rather than the differential itself."
        },
        {
          "applies": "L322",
          "issue": "Air suspension faults, most often the compressor in the boot."
        },
        {
          "applies": "L405, cars before [[2015]]",
          "issue": "Most of the L405's problems were on early cars, including panel fit on the rear doors, tailgate and bonnet."
        },
        {
          "applies": "L405, 4.4 SDV8 diesel",
          "issue": "Turbo breather oil leaks. PistonHeads otherwise rates it a good, reliable engine."
        },
        {
          "applies": "L405",
          "issue": "Air suspension compressors and bags, judder at low speed that can come from dirty transfer box oil, and electronic faults."
        },
        {
          "applies": "L460, [[2022]] on",
          "issue": "Air suspension faults, and throttle-body failures on the diesels."
        },
        {
          "applies": "Every generation",
          "issue": "Open recalls. You can check yours free on GOV.UK with the registration."
        }
      ],
      "sources": [
        {
          "label": "PistonHeads, L322 rolling chassis",
          "url": "https://www.pistonheads.com/news/ph-buying-guide-contents/l322-range-rover-buying-guide-rolling-chassis/27044"
        },
        {
          "label": "PistonHeads, L405 buying guide",
          "url": "https://www.pistonheads.com/news/ph-buying-guides/range-rover-l405-ph-used-buying-guide/43549"
        },
        {
          "label": "Auto Express, used Range Rover L405",
          "url": "https://www.autoexpress.co.uk/land-rover/range-rover/107204/used-range-rover-mk4-l405-2012-2021-review-and-buyers-guide"
        },
        {
          "label": "Auto Express, used Range Rover Mk5",
          "url": "https://www.autoexpress.co.uk/land-rover/range-rover/369075/used-range-rover-mk5-2021-date-buyers-guide"
        },
        {
          "label": "GOV.UK, check a vehicle recall",
          "url": "https://www.gov.uk/check-vehicle-recall"
        }
      ]
    },
    lookFor: [
      "Whether the security update has been applied, on cars from 2018 to 2022",
      "Air suspension behaviour — how it sits after standing overnight",
      "Specification, particularly the options that were expensive when new",
      "Service history, main dealer or specialist, and when the last one was done",
      "Anything on the dashboard you have learned to ignore",
    ],
    faqs: [
      {
        question: "Does the theft situation mean you will offer me less?",
        answer:
          "No, and for most cars it is the reason we can offer more. UK buyers discount these cars because of insurance costs and theft risk. Export buyers do not, because that problem does not travel with the car. We price against the market the car is actually going to.",
      },
      {
        question: "Do you buy the Range Rover Sport as well?",
        answer:
          "Yes. It has its own page, with the Sport's own generations and known issues, and the offer comes back the same way: one final figure from a person, within 2 hours during opening hours.",
      },
      {
        question: "My air suspension has a fault. Will you still buy it?",
        answer:
          "Yes. Air suspension work is routine on these cars and we factor it in before we make the offer, not after. Tell us what it is doing and the number we give you accounts for it.",
      },
      {
        question: "Is a high-mileage Range Rover worth anything?",
        answer:
          "Yes, and often more than owners expect. Mileage matters less on these than condition and history. A well-kept car with a full record and a sensible specification is straightforward for us to place.",
      },
    ],
    siblings: [
      "sell-my-range-rover-sport",
      "sell-my-range-rover-velar",
      "sell-my-land-rover-defender",
    ],
  },

  {
    slug: "sell-my-range-rover-sport",
    updatedAt: "2026-12-04",
    sought: true,
    name: "Range Rover Sport",
    h1: "Sell your Range Rover Sport",
    metaTitle: "Sell my Range Rover Sport",
    metaDescription: "We buy every generation of Range Rover Sport across Great Britain. One final offer within 2 hours during opening hours, free collection, no fees.",
    opener: [
      "The Range Rover Sport shares a name and some engines with the full-size car, but it has its own generations and its own list of things a careful buyer checks. That is why it has its own page.",
      "What moves the number is which generation you have, which engine, the specification, and whether the history shows the known issues were dealt with. On an older Sport, one of those questions is about a belt rather than a chain."
    ],
    specialist: {
      heading: "On a first-generation diesel, the question is the timing belt",
      body: [
        "The 2.7 TDV6 diesel in the first-generation Sport, the L320, has a timing belt. PistonHeads gives its replacement interval as seven years or [[105,000]] miles, belt and pulleys together, and warns that failing to replace it risks ruining the engine if it lets go.",
        "So the first thing we ask about on a 2.7 is whether the belt has been done, and when. An invoice for it is worth money, because it answers the biggest single question a buyer of that engine has. If it has not been done, tell us. It is a known job, and we would rather price it in than find out at collection.",
        "The second generation has its own version of the conversation. PistonHeads reports that some 3.0 TDV6 engines in the L494 suffered the same broken crankshaft issue that had affected the earlier 2.7, which is why a full service record matters on those too."
      ],
      sources: [
        {
          label: "PistonHeads, Sport L320 powertrain",
          url: "https://www.pistonheads.com/news/ph-buying-guide-contents/range-rover-sport-buying-guide-powertrain/31089"
        },
        {
          label: "PistonHeads, Sport L494 buying guide",
          url: "https://www.pistonheads.com/news/ph-buying-guides/range-rover-sport-l494--ph-used-buying-guide/45057"
        }
      ]
    },
    exportNote: [
      "We buy every Range Rover Sport, whatever its age. On the younger ones there is export demand as well as UK demand, and that is usually where our strongest numbers come from. On an older car the number is priced against the UK trade: still a firm offer, still collected free."
    ],
    generations: {
      intro: "Three generations. On the first, condition and history decide almost everything; on the other two, engine and specification do much of the work.",
      rows: [
        {
          name: "First generation (L320)",
          years: "[[2005]]–[[2013]]",
          engines: "2.7 TDV6 diesel, 4.2 supercharged V8 and 4.4 V8 petrols at launch; the 3.6 TDV8 diesel from [[2006]]; a major engine update in late [[2009]], including the 5.0 supercharged V8"
        },
        {
          name: "Second generation (L494)",
          years: "[[2013]]–[[2022]]",
          engines: "3.0 TDV6 and SDV6 diesels, an SDV6 diesel hybrid, the 4.4 SDV8 diesel and the 5.0 V8 petrol, including the SVR"
        },
        {
          name: "Third generation (L461)",
          years: "[[2022]] on",
          engines: "Revealed in May [[2022]], with the P440e and P510e plug-in hybrids among the launch engines"
        }
      ],
      sources: [
        {
          label: "PistonHeads, Sport L320 buying guide",
          url: "https://www.pistonheads.com/news/ph-buying-guides/range-rover-sport-l320--ph-used-buying-guide/31087"
        },
        {
          label: "PistonHeads, Sport L494 buying guide",
          url: "https://www.pistonheads.com/news/ph-buying-guides/range-rover-sport-l494--ph-used-buying-guide/45057"
        },
        {
          label: "RAC, Range Rover Sport L494 2013–2017",
          url: "https://www.rac.co.uk/drive/car-reviews/land-rover/range-rover/range-rover-sport-%5Bl494%5D-2013-2017/"
        },
        {
          label: "PistonHeads, Sport L461 launch",
          url: "https://www.pistonheads.com/news/ph-britishcars/all-new-range-rover-sport-revealed/45659"
        }
      ]
    },
    value: {
      body: [
        "Generation first, then engine. On the L320, PistonHeads calls the 3.6 TDV8 arguably the pick of the line-up; on the L494, the range runs from the TDV6 to the SDV8 and the SVR, and they are priced as quite different cars.",
        "Then trim. On the L494, HSE Dynamic added All Terrain mode, gloss black trim and 21-inch wheels, and Autobiography Dynamic sat above it. The Dynamic look was popular enough that the L461 gives it its own distinct styling.",
        "Then history and the known issues below. A Sport with a full record and evidence that the belt, the suspension and any recalls have been dealt with is a straightforward car to price."
      ],
      sources: [
        {
          label: "PistonHeads, Sport L320 buying guide",
          url: "https://www.pistonheads.com/news/ph-buying-guides/range-rover-sport-l320--ph-used-buying-guide/31087"
        },
        {
          label: "PistonHeads, Sport L494 buying guide",
          url: "https://www.pistonheads.com/news/ph-buying-guides/range-rover-sport-l494--ph-used-buying-guide/45057"
        },
        {
          label: "PistonHeads, Sport L461 launch",
          url: "https://www.pistonheads.com/news/ph-britishcars/all-new-range-rover-sport-revealed/45659"
        }
      ]
    },
    checks: {
      intro: "From the established UK buying guides, tied to the cars they affect. None of these stops us buying.",
      items: [
        {
          applies: "L320, 2.7 TDV6 diesel",
          issue: "The timing belt and pulleys, due at seven years or [[105,000]] miles."
        },
        {
          applies: "L320, V6 diesels",
          issue: "The EGR valve, which PistonHeads says should be replaced at [[40,000]]-mile intervals to be safe."
        },
        {
          applies: "L320",
          issue: "Automatic gearboxes that can fail to engage Park, so check Park and the handbrake both hold."
        },
        {
          applies: "L494, 3.0 TDV6",
          issue: "Broken crankshafts on some engines, as on the earlier 2.7."
        },
        {
          applies: "L494",
          issue: "Air suspension faults, which the warning light usually means, and battery drain, which PistonHeads calls a common problem."
        },
        {
          applies: "[[2018]]–[[2022]] cars",
          issue: "Whether the JLR security update has been applied. Thefts of these years fell by more than [[40%]] after it."
        },
        {
          applies: "Every generation",
          issue: "Open recalls. You can check yours free on GOV.UK with the registration."
        }
      ],
      sources: [
        {
          label: "PistonHeads, Sport L320 powertrain",
          url: "https://www.pistonheads.com/news/ph-buying-guide-contents/range-rover-sport-buying-guide-powertrain/31089"
        },
        {
          label: "PistonHeads, Sport L494 buying guide",
          url: "https://www.pistonheads.com/news/ph-buying-guides/range-rover-sport-l494--ph-used-buying-guide/45057"
        },
        {
          label: "FleetNews on the security update and theft reduction",
          url: "https://www.fleetnews.co.uk/news/range-rover-thefts-fall-after-security-enhanced-with-10m-investment"
        },
        {
          label: "GOV.UK, check a vehicle recall",
          url: "https://www.gov.uk/check-vehicle-recall"
        }
      ]
    },
    lookFor: [
      "Which generation, and on a 2.7 diesel, when the timing belt was last changed",
      "Trim and specification, particularly Dynamic and Autobiography Dynamic cars",
      "Air suspension behaviour, and any warning lights",
      "Whether the security update has been applied, on cars from 2018 to 2022",
      "Service history, and when the last service was done"
    ],
    faqs: [
      {
        question: "My 2.7 diesel has not had its timing belt done. Will you still buy it?",
        answer: "Yes. It is a known job, and we price it into the offer from the start rather than raising it at collection. If it has been done, the invoice is worth having to hand."
      },
      {
        question: "Is the Sport the same as the full-size Range Rover?",
        answer: "No. It shares the name and some engines, but it has its own generations and its own known issues, so we price it as the car it is. We buy both."
      },
      {
        question: "Does the theft and insurance situation affect my Sport?",
        answer: "It has weighed on UK values of [[2018]]–[[2022]] cars, which is why we ask whether the security update has been done. On a younger car, export demand can work in your favour, because an export buyer is not pricing in a UK insurance quote."
      },
      {
        question: "My air suspension warning light is on. Is that a problem?",
        answer: "Not one that stops us buying. Tell us when you enquire and it is in the offer from the start, not a conversation on your driveway."
      },
      {
        question: "Do you buy the SVR?",
        answer: "Yes. We will want the full specification and history, because on a car like that the detail moves the number."
      }
    ],
    siblings: [
      "sell-my-range-rover",
      "sell-my-range-rover-velar",
      "sell-my-land-rover-defender"
    ]
  },

  {
    slug: "sell-my-range-rover-evoque",
    updatedAt: "2026-12-04",
    sought: true,
    name: "Range Rover Evoque",
    h1: "Sell your Range Rover Evoque",
    metaTitle: "Sell my Range Rover Evoque",
    metaDescription:
      "We buy the Range Rover Evoque across Great Britain. One final offer within 2 hours during opening hours, free collection and no fees.",
    opener: [
      "The Evoque is the car Land Rover sells most of, which changes how it is valued. There are a lot of them, so specification separates cars far less than condition and history do. Two Evoques of the same year and trim can be worth meaningfully different amounts based on nothing more than how they were serviced.",
      "The generation split matters too. The first-generation L538 ran from [[2011]] to [[2018]]. The L551 that replaced it went on sale at the end of [[2018]], and the used market treats it as the better car.",
    ],
    specialist: {
      heading: "The timing chain question, and why how you drove it matters",
      body: [
        "The 2.0-litre Ingenium diesel has a well-documented timing chain issue. Chains stretch, and on these engines a stretched chain can take the oil pump drive with it, which is how a chain problem becomes an engine problem.",
        "The part most people miss is the cause. Chain wear on these is driven substantially by oil dilution — diesel getting into the oil when DPF regeneration cycles start and do not finish. That is not random. It is a direct consequence of short journeys.",
        "So when we ask what the car was used for, we are not making conversation. An Evoque that did the school run and nothing else carries more risk at [[60,000]] miles than a motorway car at [[100,000]], and we price the two differently. If yours did long runs and had its oil done more often than the service schedule demanded, tell us — it is worth money and most buyers will not ask.",
      ],
      sources: [
        {
          label: "PistonHeads used buying guide, Evoque L551",
          url: "https://www.pistonheads.com/news/ph-buying-guides/range-rover-evoque-l551--ph-used-buying-guide/48935",
        },
        {
          label: "LR Direct technical guide on Ingenium timing chain faults",
          url: "https://www.lrdirect.com/technical-guides/2-0-ingenium-timing-chain-faults",
        },
      ],
    },
    exportNote: [
      "We buy Evoques of every generation. On the younger ones there is export demand for well-specified cars on top of the UK market, and that is generally where our strongest Evoque numbers come from.",
    ],
    generations: {
      "intro": "Two generations, and which one you have is the first thing that moves the number.",
      "rows": [
        {
          "name": "First generation (L538)",
          "years": "[[2011]]–[[2018]]",
          "engines": "2.0 petrol and 2.2 diesel at launch. The nine-speed automatic from autumn [[2013]], and 2.0 Ingenium engines from the summer [[2015]] facelift. Convertible from [[2017]]"
        },
        {
          "name": "Second generation (L551)",
          "years": "Late [[2018]] on",
          "engines": "D150, D180, D200 and D240 diesels; P200, P250 and P300 mild-hybrid petrols; the P300e plug-in hybrid, with a three-cylinder 1.5 petrol, from the end of [[2019]]"
        }
      ],
      "sources": [
        {
          "label": "Auto Express, used Evoque Mk1",
          "url": "https://www.autoexpress.co.uk/land-rover/range-rover-evoque/95469/used-range-rover-evoque-mk1-2011-2018-review-and-buyers-guide"
        },
        {
          "label": "Auto Express, used Evoque Mk2",
          "url": "https://www.autoexpress.co.uk/land-rover/range-rover-evoque/356878/used-range-rover-evoque-mk2-2018-date-review"
        },
        {
          "label": "PistonHeads, Evoque L551 buying guide",
          "url": "https://www.pistonheads.com/news/ph-buying-guides/range-rover-evoque-l551-ph-used-buying-guide/48935"
        }
      ]
    },
    value: {
      "body": [
        "Generation first. The L551 went on sale in November [[2018]], with the first cars delivered in January [[2019]], and it is valued as a different car from the L538 rather than a newer version of it.",
        "On a first-generation car, the [[2015]] facelift is the line to know: it brought the Ingenium engines. On a second-generation car, the drivetrain matters. The D150 is the only front-wheel-drive version, and some buyers want four-wheel drive and nothing else.",
        "After that, history and condition separate Evoques more than trim does, because there are so many of them. A thick service file is worth more here than on most cars, for the reason below."
      ],
      "sources": [
        {
          "label": "Auto Express, used Evoque Mk1",
          "url": "https://www.autoexpress.co.uk/land-rover/range-rover-evoque/95469/used-range-rover-evoque-mk1-2011-2018-review-and-buyers-guide"
        },
        {
          "label": "Auto Express, used Evoque Mk2",
          "url": "https://www.autoexpress.co.uk/land-rover/range-rover-evoque/356878/used-range-rover-evoque-mk2-2018-date-review"
        },
        {
          "label": "PistonHeads, Evoque L551 buying guide",
          "url": "https://www.pistonheads.com/news/ph-buying-guides/range-rover-evoque-l551-ph-used-buying-guide/48935"
        }
      ]
    },
    checks: {
      "intro": "From the established UK buying guides, tied to the cars they affect. None of these stops us buying.",
      "items": [
        {
          "applies": "Earlier Ingenium diesels",
          "issue": "Cam chain and tensioner problems, which PistonHeads says were tackled for the second generation."
        },
        {
          "applies": "L551 diesels, mostly short journeys",
          "issue": "Diesel particulate filters and EGR valves clogging up."
        },
        {
          "applies": "L551",
          "issue": "Electrical glitches that trace back to battery condition, and flickering upper screens."
        },
        {
          "applies": "L551",
          "issue": "A June [[2024]] recall for turbo oil feed pipes that could loosen, on more than [[18,000]] cars. Worth confirming it has been done."
        },
        {
          "applies": "L538",
          "issue": "Clonks from the front or rear suspension over bumps."
        },
        {
          "applies": "L538",
          "issue": "Seat upholstery that goes baggy quickly, especially on the front seat bases."
        }
      ],
      "sources": [
        {
          "label": "PistonHeads, Evoque L551 buying guide",
          "url": "https://www.pistonheads.com/news/ph-buying-guides/range-rover-evoque-l551-ph-used-buying-guide/48935"
        },
        {
          "label": "Auto Express, used Evoque Mk1",
          "url": "https://www.autoexpress.co.uk/land-rover/range-rover-evoque/95469/used-range-rover-evoque-mk1-2011-2018-review-and-buyers-guide"
        },
        {
          "label": "GOV.UK, check a vehicle recall",
          "url": "https://www.gov.uk/check-vehicle-recall"
        }
      ]
    },
    lookFor: [
      "Oil change history, and whether it was serviced more often than the minimum",
      "The kind of journeys the car did — short urban runs or longer distances",
      "Which generation, and for L538 cars, how the engine sounds from cold",
      "Specification and colour, which matter more on the second generation",
      "Any warning lights, including ones that come and go",
    ],
    faqs: [
      {
        question: "My Evoque has the timing chain problem. Will you buy it?",
        answer:
          "Yes. We know what the repair costs and we price it in before we make the offer. What we will not do is give you a number that ignores it and then reduce the offer when the car arrives.",
      },
      {
        question: "Does a full Land Rover service history matter that much?",
        answer:
          "On this engine, more than usual. Oil change frequency is directly connected to the chain wear question, so a thick service record is worth real money on an Evoque in a way it is not on every car.",
      },
      {
        question: "Do you buy the Evoque Convertible?",
        answer:
          "Yes. It sold in small numbers and was discontinued, so it trades in a narrower market than the standard car. That cuts both ways and we will tell you honestly which way it falls for yours.",
      },
      {
        question: "What about the P300e plug-in hybrid?",
        answer:
          "We buy it. Plug-in Evoques are valued differently from the diesels and we will want to know the battery has been charged regularly rather than left flat for months.",
      },
    ],
    siblings: [
      "sell-my-range-rover-velar",
      "sell-my-discovery-sport",
      "sell-my-range-rover",
    ],
  },

  {
    slug: "sell-my-range-rover-velar",
    updatedAt: "2026-12-04",
    sought: true,
    name: "Range Rover Velar",
    h1: "Sell your Range Rover Velar",
    metaTitle: "Sell my Range Rover Velar",
    metaDescription:
      "We buy the Range Rover Velar across Great Britain. One final offer within 2 hours during opening hours, from someone who knows which spec sells.",
    opener: [
      "The Velar was sold on how it looks, and that is still how it trades. Specification and colour swing Velar values more than they do on any other Land Rover — a well-configured car in a good colour on the right wheels is straightforward to sell, and an awkwardly specified one in a difficult colour is genuinely harder work, regardless of mileage.",
      "That is useful to you if your car is a good one, because it means the detail is worth describing properly rather than skipping.",
    ],
    specialist: {
      heading: "Which infotainment system your car has, and why it decides the bracket",
      body: [
        "Velars fall either side of a line that most sellers do not know exists. Launch cars use InControl Touch Pro Duo, the twin-screen setup that was criticised at the time for slow start-up and lag. Later cars moved to Pivi Pro, which is a substantially better system, and the [[2023]] facelift brought a single curved Pivi Pro screen.",
        "In the used market this is not a minor trim detail — it is a hard desirability boundary. Two Velars that look near-identical on paper can sit in visibly different demand brackets depending on which system is in the dashboard, because anyone who has lived with the older one knows the difference.",
        "We check which system a car has before we price it. If yours is the later one, that is worth saying up front. If it is the earlier one, it does not stop us buying, and we would rather tell you where the car sits than pretend the distinction is not there.",
      ],
      sources: [
        {
          label: "Stratstone on Pivi Pro and the systems it replaced",
          url: "https://www.stratstone.com/blog/what-is-land-rover-pivi-pro/",
        },
      ],
    },
    exportNote: [
      "We buy any Velar, whatever its age. A younger one also attracts export demand on top of the UK market: Cyprus drives on the left, so a UK right-hand-drive Velar suits it, and that is usually where our strongest Velar numbers come from.",
      "On an older Velar the number is priced against the UK trade: still a firm offer, still collected free.",
    ],
    generations: {
      "intro": "One generation so far, with an update in [[2023]]. Within it, the engine and the infotainment system are what separate one Velar from another.",
      "rows": [
        {
          "name": "Launch car",
          "years": "[[2017]] on",
          "engines": "2.0 D180 and D240 diesels and a 3.0 V6 D300 diesel; 2.0 P250 and P300 petrols. The D275 V6 diesel from May [[2018]], and later the P400e plug-in hybrid"
        },
        {
          "name": "Facelift",
          "years": "[[2023]] on",
          "engines": "Subtle exterior changes and a single curved Pivi Pro screen. The D300 is now a mild-hybrid 3.0 straight-six diesel"
        }
      ],
      "sources": [
        {
          "label": "Auto Express, used Velar",
          "url": "https://www.autoexpress.co.uk/land-rover/range-rover-velar/356275/used-range-rover-velar-mk1-2017-date-review"
        },
        {
          "label": "Auto Express, Velar facelift review",
          "url": "https://www.autoexpress.co.uk/land-rover/range-rover-velar/360818/new-range-rover-velar-p400e-2023-facelift-review"
        },
        {
          "label": "PistonHeads, Velar buying guide",
          "url": "https://www.pistonheads.com/news/ph-buying-guides/range-rover-velar--ph-used-buying-guide/46106"
        }
      ]
    },
    value: {
      "body": [
        "Specification and colour, more than on any other Land Rover, because the Velar was bought on how it looks. First Edition was the launch range-topper and came with the V6 only. R-Dynamic was a cosmetic package applied across the trims, so the badge alone does not tell you the specification.",
        "The engine matters too. Auto Express rates the D300 V6 diesel as the best balance of performance, refinement and economy.",
        "Note that an early D300 is a V6 and a recent one is a straight-six. They are different engines, and we price them as such."
      ],
      "sources": [
        {
          "label": "PistonHeads, Velar buying guide",
          "url": "https://www.pistonheads.com/news/ph-buying-guides/range-rover-velar--ph-used-buying-guide/46106"
        },
        {
          "label": "Auto Express, used Velar",
          "url": "https://www.autoexpress.co.uk/land-rover/range-rover-velar/356275/used-range-rover-velar-mk1-2017-date-review"
        },
        {
          "label": "Auto Express, Velar facelift review",
          "url": "https://www.autoexpress.co.uk/land-rover/range-rover-velar/360818/new-range-rover-velar-p400e-2023-facelift-review"
        }
      ]
    },
    checks: {
      "intro": "From the established UK buying guides, tied to the cars they affect. None of these stops us buying.",
      "items": [
        {
          "applies": "Ingenium engines before [[2019]]",
          "issue": "PistonHeads lists problems with balance shaft bearings, turbos, drive belts and timing chain tensioners."
        },
        {
          "applies": "Every year",
          "issue": "Deployable door handles that fail to extend or retract, and can freeze in sub-zero temperatures."
        },
        {
          "applies": "Every year",
          "issue": "Electrical faults, particularly with the infotainment and sat-nav, which Auto Express calls common."
        },
        {
          "applies": "Built April to November [[2017]]",
          "issue": "Poor demisting, which was the subject of a recall."
        },
        {
          "applies": "Early cars",
          "issue": "Digital displays that could black out, reportedly fixed by a [[2018]] software update."
        },
        {
          "applies": "Every year",
          "issue": "Open recalls. You can check yours free on GOV.UK with the registration."
        }
      ],
      "sources": [
        {
          "label": "PistonHeads, Velar buying guide",
          "url": "https://www.pistonheads.com/news/ph-buying-guides/range-rover-velar--ph-used-buying-guide/46106"
        },
        {
          "label": "Auto Express, used Velar",
          "url": "https://www.autoexpress.co.uk/land-rover/range-rover-velar/356275/used-range-rover-velar-mk1-2017-date-review"
        },
        {
          "label": "GOV.UK, check a vehicle recall",
          "url": "https://www.gov.uk/check-vehicle-recall"
        }
      ]
    },
    lookFor: [
      "Which infotainment system the car has",
      "Specification level and the optional extras that were costly new",
      "Colour and wheel size, which matter more here than on most cars",
      "Whether the deployable door handles operate cleanly every time",
      "Service history and any outstanding software updates",
    ],
    faqs: [
      {
        question: "How do I know which infotainment system my Velar has?",
        answer:
          "Tell us the registration and the year and we will work it out. It is not something you need to research before speaking to us.",
      },
      {
        question: "Does specification really change the offer that much?",
        answer:
          "On a Velar, yes, more than on most cars. It was bought on configuration and it sells on configuration. It is worth spending two minutes listing the options rather than leaving them out.",
      },
      {
        question: "One of my door handles is not deploying properly. Is that a problem?",
        answer:
          "Not one that stops us buying. Tell us about it when you enquire and it is in the number from the start rather than becoming a conversation on your driveway.",
      },
      {
        question: "Do you buy the plug-in hybrid Velar?",
        answer:
          "Yes. As with any plug-in, we will ask whether it has been charged regularly, because a battery left flat for long periods is worth knowing about before we price the car.",
      },
    ],
    siblings: [
      "sell-my-range-rover-evoque",
      "sell-my-range-rover",
      "sell-my-discovery-sport",
    ],
  },

  {
    slug: "sell-my-discovery",
    updatedAt: "2026-12-04",
    sought: false,
    name: "Land Rover Discovery",
    h1: "Sell your Land Rover Discovery",
    metaTitle: "Sell my Land Rover Discovery",
    metaDescription: "We buy the Land Rover Discovery across Great Britain, from the Discovery 3 to today's car. One final offer within 2 hours during opening hours.",
    opener: [
      "This is the full-size Discovery, not the Discovery Sport, which has its own page. Three generations are common on UK roads, and they are three quite different cars.",
      "On every one of them, the engine and its history decide more than the mileage does. That is because of one well-documented problem that runs through the V6 diesels, and it is worth understanding before anyone talks you down over it."
    ],
    specialist: {
      heading: "The crankshaft question, and which Discoverys it touches",
      body: [
        "The 2.7 TDV6 diesel in the Discovery 3 has a known weakness. Carbuyer calls it the most fundamental concern on that car: the crankshaft can snap.",
        "The 3.0 diesel that followed was better, but PistonHeads says the problem was not entirely banished on the early 3.0s, up to [[2012]]. On the Discovery 5, PistonHeads reports that a number of 3.0 SDV6 engines have destroyed their crankshafts, and Carbuyer says a handful have suffered catastrophic engine failure.",
        "None of that means a given car is at risk. It means the service record is worth more on a Discovery than on most cars, and PistonHeads calls oil changes every [[6,000]] miles good practice on the Discovery 4. If yours has a thick file, that is money. If it has had engine work, tell us what was done: a documented repair is a known quantity."
      ],
      sources: [
        {
          label: "Carbuyer, used Discovery 3",
          url: "https://www.carbuyer.co.uk/tips-and-advice/154266/used-land-rover-discovery-buying-guide-2004-2009-mk3"
        },
        {
          label: "PistonHeads, Discovery 4 buying guide",
          url: "https://www.pistonheads.com/news/ph-buying-guides/land-rover-discovery-4--ph-used-buying-guide/43143"
        },
        {
          label: "PistonHeads, Discovery 5 buying guide",
          url: "https://www.pistonheads.com/news/ph-buying-guides/land-rover-discovery-5--ph-used-buying-guide/46793"
        },
        {
          label: "Carbuyer, Discovery Mk5 reliability",
          url: "https://www.carbuyer.co.uk/land-rover/discovery/303778/used-land-rover-discovery-review-2016-to-2020-mk5/reliability"
        }
      ]
    },
    exportNote: [],
    generations: {
      intro: "Three generations, and they share little more than the name.",
      rows: [
        {
          name: "Discovery 3",
          years: "[[2004]]–[[2009]]",
          engines: "2.7 TDV6 diesel and a 4.4 V8 petrol. Arrived in August [[2004]]"
        },
        {
          name: "Discovery 4",
          years: "[[2009]]–[[2016]]",
          engines: "The 2.7 TDV6 on early cars, then 3.0 V6 diesels. After the [[2014]] facelift the 3.0 V6 diesel was the only engine"
        },
        {
          name: "Discovery 5",
          years: "[[2017]] on",
          engines: "2.0 SD4 and 3.0 TD6 diesels at launch, the TD6 replaced by a 3.0 SDV6 in [[2018]]; Si4 and Si6 petrols. Updated in [[2021]] with the D250 diesel and the D300 and P360 mild-hybrid straight-sixes"
        }
      ],
      sources: [
        {
          label: "Carbuyer, used Discovery 3",
          url: "https://www.carbuyer.co.uk/tips-and-advice/154266/used-land-rover-discovery-buying-guide-2004-2009-mk3"
        },
        {
          label: "PistonHeads, Discovery 4 buying guide",
          url: "https://www.pistonheads.com/news/ph-buying-guides/land-rover-discovery-4--ph-used-buying-guide/43143"
        },
        {
          label: "Auto Express, used Discovery 4",
          url: "https://www.autoexpress.co.uk/land-rover/discovery/used-land-rover-discovery-4-2009-2017-review"
        },
        {
          label: "PistonHeads, Discovery 5 buying guide",
          url: "https://www.pistonheads.com/news/ph-buying-guides/land-rover-discovery-5--ph-used-buying-guide/46793"
        }
      ]
    },
    value: {
      body: [
        "Generation first, then engine, then trim.",
        "On a Discovery 3, PistonHeads says most sensible buyers chose the TDV6 SE. On a Discovery 4, Landmark was the range-topper, with 20-inch wheels, an electric sunroof and screens in the back.",
        "On a Discovery 5, the [[2021]] update brought new engines and an improved infotainment system, so we price earlier and later cars separately. The SE-based Anniversary Edition of [[2019]] was limited to [[400]] cars for the UK."
      ],
      sources: [
        {
          label: "PistonHeads, Discovery 3 Shed guide",
          url: "https://www.pistonheads.com/news/ph-buying-guides/shed-buying-guide-land-rover-discovery-3/39797"
        },
        {
          label: "PistonHeads, Discovery 4 buying guide",
          url: "https://www.pistonheads.com/news/ph-buying-guides/land-rover-discovery-4--ph-used-buying-guide/43143"
        },
        {
          label: "PistonHeads, Discovery 5 buying guide",
          url: "https://www.pistonheads.com/news/ph-buying-guides/land-rover-discovery-5--ph-used-buying-guide/46793"
        }
      ]
    },
    checks: {
      intro: "From the established UK buying guides, tied to the cars they affect. None of these stops us buying.",
      items: [
        {
          applies: "Discovery 3, 2.7 TDV6",
          issue: "The crankshaft, as above, and EGR valves, which PistonHeads says are famous for failing on the TDV6."
        },
        {
          applies: "Discovery 3",
          issue: "The electromechanical parking brake, one of the most common complaints."
        },
        {
          applies: "Discovery 4, 3.0 diesels before [[2015]]",
          issue: "Cracked inlet manifolds."
        },
        {
          applies: "Discovery 4",
          issue: "Failed compressors and leaks in the air suspension, and dirt disabling the electronic parking brake."
        },
        {
          applies: "Discovery 5, 2.0 SD4",
          issue: "Some engines were replaced after metal fragments were found in the oil."
        },
        {
          applies: "Discovery 5",
          issue: "The InControl Touch Pro infotainment, which PistonHeads says was prone to bugginess."
        },
        {
          applies: "Every generation",
          issue: "Open recalls. You can check yours free on GOV.UK with the registration."
        }
      ],
      sources: [
        {
          label: "PistonHeads, Discovery 3 Shed guide",
          url: "https://www.pistonheads.com/news/ph-buying-guides/shed-buying-guide-land-rover-discovery-3/39797"
        },
        {
          label: "PistonHeads, Discovery 4 buying guide",
          url: "https://www.pistonheads.com/news/ph-buying-guides/land-rover-discovery-4--ph-used-buying-guide/43143"
        },
        {
          label: "PistonHeads, Discovery 5 buying guide",
          url: "https://www.pistonheads.com/news/ph-buying-guides/land-rover-discovery-5--ph-used-buying-guide/46793"
        },
        {
          label: "GOV.UK, check a vehicle recall",
          url: "https://www.gov.uk/check-vehicle-recall"
        }
      ]
    },
    lookFor: [
      "Which generation, and which engine",
      "Service history, particularly oil changes and any engine work",
      "Air suspension behaviour after standing overnight",
      "Whether the electronic parking brake works cleanly",
      "Towing use, if the car has been used to tow"
    ],
    faqs: [
      {
        question: "Is a Discovery the same as a Discovery Sport?",
        answer: "No. The Discovery is the larger car. The Discovery Sport replaced the Freelander 2 in [[2014]] and has its own page. We buy both."
      },
      {
        question: "My Discovery has had a replacement engine. Will you still buy it?",
        answer: "Yes. Tell us what was done and when, and keep the paperwork to hand. A documented repair is something we can price, not a reason to walk away."
      },
      {
        question: "The parking brake warning keeps coming on. Is that a problem?",
        answer: "Not one that stops us buying. It is a known issue on these cars. Tell us about it and it is in the offer from the start."
      },
      {
        question: "Is a high-mileage Discovery worth selling?",
        answer: "Yes. On these, condition and history matter more than the mileage alone, and we price the car you actually have."
      }
    ],
    siblings: [
      "sell-my-discovery-sport",
      "sell-my-land-rover-defender",
      "sell-my-range-rover"
    ]
  },

  {
    slug: "sell-my-discovery-sport",
    updatedAt: "2026-12-04",
    sought: true,
    name: "Discovery Sport",
    h1: "Sell your Discovery Sport",
    metaTitle: "Sell my Discovery Sport",
    metaDescription:
      "We buy the Land Rover Discovery Sport across Great Britain. One final offer within 2 hours during opening hours, and free collection.",
    opener: [
      "The Discovery Sport is bought as a family car and sold as one, which means the questions that matter are practical rather than emotional. Condition inside is worth more here than on most premium SUVs, because the next owner is buying it for the same reason you did and will look at the back seats first.",
      "There is also one configuration question on this car that changes which market it belongs to entirely.",
    ],
    specialist: {
      heading: "Whether you have the third row, and why it narrows the field",
      body: [
        "The Discovery Sport can be had as a 5+2, with two extra fold-flat seats in the boot. That option is unusual in a way most owners underrate: no BMW X3, Audi Q5 or Mercedes GLC offers a third row at all. In its segment, it is close to being the only game in town.",
        "The practical effect is that a seven-seat Discovery Sport is not competing with every other Discovery Sport. It is competing for a specific buyer who needs occasional extra seats and has very few alternatives at that size.",
        "We will not put a percentage on what that is worth, because we have not seen figures we would stand behind and we would rather say so than invent one. What we will say is that it is the first thing we ask about on this model, and it is worth telling us either way.",
      ],
      sources: [
        {
          label: "Autoblog on the Third Row Pack and segment rivals",
          url: "https://www.autoblog.com/cars/land-rover/discovery-sport/2025",
        },
      ],
    },
    exportNote: [
      "We buy every Discovery Sport. On a younger one there is export demand as well, because practical seven-seat options this size are thin on the ground — a young 5+2 is about the strongest position this model can be in.",
    ],
    generations: {
      "intro": "One name, but two quite different cars either side of the [[2019]] update.",
      "rows": [
        {
          "name": "Launch car",
          "years": "[[2014]]–[[2019]]",
          "engines": "A Ford-sourced 2.2 diesel at launch, replaced by the 2.0 Ingenium diesel in late [[2015]]. It replaced the Freelander 2 in September [[2014]]"
        },
        {
          "name": "Updated car",
          "years": "[[2019]] on",
          "engines": "A new platform with 48-volt mild-hybrid running gear. D150, D180 and D240 diesels; P200, P250 and P290 petrols; and the P300e plug-in hybrid"
        }
      ],
      "sources": [
        {
          "label": "Auto Express, used Discovery Sport",
          "url": "https://www.autoexpress.co.uk/land-rover/discovery/105134/used-land-rover-discovery-sport-review"
        },
        {
          "label": "Carbuyer, used Discovery Sport guide",
          "url": "https://www.carbuyer.co.uk/tips-and-advice/154822/used-land-rover-discovery-sport-guide-2014-present-mk1"
        },
        {
          "label": "JLR, 2019 Discovery Sport announcement",
          "url": "https://media.jlr.com/corporate/news/2019/05/new-discovery-sport-enhanced-every-family-adventure"
        }
      ]
    },
    value: {
      "body": [
        "The third row, first. Not every Discovery Sport has the extra two seats, and a 5+2 sells to a buyer with very few alternatives at this size.",
        "Then the engine. The buying guides prefer the 2.0 Ingenium to the early 2.2: Auto Express calls the Ingenium far better. Drivetrain matters to some buyers as well, because only the eD4 is front-wheel drive.",
        "Then generation and condition. The [[2019]] update moved the car to a new platform, so we price the two separately, and interior wear matters more than usual on a car bought for families."
      ],
      "sources": [
        {
          "label": "RAC, Discovery Sport TD4 2015–2018",
          "url": "https://www.rac.co.uk/drive/car-reviews/land-rover/discovery-sport/discovery-sport-td4-2015-2018/"
        },
        {
          "label": "Auto Express, used Discovery Sport",
          "url": "https://www.autoexpress.co.uk/land-rover/discovery/105134/used-land-rover-discovery-sport-review"
        },
        {
          "label": "JLR, 2019 Discovery Sport announcement",
          "url": "https://media.jlr.com/corporate/news/2019/05/new-discovery-sport-enhanced-every-family-adventure"
        }
      ]
    },
    checks: {
      "intro": "From the established UK buying guides, tied to the cars they affect. None of these stops us buying.",
      "items": [
        {
          "applies": "2.2 diesel, [[2014]]–[[2015]]",
          "issue": "Rattly, and needs servicing more often than the later Ingenium diesel."
        },
        {
          "applies": "Ingenium diesels, [[2015]]–[[2018]] cars",
          "issue": "Known to have suffered premature failures, which is why the service record matters."
        },
        {
          "applies": "Earlier cars",
          "issue": "Electrical glitches and rattles."
        },
        {
          "applies": "Every year",
          "issue": "Outside temperature sensor faults. The sensor sits in the door mirror, and the mirror has to be replaced."
        },
        {
          "applies": "Every year",
          "issue": "Climate control failures, and a squeaky tailgate rubbing on the light cluster."
        },
        {
          "applies": "Every year",
          "issue": "Open recalls. You can check yours free on GOV.UK with the registration."
        }
      ],
      "sources": [
        {
          "label": "Carbuyer, used Discovery Sport guide",
          "url": "https://www.carbuyer.co.uk/tips-and-advice/154822/used-land-rover-discovery-sport-guide-2014-present-mk1"
        },
        {
          "label": "RAC, Discovery Sport TD4 2015–2018",
          "url": "https://www.rac.co.uk/drive/car-reviews/land-rover/discovery-sport/discovery-sport-td4-2015-2018/"
        },
        {
          "label": "Auto Express, used Discovery Sport",
          "url": "https://www.autoexpress.co.uk/land-rover/discovery/105134/used-land-rover-discovery-sport-review"
        },
        {
          "label": "GOV.UK, check a vehicle recall",
          "url": "https://www.gov.uk/check-vehicle-recall"
        }
      ]
    },
    lookFor: [
      "Whether the car has the third row of seats",
      "Interior condition, particularly the rear seats and boot",
      "Service and oil change history on the 2.0 diesel",
      "Which generation, and whether it is the mild hybrid",
      "Towing use, if the car has been used to tow",
    ],
    faqs: [
      {
        question: "Is my seven-seat Discovery Sport worth more than a five-seat one?",
        answer:
          "It sells into a smaller and less contested market, because almost nothing else that size offers a third row. We will tell you what that is worth on your specific car rather than quoting a general figure we cannot evidence.",
      },
      {
        question: "The interior has taken a beating from the children. Does that ruin it?",
        answer:
          "No. Family wear on a family car is expected and priced in. Describe it honestly and the offer accounts for it — that is the whole point of us asking before rather than deducting after.",
      },
      {
        question: "Does it matter that mine is the older shape?",
        answer:
          "It changes the number, not whether we are interested. The 2019 update brought a new platform and mild hybrid running gear, and we price the two generations separately.",
      },
      {
        question: "Do you buy Discovery Sports that have towed a caravan?",
        answer:
          "Yes. Tell us and we will ask a couple of sensible questions about how much and how often. It is not a problem, it is just information we would rather have up front.",
      },
    ],
    siblings: [
      "sell-my-discovery",
      "sell-my-range-rover-evoque",
      "sell-my-land-rover-defender",
    ],
  },

  {
    slug: "sell-my-land-rover-defender",
    updatedAt: "2026-12-04",
    sought: true,
    name: "Land Rover Defender",
    h1: "Sell your Land Rover Defender",
    metaTitle: "Sell my Land Rover Defender",
    metaDescription:
      "We buy the Land Rover Defender across Great Britain. One final offer within 2 hours during opening hours, on the Land Rover that holds its value.",
    opener: [
      "The Defender is the outlier. Where most of the range depreciates in the way premium SUVs generally do, the Defender has held its value unusually well since launch — supply has been managed tightly and demand has stayed ahead of it. If you own one, you are in a stronger position than most sellers we speak to, and you should expect an offer that reflects that.",
      "Body style and specification drive the number here more than mileage does. A 90 and a 110 are different cars commercially, and the option packs were expensive enough when new that they still register in the used market.",
    ],
    specialist: {
      heading: "The timing chain worry belongs to a different engine",
      body: [
        "If someone has told you the D300 has a timing chain problem, they have confused two engines, and it is worth knowing which is which before you accept an offer built on the wrong assumption.",
        "The timing chain issue that has been widely written about belongs to the 2.0-litre four-cylinder Ingenium diesel. The D300 is the 3.0-litre straight-six, and it is a different engine with a different reputation — smoother, better at managing heat, revised chain arrangement, and largely free of the oil dilution problem that drives chain wear on the smaller unit. That does not make it fault-free: the buying guides report injector failures, and there have been recalls, both listed further down this page. But the chain problem is not one of its issues.",
        "We mention it because sellers get talked down on this fairly often. A buyer references a well-known problem, the owner has no reason to doubt it, and the offer quietly drops. On a D300 Defender, that argument does not hold.",
      ],
      sources: [
        {
          label: "RCV on the Ingenium range and how the six-cylinder differs",
          url: "https://www.rcv.co.uk/land-rover-ingenium-engine/",
        },
        {
          label: "LR Direct on which engine the chain fault affects",
          url: "https://www.lrdirect.com/technical-guides/2-0-ingenium-timing-chain-faults",
        },
      ],
    },
    exportNote: [
      "We buy any Defender. A younger one attracts export demand as well as strong UK demand, and having both at once is a rare combination. It is the reason our offer on a young Defender can be stronger than a UK-only buyer's.",
    ],
    generations: {
      "intro": "Two very different cars share the name. We buy both.",
      "rows": [
        {
          "name": "Classic Defender",
          "years": "To [[2016]]",
          "engines": "Production ended in January [[2016]]"
        },
        {
          "name": "Defender (L663), 90 and 110",
          "years": "[[2020]] on",
          "engines": "P300 four-cylinder and P400 six-cylinder petrols; early D200 and D240 four-cylinder diesels, then the 3.0 six-cylinder Ingenium diesel (D200, D250, D300); the P400e plug-in hybrid from September [[2020]] and the P525 V8 from February [[2021]]"
        },
        {
          "name": "Defender 130",
          "years": "[[2022]] on",
          "engines": "The eight-seat long body, added in [[2022]]"
        }
      ],
      "sources": [
        {
          "label": "PistonHeads, classic Defender buying guide",
          "url": "https://www.pistonheads.com/news/ph-buying-guides/land-rover-defender--ph-used-buying-guide/41057"
        },
        {
          "label": "Auto Express, used Defender Mk2",
          "url": "https://www.autoexpress.co.uk/land-rover/defender/364086/used-land-rover-defender-mk2-2019-date-buyers-guide-worthy-successor"
        },
        {
          "label": "PistonHeads, Defender L663 buying guide",
          "url": "https://www.pistonheads.com/news/ph-buying-guides/land-rover-defender-l663-ph-used-buying-guide/48180"
        }
      ]
    },
    value: {
      "body": [
        "Body style first. A 90, a 110 and a 130 are different cars commercially. Air suspension is standard on every 110 and 130, and on the 90 only in First Edition and X form, which matters to a lot of buyers.",
        "Then specification and engine. The option packs were expensive enough when new that they still register, and a six-cylinder car is a different proposition from an early four-cylinder one.",
        "On a classic Defender, condition is almost everything: the bulkhead and the chassis decide the number long before the mileage does."
      ],
      "sources": [
        {
          "label": "PistonHeads, Defender L663 buying guide",
          "url": "https://www.pistonheads.com/news/ph-buying-guides/land-rover-defender-l663-ph-used-buying-guide/48180"
        },
        {
          "label": "PistonHeads, classic Defender buying guide",
          "url": "https://www.pistonheads.com/news/ph-buying-guides/land-rover-defender--ph-used-buying-guide/41057"
        }
      ]
    },
    checks: {
      "intro": "From the established UK buying guides, tied to the cars they affect. None of these stops us buying.",
      "items": [
        {
          "applies": "L663, six-cylinder diesels",
          "issue": "Injector failures, reported by more than one owner."
        },
        {
          "applies": "L663, six-cylinder diesels and P400",
          "issue": "A recall for the oil filter housing, and on the diesels a recall to change the airbox. Worth confirming both were done."
        },
        {
          "applies": "L663",
          "issue": "Failed air suspension compressors, and clunks from failing front lower control arms."
        },
        {
          "applies": "L663",
          "issue": "Windscreens cracking for no apparent reason."
        },
        {
          "applies": "L663, early cars",
          "issue": "Squeaks and rattles around the A-pillars and dashboard, and infotainment screens that black out."
        },
        {
          "applies": "Classic Defender",
          "issue": "The bulkhead, which PistonHeads calls safety-critical; rust in the rear crossmember; and water getting into the cabin."
        }
      ],
      "sources": [
        {
          "label": "PistonHeads, Defender L663 buying guide",
          "url": "https://www.pistonheads.com/news/ph-buying-guides/land-rover-defender-l663-ph-used-buying-guide/48180"
        },
        {
          "label": "Auto Express, used Defender Mk2",
          "url": "https://www.autoexpress.co.uk/land-rover/defender/364086/used-land-rover-defender-mk2-2019-date-buyers-guide-worthy-successor"
        },
        {
          "label": "PistonHeads, classic Defender buying guide",
          "url": "https://www.pistonheads.com/news/ph-buying-guides/land-rover-defender--ph-used-buying-guide/41057"
        },
        {
          "label": "Auto Express, used Defender 1990–2016",
          "url": "https://www.autoexpress.co.uk/land-rover/defender/357267/used-land-rover-defender-mk1-1990-2016-review-problems-recalls"
        },
        {
          "label": "GOV.UK, check a vehicle recall",
          "url": "https://www.gov.uk/check-vehicle-recall"
        }
      ]
    },
    lookFor: [
      "Body style — 90, 110 or 130 — and the exact trim",
      "Option packs, which were expensive new and still carry weight",
      "Whether the car is a Hard Top commercial version",
      "Any modifications, and whether the original parts came with the car",
      "Genuine off-road use, if there has been any",
    ],
    faqs: [
      {
        question: "Does my D300 have the timing chain problem I have read about?",
        answer:
          "That issue belongs to the 2.0-litre four-cylinder, not the D300 straight-six. They are different engines with different reputations. If an offer has been reduced on that basis, it was reduced on a misunderstanding.",
      },
      {
        question: "Do you buy the Hard Top commercial Defender?",
        answer:
          "Yes. Commercial versions sit in a different tax position from passenger cars, so tell us which you have and whether you are VAT registered, and we will make sure the offer is structured correctly.",
      },
      {
        question: "My Defender has been modified. Is that a problem?",
        answer:
          "Not necessarily, but it changes who the car suits. Tell us what has been done and whether you still have the original parts — standard cars generally travel better, and having the takeoffs can matter.",
      },
      {
        question: "Is it worth waiting, given how well they hold value?",
        answer:
          "That is your call and we will not push you. What we would say honestly is that a Defender still depreciates, and it is still costing you tax and insurance while it sits. Our offer stands for seven days, so there is no rush built into it.",
      },
    ],
    siblings: [
      "sell-my-range-rover",
      "sell-my-discovery-sport",
      "sell-my-range-rover-velar",
    ],
  },

  {
    slug: "sell-my-lexus",
    updatedAt: "2026-12-04",
    sought: true,
    name: "Lexus",
    h1: "Sell your Lexus",
    metaTitle: "Sell my Lexus",
    metaDescription:
      "We buy Lexus across Great Britain — RX, NX, UX, ES and IS. One final offer within 2 hours during opening hours, from someone who knows hybrid cover.",
    opener: [
      "We buy the whole Lexus range — the RX, NX and UX, and the ES and IS as well. Almost all of them are hybrids, and that is where most of the misunderstanding about what a used Lexus is worth comes from.",
      "Owners frequently expect to be marked down for a hybrid battery as the car ages. On a Lexus specifically, that expectation is usually wrong, and it is worth understanding why before you accept anyone's offer.",
    ],
    specialist: {
      heading: "Your hybrid battery cover may still be live, and that is worth money",
      body: [
        "Lexus gives its hybrids a [[5]]-year or [[60,000]]-mile warranty on the hybrid components and battery. After that, Lexus says the cover can be extended for up to [[15]] years with unlimited mileage by having a Hybrid Health Check, and a Hybrid Health Check is included free with any Lexus service.",
        "The part that catches people out is servicing elsewhere. Owners who went to an independent garage often assume that closed the door for good. Lexus says otherwise: a car that has never been serviced at a Lexus Centre, or has missed a scheduled service, can still join its Service Activated Warranty once the original [[3]]-year warranty has expired, within its age and mileage limits.",
        "So when we price a Lexus hybrid, we want to know whether the health checks have been kept up, because a car with live battery cover is a materially easier car to sell on than one without. If you have had them done, that is money. If you have not, it may be recoverable, and we will tell you rather than simply pricing the car down.",
      ],
      sources: [
        {
          label: "Lexus UK on warranty, Service Activated Warranty and the Hybrid Health Check",
          url: "https://www.lexus.co.uk/owners/warranty",
        },
      ],
    },
    exportNote: [
      "We buy any Lexus. On the younger ones there is export demand as well as UK demand, and that is usually where our strongest Lexus numbers come from. On an older car the number is priced against the UK trade: still a firm offer, still collected free.",
    ],
    generations: {
      "intro": "We buy the whole range. These are the models and generations most often sold in the UK; almost all are hybrids.",
      "rows": [
        {
          "name": "RX, third generation",
          "years": "[[2009]]–[[2015]]",
          "engines": "RX 450h hybrid only. F Sport arrived with the May [[2012]] facelift"
        },
        {
          "name": "RX, fourth generation",
          "years": "[[2016]]–[[2022]]",
          "engines": "RX 450h 3.5 V6 hybrid and the rare RX 200t petrol; the seven-seat RX 450hL from June [[2018]]"
        },
        {
          "name": "RX, fifth generation",
          "years": "[[2022]] on",
          "engines": "RX 350h and RX 500h hybrids and the RX 450h+ plug-in hybrid"
        },
        {
          "name": "NX",
          "years": "[[2014]] on",
          "engines": "NX 300h from October [[2014]], facelifted in November [[2017]]; the second generation NX 350h and NX 450h+ plug-in hybrid from January [[2022]]"
        },
        {
          "name": "UX",
          "years": "[[2018]] on",
          "engines": "UX 250h from October [[2018]]; the UX 300e electric from March [[2021]]; the UX 300h replaced the 250h in [[2024]]"
        },
        {
          "name": "ES and IS",
          "years": "[[2013]] on",
          "engines": "ES 300h from October [[2018]], facelifted October [[2021]]; IS 300h from July [[2013]], facelifted in [[2017]]"
        }
      ],
      "sources": [
        {
          "label": "Auto Express, used RX Mk3",
          "url": "https://www.autoexpress.co.uk/lexus/rx/107476/used-lexus-rx-review"
        },
        {
          "label": "Auto Express, used RX Mk4",
          "url": "https://www.autoexpress.co.uk/lexus/rx/361682/used-lexus-rx-mk4-2016-2022-review-rare-desirable-premium-suv"
        },
        {
          "label": "Auto Express, RX review",
          "url": "https://www.autoexpress.co.uk/lexus/rx"
        },
        {
          "label": "Auto Express, used NX",
          "url": "https://www.autoexpress.co.uk/lexus/nx/354899/used-lexus-nx-review"
        },
        {
          "label": "Lexus UK, NX launch",
          "url": "https://media.lexus.co.uk/lexus-announces-prices-and-opens-pre-ordering-for-the-all-new-nx/"
        },
        {
          "label": "Auto Express, used UX",
          "url": "https://www.autoexpress.co.uk/lexus/ux/359958/used-lexus-ux-mk1-2018-date-review"
        },
        {
          "label": "Auto Express, used ES",
          "url": "https://www.autoexpress.co.uk/lexus/es/358802/used-lexus-es-mk7-2018-date-review"
        },
        {
          "label": "Auto Express, used IS",
          "url": "https://www.autoexpress.co.uk/lexus/is/97471/used-lexus-is-review/page/0/1"
        }
      ]
    },
    value: {
      "body": [
        "Model and generation first, then whether the hybrid cover is still live, which is the subject of the section above and the one most sellers underrate.",
        "Trim after that. On the fourth-generation RX, F Sport is the most popular trim and five-seat cars outnumber the seven-seat RX 450hL by about ten to one, so a seven-seater is the less common car. On the ES, every version is mechanically the same and only the trim changes.",
        "Lexus cars generally wear well, so condition and a complete service record carry real weight. Mileage matters less than owners expect on a well-kept hybrid."
      ],
      "sources": [
        {
          "label": "Auto Express, used RX Mk4",
          "url": "https://www.autoexpress.co.uk/lexus/rx/361682/used-lexus-rx-mk4-2016-2022-review-rare-desirable-premium-suv"
        },
        {
          "label": "Auto Express, used ES",
          "url": "https://www.autoexpress.co.uk/lexus/es/358802/used-lexus-es-mk7-2018-date-review"
        },
        {
          "label": "Lexus UK, warranty",
          "url": "https://www.lexus.co.uk/owners/warranty"
        }
      ]
    },
    checks: {
      "intro": "Lexus has few well-documented faults. The RAC says of the fourth-generation RX that the hybrid drive system is incredibly tough and that it has never heard of a failure. These are the smaller things the guides do mention.",
      "items": [
        {
          "applies": "RX, all generations",
          "issue": "Non-engine electrics: the touch screen, the sunroof and the window motors."
        },
        {
          "applies": "RX, fourth generation",
          "issue": "Catalytic converter theft, which the RX is a prime target for, and corroded lacquer on diamond-cut wheels."
        },
        {
          "applies": "UX",
          "issue": "Run-flat tyres with neither a spare wheel nor a repair kit."
        },
        {
          "applies": "ES",
          "issue": "Parking sensors that misbehave, usually in the rain."
        },
        {
          "applies": "IS, third generation",
          "issue": "Rattles, usually from a front speaker cover or an air vent."
        },
        {
          "applies": "Every model",
          "issue": "Open recalls. You can check yours free on GOV.UK with the registration."
        }
      ],
      "sources": [
        {
          "label": "RAC, Lexus RX 2015–2019",
          "url": "https://www.rac.co.uk/drive/car-reviews/lexus/rx/rx-2015-2019/"
        },
        {
          "label": "Auto Express, used RX Mk4",
          "url": "https://www.autoexpress.co.uk/lexus/rx/361682/used-lexus-rx-mk4-2016-2022-review-rare-desirable-premium-suv"
        },
        {
          "label": "Auto Express, used UX",
          "url": "https://www.autoexpress.co.uk/lexus/ux/359958/used-lexus-ux-mk1-2018-date-review"
        },
        {
          "label": "Auto Express, used ES",
          "url": "https://www.autoexpress.co.uk/lexus/es/358802/used-lexus-es-mk7-2018-date-review"
        },
        {
          "label": "Auto Express, used IS",
          "url": "https://www.autoexpress.co.uk/lexus/is/97471/used-lexus-is-review/page/0/1"
        },
        {
          "label": "GOV.UK, check a vehicle recall",
          "url": "https://www.gov.uk/check-vehicle-recall"
        }
      ]
    },
    lookFor: [
      "Whether Hybrid Health Checks have been kept up, and when the last one was",
      "Which model and generation, and the trim level",
      "Service history, including independent garages, which still counts",
      "Battery behaviour — how the car drives from cold and how often the engine cuts in",
      "Condition of the interior, which tends to wear well on these",
    ],
    faqs: [
      {
        question: "Will you knock money off because of the age of the hybrid battery?",
        answer:
          "Not by default, and often the opposite. If the Hybrid Health Checks have been kept up, the battery cover can run for up to [[15]] years, and that makes the car easier for us to sell on. It is one of the first things we check.",
      },
      {
        question: "I have had my Lexus serviced at an independent garage. Does that hurt me?",
        answer:
          "Less than most owners assume. Lexus says a car that has never been serviced at a Lexus Centre, or has missed a service, can still join its Service Activated Warranty once the original warranty has expired. Keep the invoices and bring them up when we call.",
      },
      {
        question: "Which Lexus models do you buy?",
        answer:
          "All of them, including the RX, NX, UX, ES and IS. If yours is not on that list, put the registration in anyway — we look at any make and model.",
      },
      {
        question: "Is high mileage a problem on a Lexus hybrid?",
        answer:
          "Less than on most cars. These accumulate miles well and the market knows it. Condition, history and the state of the battery cover matter more than the number on the odometer.",
      },
    ],
    siblings: [
      "sell-my-mercedes-gle",
      "sell-my-range-rover-velar",
      "sell-my-discovery-sport",
    ],
  },

  {
    slug: "sell-my-mercedes-gle",
    updatedAt: "2026-12-04",
    sought: true,
    name: "Mercedes GLE",
    h1: "Sell your Mercedes GLE",
    metaTitle: "Sell my Mercedes GLE",
    metaDescription:
      "We buy the Mercedes-Benz GLE across Great Britain. One final offer within 2 hours during opening hours, free collection and no fees.",
    opener: [
      "The GLE covers a lot of ground. The W166 that ran to [[2019]] was effectively a renamed ML and trades accordingly; the V167 that followed is a more modern car and sits well clear of it in value. Knowing which you have is the starting point for any sensible conversation about the number.",
      "Across both, specification does real work — the GLE was ordered with some genuinely expensive options, and the ones that cost most new still register. But there is one version that behaves like a different car altogether.",
    ],
    specialist: {
      heading: "The 350de is not a normal plug-in hybrid",
      body: [
        "Most plug-in hybrids carry a small battery and a modest electric range that owners stop bothering with after a year. The GLE 350de is not built that way. It carries a [[31.2]] kWh battery, which is roughly three times what a typical plug-in of its era has, and enough that a lot of owners genuinely do run it as an electric car during the week.",
        "It is also one of very few plug-in hybrids that will accept a DC rapid charge, which is not a specification most people expect to find on a hybrid at all.",
        "Commercially that puts the 350de in its own bracket rather than in with the rest of the GLE range. We will not quote you an electric range figure, because the published numbers vary depending on which test cycle you read. What we will do is price the car as the thing it actually is, which not everyone does.",
      ],
      sources: [
        {
          label: "DrivingElectric on GLE plug-in hybrid battery and charging",
          url: "https://www.drivingelectric.com/mercedes-benz/gle/range",
        },
      ],
    },
    exportNote: [
      "We buy any GLE. On a younger one there is export demand as well as UK demand — large, well-specified and right-hand drive is a good combination for an exporter — and that is usually where the strongest GLE numbers come from.",
    ],
    generations: {
      "intro": "Two generations, plus the Coupé versions of each. The [[2019]] change is the one that matters most.",
      "rows": [
        {
          "name": "First GLE (W166)",
          "years": "[[2015]]–[[2019]]",
          "engines": "The ML renamed in September [[2015]]: 250d and 350d diesels, the 500e plug-in hybrid and the AMG 63 S. No seven-seat option"
        },
        {
          "name": "Second generation (V167)",
          "years": "[[2019]] on",
          "engines": "300d and 450 at launch, then the 350d, 400d and AMG 53; the 350de diesel plug-in hybrid and the AMG 63 S from [[2020]]. Facelifted in spring [[2023]]"
        },
        {
          "name": "GLE Coupé",
          "years": "[[2015]] on",
          "engines": "The first Coupé sold until early [[2020]], when the second generation replaced it"
        }
      ],
      "sources": [
        {
          "label": "Auto Express, used GLE (W166)",
          "url": "https://www.autoexpress.co.uk/mercedes/gle/108392/used-mercedes-gle-review"
        },
        {
          "label": "Auto Express, used GLE Mk2",
          "url": "https://www.autoexpress.co.uk/mercedes/gle/363349/used-mercedes-gle-mk2-2019-date-review-impressive-range-rover-rival-packed"
        },
        {
          "label": "RAC, GLE 2015–2018",
          "url": "https://www.rac.co.uk/drive/car-reviews/mercedes-benz/gle/gle-2015-2018/"
        },
        {
          "label": "RAC, GLE Coupé 2015–2020",
          "url": "https://www.rac.co.uk/drive/car-reviews/mercedes-benz/gle/gle-coupe-%5Bc292%5D-2015-2020/"
        },
        {
          "label": "PistonHeads, AMG GLE 63 buying guide",
          "url": "https://www.pistonheads.com/news/ph-buying-guides/mercedes-amg-gle-63--ph-used-buying-guide/49118"
        }
      ]
    },
    value: {
      "body": [
        "Generation first: the V167 is a newer, more modern car and sits well clear of the W166.",
        "Then engine and seating. On the V167, the 400d, 450 and AMG 53 had seven seats as standard and a third row was extra on the 300d and 350d. The 350de plug-in hybrid sits in its own bracket, for the reason above.",
        "Then specification. On the W166, Auto Express singles out the Driving Assistance Plus package and the Dynamic Package as worth finding. On the V167, even the entry-level AMG Line is well equipped, and AMG Line Executive is the step up."
      ],
      "sources": [
        {
          "label": "Auto Express, used GLE Mk2",
          "url": "https://www.autoexpress.co.uk/mercedes/gle/363349/used-mercedes-gle-mk2-2019-date-review-impressive-range-rover-rival-packed"
        },
        {
          "label": "Auto Express, used GLE (W166)",
          "url": "https://www.autoexpress.co.uk/mercedes/gle/108392/used-mercedes-gle-review"
        }
      ]
    },
    checks: {
      "intro": "From the established UK buying guides, tied to the cars they affect. None of these stops us buying.",
      "items": [
        {
          "applies": "W166 and first Coupé",
          "issue": "Air suspension leaks, which can burn out the compressor if left. Auto Express says the air suspension is less reliable than the steel springs."
        },
        {
          "applies": "W166",
          "issue": "Sensors, switches and motors that fail, with costly repairs."
        },
        {
          "applies": "W166, cars used for towing",
          "issue": "Tired brakes, suspension and transmission on a car that has regularly pulled heavy loads."
        },
        {
          "applies": "AMG 63, [[2020]] on",
          "issue": "Thermostat failure, the best-known issue, along with oil separators and rear main seal leaks."
        },
        {
          "applies": "Every generation",
          "issue": "Open recalls. Auto Express lists a dozen or more on each generation, so check yours free on GOV.UK with the registration."
        }
      ],
      "sources": [
        {
          "label": "RAC, GLE 2015–2018",
          "url": "https://www.rac.co.uk/drive/car-reviews/mercedes-benz/gle/gle-2015-2018/"
        },
        {
          "label": "RAC, GLE Coupé 2015–2020",
          "url": "https://www.rac.co.uk/drive/car-reviews/mercedes-benz/gle/gle-coupe-%5Bc292%5D-2015-2020/"
        },
        {
          "label": "Auto Express, used GLE (W166)",
          "url": "https://www.autoexpress.co.uk/mercedes/gle/108392/used-mercedes-gle-review"
        },
        {
          "label": "Auto Express, used GLE Mk2",
          "url": "https://www.autoexpress.co.uk/mercedes/gle/363349/used-mercedes-gle-mk2-2019-date-review-impressive-range-rover-rival-packed"
        },
        {
          "label": "PistonHeads, AMG GLE 63 buying guide",
          "url": "https://www.pistonheads.com/news/ph-buying-guides/mercedes-amg-gle-63--ph-used-buying-guide/49118"
        },
        {
          "label": "GOV.UK, check a vehicle recall",
          "url": "https://www.gov.uk/check-vehicle-recall"
        }
      ]
    },
    lookFor: [
      "Which generation — the 2019 change matters more than a facelift usually would",
      "Whether it is the 350de, and if so how it has been charged",
      "Airmatic suspension behaviour, particularly after standing overnight",
      "Whether the third row is fitted",
      "Specification, and the options that were expensive when new",
    ],
    faqs: [
      {
        question: "I have the 350de. Does the big battery actually help my value?",
        answer:
          "It puts your car in a different bracket from the rest of the range rather than being an incidental option. We price it separately, and we will tell you what the charging history does to the number.",
      },
      {
        question: "My air suspension is sitting low. Will that reduce the offer later?",
        answer:
          "It will be in the offer from the start, not applied later. Airmatic work is normal on these and we would rather account for it up front than surprise you on the day.",
      },
      {
        question: "Does the seven-seat option make a difference?",
        answer:
          "It helps, and it is worth mentioning when you enquire. It widens the pool of buyers for the car, which is generally reflected in what we can pay.",
      },
      {
        question: "Do you buy the AMG versions?",
        answer:
          "Yes. They are priced quite differently from the standard range and we will want the specification in detail, because on those cars the options list can move the number considerably.",
      },
    ],
    siblings: [
      "sell-my-lexus",
      "sell-my-range-rover",
      "sell-my-range-rover-velar",
    ],
  },
];

export function getModel(slug: string): ModelEntry {
  const model = MODELS.find((entry) => entry.slug === slug);
  if (!model) {
    throw new Error(`Unknown model slug: ${slug}`);
  }
  return model;
}
