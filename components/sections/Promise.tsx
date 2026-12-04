import { Section } from "@/components/ui/Section";
import { Reveal } from "@/components/motion/Reveal";
import { MaskReveal } from "@/components/motion/MaskReveal";

/**
 * The commitment, as a statement moment.
 *
 * The one oxblood band on the site. It is the primary message in
 * CLAUDE.md section 4 — certainty over optimism — and it gets the only
 * ground nothing else is allowed to use, because a colour spent twice
 * is a colour that means nothing.
 */
export function OfferPromise() {
  return (
    <Section ground="oxblood" labelledBy="promise-heading">
      <div className="mx-auto max-w-4xl text-center">
        <Reveal>
          <p className="text-caption font-semibold tracking-[0.16em] text-paper/70 uppercase">
            Our commitment
          </p>
        </Reveal>
        <MaskReveal
          as="h2"
          id="promise-heading"
          delay={0.05}
          lines={["One final offer.", "No fees of any kind."]}
          className="mt-6 font-display text-display-3 md:text-display-2"
        />
        <Reveal delay={0.15}>
          <p className="mx-auto mt-8 max-w-2xl text-lg leading-relaxed text-paper/85">
            We send one final offer, not a provisional figure to be talked
            down later. It changes at collection only if the car is not as
            you described it — and the reasons are written down, in full, on
            the how-it-works page. No admin fee, no collection fee, no
            transfer fee.
          </p>
        </Reveal>
      </div>
    </Section>
  );
}
