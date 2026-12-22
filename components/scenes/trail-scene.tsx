"use client";

import { GravityTrail } from "@/components/ui/gravity-trail";
import { useLanguage } from "@/lib/i18n";
import type { SiteContent } from "@/lib/content";

/** One big sentence; moving the pointer over it throws images out.
    Words wrapped in *asterisks* get a framed highlight. */
export function TrailScene({ content }: { content: SiteContent }) {
  const { t } = useLanguage();
  const { trail } = content;
  const sentence = t(trail.sentence);
  const images = trail.images
    .filter((image) => image.url)
    .map((image) => ({ url: image.url, alt: t(image.alt) }));

  if (!sentence.trim()) return null;

  return (
    <section id="trail">
      <GravityTrail
        images={images}
        size={trail.size}
        spacing={trail.spacing}
        gravity={trail.gravity}
        className="flex min-h-[50vh] md:min-h-[65vh] flex-col items-center justify-center bg-background"
      >
        <h2 className="max-w-5xl select-none px-6 text-center text-4xl font-extrabold leading-[1.6] md:text-6xl md:leading-[1.6]">
          {sentence.split(/\*([^*]+)\*/).map((part, i) =>
            i % 2 ? (
              <span
                key={i}
                className="mx-1 inline-block rounded-2xl border-2 border-accent/60! bg-accent/10 px-4 leading-[1.4] text-foreground dark:text-accent"
              >
                {part}
              </span>
            ) : (
              part
            )
          )}
        </h2>
      </GravityTrail>
    </section>
  );
}
