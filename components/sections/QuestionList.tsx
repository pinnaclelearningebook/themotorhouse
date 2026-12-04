import { FaqJsonLd } from "@/components/seo/FaqJsonLd";
import { TextLink } from "@/components/ui/TextLink";

export interface Question {
  question: string;
  /** Plain text. It is both the visible answer and the schema answer. */
  answer: string;
  /** Somewhere to read further. Shown under the answer, not in the schema. */
  link?: { href: string; label: string };
}

/**
 * Question-style subheadings with the answer directly under each, and
 * the FAQPage schema built from the same array.
 *
 * For the core pages (content-depth pass, 4 December 2026). An answer
 * engine quotes the first sentence under a question heading, so every
 * answer here opens with the answer rather than with context. The
 * schema and the visible text cannot disagree because there is only
 * one string. A page uses this at most once, so it never emits two
 * FAQPage blocks.
 */
export function QuestionList({
  items,
  tone = "light",
}: {
  items: Question[];
  tone?: "light" | "dark";
}) {
  const body = tone === "dark" ? "text-paper/85" : "text-ink/80";
  const rule = tone === "dark" ? "border-line-dark" : "border-line";
  return (
    <>
      <FaqJsonLd entries={items} />
      <div className="mt-10 grid gap-x-12 md:grid-cols-2">
        {items.map((item) => (
          <div key={item.question} className={`border-t ${rule} py-6`}>
            <h3 className="font-display text-2xl">{item.question}</h3>
            <p className={`mt-3 max-w-prose leading-relaxed ${body}`}>
              {item.answer}
            </p>
            {item.link && (
              <p className="mt-2">
                <TextLink href={item.link.href} tone={tone}>
                  {item.link.label}
                </TextLink>
              </p>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
