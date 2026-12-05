import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { CtaBand } from "@/components/sections/CtaBand";
import { Accordion } from "@/components/ui/Accordion";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { PlateForm } from "@/components/ui/PlateForm";
import { Section } from "@/components/ui/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Paragraphs, plainCopy, renderCopy } from "@/components/models/Prose";
import { FaqJsonLd } from "@/components/seo/FaqJsonLd";
import { LastUpdated } from "@/components/seo/LastUpdated";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { getModel, type ModelEntry, type ModelSource } from "@/config/models";
import { DOCUMENTS, KEEPER_AT_COLLECTION } from "@/config/site";
import { getPostsForModel } from "@/lib/blog";
import { GuideCard } from "@/components/blog/GuideCard";
import { TextLink } from "@/components/ui/TextLink";

/**
 * The single model page template. All copy comes from the entry in
 * config/models.ts — this file decides layout only, so no two model
 * pages can drift apart structurally while their content stays distinct.
 *
 * The order answers the questions a seller arrives with, in the order
 * they have them: which one have I got, what is it worth to you and
 * why, what will you check, what do you need from me. Content-depth
 * pass, 4 December 2026. Every factual section carries its own sources
 * line, so a claim and its evidence are never more than a glance apart.
 *
 * **No photograph, deliberately.** Every image on the site is
 * generated and illustrative, and one placed under the word "Velar"
 * stops being illustrative: it becomes a claim about which car that
 * is. The page opens on type and the registration plate instead, which
 * is the loud object anyway.
 */
export function ModelPage({ model }: { model: ModelEntry }) {
  const siblings = model.siblings.map(getModel);
  const guides = getPostsForModel(model.slug);
  const hasExport = model.exportNote.length > 0;

  return (
    <main id="main-content" tabIndex={-1}>
      <FaqJsonLd
        entries={model.faqs.map((faq) => ({
          question: faq.question,
          answer: plainCopy(faq.answer),
        }))}
      />

      <section
        aria-labelledby="model-heading"
        className="on-ink bg-ink pt-32 pb-16 text-paper md:pt-40 md:pb-24"
      >
        <Container>
          <div className="max-w-3xl">
            <Breadcrumbs
              className="mb-6"
              trail={[
                { name: "Cars we buy", path: "/export" },
                { name: model.name, path: `/${model.slug}` },
              ]}
            />
            <p className="text-caption font-semibold tracking-[0.16em] text-paper/70 uppercase">
              {model.name}
            </p>
            <h1
              id="model-heading"
              className="rise-in-solid mt-4 font-display text-display-3 md:text-display-1"
            >
              {model.h1}
            </h1>
            <div className="rise-in-solid mt-7 flex flex-col gap-4 text-lg leading-relaxed text-paper/85">
              <Paragraphs copy={model.opener} />
            </div>
            <div className="mt-10">
              <PlateForm id="model-hero-reg" />
            </div>
            <LastUpdated
              path={`/${model.slug}`}
              date={model.updatedAt}
              name={model.metaTitle}
              description={model.metaDescription}
              className="mt-8"
            />
          </div>
        </Container>
      </section>

      <Section ground="paper" labelledBy="generations-heading">
        <SectionHeader
          id="generations-heading"
          eyebrow="Generations"
          heading={`Which ${model.name} do you have?`}
          intro={model.generations.intro}
        />
        {/*
          * Below md the rows stack: generation, then years, then engines.
          * A three-column table at 375px either squeezes the engine list
          * into a sliver or scrolls sideways with nothing to say so.
          */}
        <div className="mt-10">
          <table className="w-full border-collapse text-left max-md:block">
            <caption className="sr-only">
              {model.name} generations sold in the UK, with years and engines
            </caption>
            <thead className="max-md:sr-only">
              <tr className="border-b border-ink/20 text-caption tracking-[0.12em] text-structure uppercase">
                <th scope="col" className="py-3 pr-6 font-semibold">Generation</th>
                <th scope="col" className="py-3 pr-6 font-semibold">Years</th>
                <th scope="col" className="py-3 font-semibold">Engines</th>
              </tr>
            </thead>
            <tbody className="max-md:block">
              {model.generations.rows.map((row) => (
                <tr
                  key={row.name}
                  className="border-b border-line align-top max-md:block max-md:py-4"
                >
                  <th scope="row" className="py-4 pr-6 font-medium max-md:block max-md:p-0">
                    {row.name}
                  </th>
                  <td className="py-4 pr-6 whitespace-nowrap max-md:block max-md:p-0 max-md:pt-1 max-md:text-structure">
                    {renderCopy(row.years)}
                  </td>
                  <td className="py-4 leading-relaxed text-ink/85 max-md:block max-md:p-0 max-md:pt-2">
                    {renderCopy(row.engines)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Sources sources={model.generations.sources} />
      </Section>

      {/* The specialist detail — lever 8. Every model has exactly one. */}
      <Section ground="paper-warm" labelledBy="specialist-heading">
        <SectionHeader
          id="specialist-heading"
          eyebrow="What we know about this car"
          heading={model.specialist.heading}
        />
        <div className="mt-8 max-w-3xl">
          <div className="flex flex-col gap-4 leading-relaxed text-ink/85">
            <Paragraphs copy={model.specialist.body} />
          </div>
          <Sources sources={model.specialist.sources} />
        </div>
      </Section>

      <Section ground="paper" labelledBy="value-heading">
        <SectionHeader
          id="value-heading"
          eyebrow="Value"
          heading={`What affects the value of a ${model.name}?`}
        />
        <div className="mt-8 max-w-3xl">
          <div className="flex flex-col gap-4 leading-relaxed text-ink/85">
            <Paragraphs copy={model.value.body} />
          </div>
          {model.value.sources.length > 0 && (
            <Sources sources={model.value.sources} />
          )}
        </div>
      </Section>

      <Section ground="paper-warm" labelledBy="checks-heading">
        <SectionHeader
          id="checks-heading"
          eyebrow="Known issues"
          heading={`What do buyers check on a ${model.name}?`}
          intro={model.checks.intro}
        />
        <ul className="mt-10 grid gap-x-10 md:grid-cols-2">
          {model.checks.items.map((item) => (
            <li key={item.issue} className="border-t border-line py-5">
              <p className="text-caption font-semibold tracking-[0.12em] text-structure uppercase">
                {renderCopy(item.applies)}
              </p>
              <p className="mt-2 leading-relaxed text-ink/85">
                {renderCopy(item.issue)}
              </p>
            </li>
          ))}
        </ul>
        <Sources sources={model.checks.sources} />
      </Section>

      {hasExport && (
        <Section ground="ink" labelledBy="export-heading">
          <SectionHeader
            id="export-heading"
            eyebrow="Why our number can be stronger"
            heading="Where the number gets stronger"
            tone="dark"
          />
          <div className="mt-8 max-w-3xl">
            <div className="flex flex-col gap-4 leading-relaxed text-paper/85">
              <Paragraphs copy={model.exportNote} />
            </div>
            <p className="mt-8">
              <TextLink href="/export" tone="dark">
                Why export demand changes what we can pay
              </TextLink>
            </p>
          </div>
        </Section>
      )}

      <Section ground="paper" labelledBy="need-heading">
        <SectionHeader
          id="need-heading"
          eyebrow="Before the offer"
          heading="What do we need from you?"
          intro={`The registration starts it. After that, an honest description and some photos, and the answers to a few questions specific to the ${model.name}. None of this is a test. It is what lets us give you a number that does not need revisiting.`}
        />
        <div className="mt-10 grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <h3 className="font-display text-2xl">What we ask about</h3>
            <ul className="mt-4">
              {model.lookFor.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-4 border-t border-line py-4"
                >
                  <Check
                    aria-hidden="true"
                    size={18}
                    strokeWidth={1.75}
                    className="mt-1 shrink-0 text-oxblood"
                  />
                  <span className="leading-relaxed text-ink/85">
                    {renderCopy(item)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-display text-2xl">What to have ready at collection</h3>
            <ul className="mt-4">
              {DOCUMENTS.map((doc) => (
                <li
                  key={doc.item}
                  className="flex items-start gap-4 border-t border-line py-4"
                >
                  <Check
                    aria-hidden="true"
                    size={18}
                    strokeWidth={1.75}
                    className="mt-1 shrink-0 text-oxblood"
                  />
                  <span className="leading-relaxed text-ink/85">
                    {doc.item}
                    {doc.detail && (
                      <span className="text-ink/65"> · {doc.detail}</span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-6 max-w-prose leading-relaxed text-ink/80">
              {KEEPER_AT_COLLECTION.map((rule) => `${rule}.`).join(" ")}
            </p>
          </div>
        </div>
        <div className="mt-10 flex flex-wrap gap-x-8">
          <TextLink href="/valuation">Start the form for your {model.name}</TextLink>
          <TextLink href="/blog/what-documents-you-need-to-sell-your-car">
            The documents, explained
          </TextLink>
        </div>
      </Section>

      <Section ground="paper-warm" labelledBy="model-faq-heading">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,18rem)_1fr] lg:gap-16">
          <SectionHeader
            id="model-faq-heading"
            eyebrow="Questions"
            heading={`${model.name} questions`}
            className="lg:sticky lg:top-28 lg:self-start"
          />
          <Accordion
            items={model.faqs.map((faq) => ({
              question: faq.question,
              answer: renderCopy(faq.answer),
            }))}
          />
        </div>
      </Section>

      {/*
        * Guides that name this model, read back out of the posts
        * themselves. Before this, a model page's only way out was its
        * three siblings and the form — four links, all of them
        * commercial, which is a dead end for anyone still reading
        * rather than ready to sell.
        */}
      {guides.length > 0 && (
        <Section ground="paper" labelledBy="model-guides-heading">
          <SectionHeader
            id="model-guides-heading"
            eyebrow="Worth reading first"
            heading={`Guides on the ${model.name}`}
          />
          <ul className="mt-10 grid gap-6 md:grid-cols-3">
            {guides.map((post) => (
              <li key={post.slug}>
                <GuideCard post={post} />
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section
        ground={guides.length > 0 ? "paper-warm" : "paper"}
        labelledBy="siblings-heading"
      >
        <SectionHeader
          id="siblings-heading"
          eyebrow="Also on the list"
          heading="We also buy"
        />
        <ul className="mt-10 grid gap-4 sm:grid-cols-3">
          {siblings.map((sibling) => (
            <Card as="li" key={sibling.slug} tone="paper" hover className="p-0">
              <Link
                href={`/${sibling.slug}`}
                className="flex h-full flex-col justify-between gap-6 p-6"
              >
                <span className="font-display text-2xl">{sibling.name}</span>
                <span className="flex items-center gap-2 text-sm font-medium text-oxblood">
                  Get my offer
                  <ArrowRight aria-hidden="true" size={16} />
                </span>
              </Link>
            </Card>
          ))}
        </ul>
      </Section>

      <CtaBand
        id="model-cta-heading"
        heading="One registration is all we need to start."
      />

    </main>
  );
}

/** The evidence line under a factual section. */
function Sources({ sources }: { sources: ModelSource[] }) {
  return (
    <div className="mt-8 max-w-3xl border-t border-line pt-4">
      <p className="text-caption text-structure">
        Sources:{" "}
        {sources.map((source, index) => (
          <span key={source.url}>
            {index > 0 && " · "}
            <a
              href={source.url}
              rel="noopener noreferrer"
              target="_blank"
              className="link-draw inline-flex min-h-6 items-center text-oxblood"
            >
              {source.label}
            </a>
          </span>
        ))}
      </p>
    </div>
  );
}
