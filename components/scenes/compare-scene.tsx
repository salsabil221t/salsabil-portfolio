"use client";

import { CompareSlider } from "@/components/ui/compare-slider";
import {
  ART_HEIGHT,
  ART_WIDTH,
  CONFETTI_COLORS,
  PAPER,
  PageAfter,
  PageBefore,
} from "@/components/ui/client-page-art";
import { Reveal } from "@/components/reveal";
import { useLanguage } from "@/lib/i18n";
import type { SiteContent } from "@/lib/content";

/** A tablet showing a client's page before and after, drawn with shapes. */
export function CompareScene({ content }: { content: SiteContent }) {
  const { t, lang } = useLanguage();
  const { compare } = content;

  return (
    <section
      id="compare"
      className="flex scroll-mt-16 flex-col items-center justify-center overflow-hidden bg-background px-4 pt-12 pb-6 md:pt-20 md:pb-8"
    >
      <Reveal className="mb-10 text-center">
        <h2 className="mb-3 text-3xl font-extrabold md:text-5xl">
          {t(compare.heading)}
          <span className="text-accent">.</span>
        </h2>
        <p className="mx-auto max-w-xl text-lg text-muted-foreground">
          {t(compare.subheading)}
        </p>
      </Reveal>

      <Reveal className="relative w-full max-w-[min(56rem,105vh)]" delay={0.1}>
        {/* shapes peeking from behind the tablet */}
        <div aria-hidden className="art-bob absolute -top-7 left-[8%] h-20 w-20 rounded-full bg-mint" />
        <div aria-hidden className="art-bob absolute -right-3 top-[18%] h-16 w-16 rotate-12 rounded-2xl bg-accent [animation-delay:-1.2s] md:-right-8" />
        <div aria-hidden className="art-bob absolute -bottom-6 -left-2 h-20 w-20 bg-sky [animation-delay:-2.1s] [clip-path:polygon(50%_0,100%_100%,0_100%)] md:-left-9" />

        {/* tablet */}
        <div className="relative rounded-[1.6rem] bg-[#171527] p-3 shadow-2xl ring-1 ring-white/15 md:rounded-[2.4rem] md:p-5">
          <span aria-hidden className="absolute left-1/2 top-1 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-white/30 md:top-[7px]" />
          <div className="rounded-[0.9rem] md:rounded-[1.3rem]">
            <CompareSlider
              before={<PageBefore />}
              after={<PageAfter />}
              beforeColor={PAPER.before}
              afterColor={PAPER.after}
              width={ART_WIDTH}
              height={ART_HEIGHT}
              confettiColors={CONFETTI_COLORS}
              beforeLabel={t(compare.before)}
              afterLabel={t(compare.after)}
              label={t(compare.heading)}
              rtl={lang === "ar"}
            />
          </div>
        </div>
      </Reveal>
    </section>
  );
}
