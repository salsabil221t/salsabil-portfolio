"use client";

import { HoverIconList } from "@/components/ui/hover-icon-list";
import { SKILL_ICONS, skillIconKey } from "@/components/ui/skill-icons";
import { Reveal } from "@/components/reveal";
import { useLanguage } from "@/lib/i18n";
import type { SiteContent } from "@/lib/content";

/** Skills as a list of large names; pointing at one shows its icon. */
export function SkillsScene({ content }: { content: SiteContent }) {
  const { t } = useLanguage();
  const { skills } = content;

  return (
    <section
      id="skills"
      className="flex scroll-mt-16 flex-col items-center justify-center overflow-hidden bg-background px-6 py-12 md:py-20"
    >
      <Reveal>
        <h2 className="mb-6 md:mb-10 text-center text-3xl font-extrabold md:text-5xl">
          {t(skills.heading)}
          <span className="text-accent">.</span>
        </h2>
      </Reveal>
      <Reveal className="w-full max-w-5xl" delay={0.1}>
        <HoverIconList
          items={skills.items.map((skill, i) => ({
            label: t(skill.name),
            note: `${skill.level}%`,
            icon: SKILL_ICONS[skillIconKey(skill, i)].icon,
            image: skill.image,
          }))}
        />
      </Reveal>
    </section>
  );
}
