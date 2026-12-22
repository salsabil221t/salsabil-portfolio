"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { useLanguage } from "@/lib/i18n";
import { reelEmbedUrl, type ReelItem, type SiteContent } from "@/lib/content";

/** One vertical card: a cover until pressed, then the reel with sound. */
function ReelCard({
  reel,
  playing,
  onPlay,
}: {
  reel: ReelItem;
  playing: boolean;
  onPlay: () => void;
}) {
  const { t, lang } = useLanguage();
  const title = t(reel.title);
  const embed = reelEmbedUrl(reel.video);

  return (
    <div className="relative aspect-[9/16] w-56 shrink-0 snap-center overflow-hidden rounded-3xl border border-foreground/15! bg-[#1b1730] shadow-lg lg:w-52">
      {playing ? (
        embed ? (
          <iframe
            src={embed}
            title={title}
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
            allowFullScreen
            className="h-full w-full"
          />
        ) : (
          <video
            src={reel.video}
            poster={reel.poster || undefined}
            aria-label={title}
            autoPlay
            controls
            playsInline
            className="h-full w-full object-contain"
          />
        )
      ) : (
        <button
          type="button"
          onClick={onPlay}
          aria-label={`${lang === "ar" ? "تشغيل" : "Play"} ${title}`}
          className="group absolute inset-0 h-full w-full cursor-pointer text-start"
        >
          {reel.poster ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={reel.poster}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
            />
          ) : null}
          <span className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#ffea88] text-[#1b1730] shadow-lg transition-transform group-hover:scale-110 motion-reduce:transition-none">
            <Play className="ml-0.5 h-6 w-6 fill-current" />
          </span>
          <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-4 pb-4 pt-12 text-sm font-bold text-white">
            {title}
          </span>
        </button>
      )}
    </div>
  );
}

/** Row of reels that swipes sideways when it is wider than the screen. */
export function ReelsScene({ content }: { content: SiteContent }) {
  const { t } = useLanguage();
  const [playing, setPlaying] = useState<number | null>(null);
  const reels = content.reels.items.filter((reel) => reel.video);
  if (reels.length === 0) return null;

  return (
    <section
      id="reels"
      className="scroll-mt-20 bg-background py-12 md:py-16"
    >
      <Reveal className="px-4 text-center">
        <h2 className="mb-2 text-3xl font-extrabold md:text-5xl">
          {t(content.reels.heading)}
          <span className="text-accent">.</span>
        </h2>
        <p className="text-muted-foreground">{t(content.reels.subheading)}</p>
      </Reveal>
      <Reveal delay={0.1}>
        <div className="mt-8 snap-x snap-mandatory overflow-x-auto pb-4 [scrollbar-width:thin]">
          <div className="mx-auto flex w-max gap-4 px-6">
            {reels.map((reel, i) => (
              <ReelCard
                key={i}
                reel={reel}
                playing={playing === i}
                onPlay={() => setPlaying(i)}
              />
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
