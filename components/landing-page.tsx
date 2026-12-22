"use client";

import { ContactButtons } from "@/components/ui/contact-buttons";
import { Navbar } from "@/components/navbar";
import { Reveal } from "@/components/reveal";
import { HeroScene } from "@/components/scenes/hero-scene";
import { TrailScene } from "@/components/scenes/trail-scene";
import { SkillsScene } from "@/components/scenes/skills-scene";
import { CompareScene } from "@/components/scenes/compare-scene";
import { GalleryScene } from "@/components/scenes/gallery-scene";
import { ClientGameScene } from "@/components/scenes/client-game-scene";
import { SitesScene } from "@/components/scenes/sites-scene";
import { ReelsScene } from "@/components/scenes/reels-scene";
import { GameScene } from "@/components/scenes/game-scene";
import { useLanguage } from "@/lib/i18n";
import type { SiteContent } from "@/lib/content";

export function LandingPage({ content }: { content: SiteContent }) {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar content={content} />

      {/* Scroll-driven story: each scene pins to the screen and the
          scroll position drives its animation. */}
      <HeroScene content={content} />
      <TrailScene content={content} />
      <SkillsScene content={content} />
      <CompareScene content={content} />
      <GalleryScene content={content} />
      <ClientGameScene content={content} />
      <SitesScene content={content} />
      <ReelsScene content={content} />

      {/* Contact */}
      <section
        id="contact"
        className="relative scroll-mt-24 bg-gradient-to-b from-background via-navy to-blue pt-20 pb-16 md:pt-28 md:pb-20 text-white"
      >
        <div className="mx-auto max-w-3xl px-4 text-center">
          <Reveal>
            <h2 className="mb-4 text-3xl font-extrabold md:text-4xl">
              {t(content.contact.heading)}
              <span className="text-sky">.</span>
            </h2>
            <p className="mb-8 text-lg text-white/80">
              {t(content.contact.subheading)}
            </p>
          </Reveal>
          <Reveal delay={0.15}>
            <ContactButtons email={content.contact.email} socials={content.contact.socials} />
          </Reveal>
        </div>
      </section>

      <GameScene content={content} />

      {/* Footer */}
      <footer className="bg-navy py-6 text-center text-sm text-white/60 dark:bg-[#070a1c]">
        {t(content.footer.text)} · {new Date().getFullYear()}
      </footer>
    </div>
  );
}
