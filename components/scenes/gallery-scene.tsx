"use client";

import InteractiveBentoGallery from "@/components/ui/interactive-bento-gallery";
import { useLanguage } from "@/lib/i18n";
import { PROJECT_SIZES, isVideoUrl, type SiteContent } from "@/lib/content";

/** Tags that get a filter button once at least two works carry them. */
const FILTERS = [
  { tag: "Social Media", ar: "سوشيال ميديا", en: "Social media" },
  { tag: "Infographic", ar: "إنفوجرافيك", en: "Infographics" },
  { tag: "Story", ar: "ستوري", en: "Stories" },
];

/** Work tiles pop in large as they scroll into view, settle into their slots,
    then each draws its frame. */
export function GalleryScene({ content }: { content: SiteContent }) {
  const { t, lang } = useLanguage();

  return (
    <div
      id="projects"
      className="relative overflow-x-clip bg-background px-2 pt-16 pb-8"
    >
      <InteractiveBentoGallery
        title={t(content.projects.heading)}
        description={t(content.projects.subheading)}
        filters={FILTERS.filter(
          ({ tag }) => content.projects.items.filter((item) => item.tags.includes(tag)).length > 1
        ).map((filter) => ({ tag: filter.tag, label: lang === "ar" ? filter.ar : filter.en }))}
        allLabel={lang === "ar" ? "الكل" : "All"}
        moreLabel={lang === "ar" ? "عرض كل الأعمال" : "Show all work"}
        linkLabel={lang === "ar" ? "زيارة المشروع" : "Visit project"}
        mediaItems={content.projects.items.map((project, i) => {
          const size = PROJECT_SIZES[project.size] || PROJECT_SIZES.small;
          return {
            id: i + 1,
            type: isVideoUrl(project.image || "") ? "video" : "image",
            title: t(project.title),
            desc: t(project.description),
            url: project.image || "",
            columns: size.columns,
            ratio: project.ratio || size.ratio,
            link: project.link,
            tags: project.tags,
          };
        })}
      />
    </div>
  );
}
