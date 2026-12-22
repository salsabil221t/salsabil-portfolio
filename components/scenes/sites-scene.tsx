"use client";

import { useState } from "react";
import { ExternalLink, Pause, Play } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { PageRoller } from "@/components/ui/page-roller";
import { useLanguage } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { SiteContent, SiteShowcaseItem } from "@/lib/content";

const HUBS = ["#f599c6", "#ffea88", "#7dccad"];

function SiteRoller({
  site,
  index,
  paused,
}: {
  site: SiteShowcaseItem;
  index: number;
  paused: boolean;
}) {
  const { t, lang } = useLanguage();
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const open = hovered || pinned;
  const title = t(site.title);
  const hub = HUBS[index % HUBS.length];

  return (
    <figure className="w-[64vw] max-w-[22rem] shrink-0 snap-center md:w-auto md:max-w-none">
      <div className="relative">
        {/* hubs holding the roller on its axle */}
        {["-start-3", "-end-3"].map((side) => (
          <span
            key={side}
            aria-hidden
            style={{ backgroundColor: hub }}
            className={cn("absolute top-1/2 h-28 w-6 -translate-y-1/2 rounded-lg", side)}
          />
        ))}
        <button
          type="button"
          aria-pressed={pinned}
          aria-label={`${lang === "ar" ? "فرد صفحة" : "Unroll"} ${title}`}
          onPointerEnter={(event) => {
            if (event.pointerType === "mouse") setHovered(true);
          }}
          onPointerLeave={() => setHovered(false)}
          onClick={() => setPinned((value) => !value)}
          className="relative block h-[26rem] w-full cursor-pointer rounded-2xl outline-none focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-[#1b1730] md:h-[clamp(22rem,40vw,31rem)]"
        >
          <PageRoller
            image={site.image}
            flat={open}
            paused={paused}
            direction={index % 2 ? -1 : 1}
          />
        </button>
      </div>
      <figcaption className="mt-4 flex items-center justify-center gap-2 text-center text-lg font-bold">
        {title}
        {/^https?:\/\//.test(site.link) ? (
          <a
            href={site.link}
            target="_blank"
            rel="noreferrer"
            aria-label={`${lang === "ar" ? "زيارة" : "Visit"} ${title}`}
          >
            <ExternalLink className="h-4 w-4" />
          </a>
        ) : null}
      </figcaption>
    </figure>
  );
}

/** Website designs wrapped around turning rollers that share one axle. */
export function SitesScene({ content }: { content: SiteContent }) {
  const { t, lang } = useLanguage();
  const [paused, setPaused] = useState(false);
  const sites = content.sites.items.filter((site) => site.image);
  if (sites.length === 0) return null;

  return (
    <section id="sites" className="scroll-mt-20 bg-background px-2 py-8 md:px-4 md:py-12">
      <div className="relative overflow-hidden rounded-[2rem] bg-[#cdb9f5] py-10 text-[#1b1730] md:rounded-[3rem] md:py-12">
        <Reveal className="px-5 text-center">
          <h2 className="mb-2 text-3xl font-extrabold md:text-5xl">
            {t(content.sites.heading)}
            <span className="text-[#fff7ec]">.</span>
          </h2>
          <p className="text-lg">{t(content.sites.subheading)}</p>
        </Reveal>

        <div className="relative mt-6">
          <span
            aria-hidden
            className="absolute inset-x-0 top-[13rem] h-5 -translate-y-1/2 bg-[#1b1730] md:top-[clamp(11rem,20vw,15.5rem)]"
          />
          <div
            className={cn(
              "relative flex snap-x snap-mandatory gap-10 overflow-x-auto px-[15vw] pb-2 [scrollbar-width:none] md:mx-auto md:grid md:max-w-6xl md:gap-14 md:overflow-visible md:px-10 [&::-webkit-scrollbar]:hidden",
              sites.length === 1 && "md:max-w-md md:grid-cols-1",
              sites.length === 2 && "md:max-w-3xl md:grid-cols-2",
              sites.length > 2 && "md:grid-cols-3"
            )}
          >
            {sites.map((site, i) => (
              <SiteRoller key={i} site={site} index={i} paused={paused} />
            ))}
          </div>
        </div>

        <div className="mt-6 text-center motion-reduce:hidden">
          <button
            type="button"
            onClick={() => setPaused((value) => !value)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#1b1730] px-5 py-2 text-base font-bold text-[#fff7ec]"
          >
            {paused ? (
              <Play className="h-3.5 w-3.5 fill-current" />
            ) : (
              <Pause className="h-3.5 w-3.5 fill-current" />
            )}
            {paused
              ? lang === "ar" ? "تشغيل الحركة" : "Play motion"
              : lang === "ar" ? "إيقاف الحركة" : "Pause motion"}
          </button>
        </div>
      </div>
    </section>
  );
}
