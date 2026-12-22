"use client";

import { useRef } from "react";
import { useTransform } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { DisintegratingGallery } from "@/components/ui/disintegrating-gallery";
import { Button } from "@/components/ui/neon-button";
import { useLanguage } from "@/lib/i18n";
import { useSceneProgress } from "@/lib/use-scene-progress";
import type { SiteContent } from "@/lib/content";

/** Hero: the image strip breaks into squares as it scrolls away; the name
    and buttons stay so the screen never goes empty. */
export function HeroScene({ content }: { content: SiteContent }) {
  const { t, lang } = useLanguage();
  const ref = useRef<HTMLDivElement>(null);
  const scrollYProgress = useSceneProgress(ref, 0, 0.8);

  const dissolve = useTransform(scrollYProgress, [0.08, 1], [0, 1]);

  const { gallery } = content.hero;
  const images = gallery.images
    .filter((image) => image.url)
    .map((image) => ({ url: image.url, alt: t(image.alt) }));

  return (
    <div ref={ref} id="home" className="relative h-[110vh]">
      <header className="sticky top-0 flex h-screen flex-col overflow-hidden bg-[radial-gradient(120%_90%_at_50%_0%,#fbc6df_0%,#ddcffa_50%,#f7f8f6_100%)] dark:bg-[radial-gradient(120%_90%_at_50%_0%,#121735_0%,#060814_55%,#020308_100%)] pt-16">
        {/* blend the hero's backdrop into the page background */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-b from-transparent to-background" />

        <DisintegratingGallery
          className="min-h-0 w-full flex-1"
          images={images}
          speed={gallery.speed}
          cellSize={gallery.cellSize}
          scatter={gallery.scatter}
          rtl={lang === "ar"}
          dissolve={dissolve}
          label={lang === "ar" ? "معرض صور" : "Image gallery"}
        />

        <div
          className="relative z-10 mx-auto flex max-w-[720px] shrink-0 flex-col items-center px-4 pb-8 text-center"
        >
          <p className="mb-1 text-lg font-medium text-navy dark:text-mint/90">
            {t(content.hero.greeting)}
          </p>
          <h1 className="mb-3 text-5xl font-extrabold tracking-tight text-foreground dark:text-white dark:drop-shadow-lg md:text-6xl">
            {t(content.hero.name)}
            <span className="text-sky">.</span>
          </h1>
          <p className="mb-6 max-w-xl text-lg leading-relaxed text-foreground/85 dark:text-white/85">
            {t(content.hero.tagline)}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <a href="#projects">
              <Button variant="solid" size="lg" className="font-semibold">
                {t(content.hero.ctaPrimary)}
              </Button>
            </a>
            <a href="#contact">
              <Button size="lg" className="border-foreground/40! font-semibold dark:border-accent/40! dark:text-white">
                {t(content.hero.ctaSecondary)}
              </Button>
            </a>
          </div>
          <ArrowDown className="mt-6 h-5 w-5 animate-bounce text-foreground/50 dark:text-white/50" />
        </div>
      </header>
    </div>
  );
}
