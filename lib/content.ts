export type Lang = "ar" | "en";

export type Localized = { ar: string; en: string };

export interface SkillItem {
  name: Localized;
  /** Key of SKILL_ICONS; missing on content saved before shapes existed. */
  icon?: string;
  /** Uploaded shape, used instead of the icon. */
  image?: string;
}

export type ProjectSize = "small" | "post" | "story" | "tall" | "wide" | "large";

export interface ProjectItem {
  title: Localized;
  description: Localized;
  tags: string[];
  link: string;
  /** Image URL, or a .mp4/.webm URL for video tiles. */
  image: string;
  size: ProjectSize;
  /** Width ÷ height of the file. Only avoids a jump before it loads; the
      loaded file's own size always wins. */
  ratio?: number;
}

/** Columns each size takes, and its shape until the file itself has loaded
    (tiles then follow the file, so nothing is cropped). */
export const PROJECT_SIZES: Record<
  ProjectSize,
  { columns: 1 | 2; ratio: number }
> = {
  small: { columns: 1, ratio: 1 },
  post: { columns: 1, ratio: 4 / 5 },
  story: { columns: 1, ratio: 9 / 16 },
  tall: { columns: 1, ratio: 2 / 3 },
  wide: { columns: 2, ratio: 16 / 9 },
  large: { columns: 2, ratio: 4 / 3 },
};

export function isVideoUrl(url: string): boolean {
  return /\.(mp4|webm|mov)(\?|#|$)/i.test(url);
}

export interface SiteShowcaseItem {
  title: Localized;
  /** Full-page screenshot; it scrolls inside a browser window. */
  image: string;
  /** Live address, optional. */
  link: string;
}

export interface ReelItem {
  title: Localized;
  /** Direct .mp4/.webm file, or an Instagram, YouTube or Google Drive link. */
  video: string;
  /** Cover shown until the reel plays. */
  poster: string;
}

/** Player address for reels hosted elsewhere; null for a direct video file. */
export function reelEmbedUrl(video: string): string | null {
  let url: URL;
  try {
    url = new URL(video);
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^(www|m)\./, "");
  const path = url.pathname;
  if (host === "instagram.com") {
    const id = path.match(/\/(?:reels?|p|tv)\/([\w-]+)/)?.[1];
    return id ? `https://www.instagram.com/reel/${id}/embed/` : null;
  }
  if (host === "youtube.com" || host === "youtu.be") {
    const id =
      host === "youtu.be"
        ? path.match(/^\/([\w-]+)/)?.[1]
        : (path.match(/\/(?:shorts|embed)\/([\w-]+)/)?.[1] ??
          url.searchParams.get("v")?.match(/^[\w-]+$/)?.[0]);
    return id
      ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1`
      : null;
  }
  if (host === "drive.google.com") {
    const id = path.match(/\/file\/d\/([\w-]+)/)?.[1];
    return id ? `https://drive.google.com/file/d/${id}/preview` : null;
  }
  return null;
}

export interface SocialLink {
  label: string;
  url: string;
}

export interface SiteImage {
  url: string;
  alt: Localized;
}

export interface HeroGallery {
  images: SiteImage[];
  /** Drift speed in px/s. */
  speed: number;
  /** Size of the squares images break into, in px. */
  cellSize: number;
  /** How far loose squares fly, in px. */
  scatter: number;
}

/** Sentence section after the hero: images fall out of the pointer. */
export interface TrailSection {
  /** Wrap words in *asterisks* to frame them. */
  sentence: Localized;
  images: SiteImage[];
  /** Image width in px. */
  size: number;
  /** Pointer travel between two images, in px. */
  spacing: number;
  /** Fall acceleration in px/s². */
  gravity: number;
}

export interface SiteContent {
  siteName: Localized;
  hero: {
    greeting: Localized;
    name: Localized;
    tagline: Localized;
    ctaPrimary: Localized;
    ctaSecondary: Localized;
    gallery: HeroGallery;
  };
  trail: TrailSection;
  skills: {
    heading: Localized;
    items: SkillItem[];
  };
  /** Before/after tablet, shown ahead of the projects. */
  compare: {
    heading: Localized;
    subheading: Localized;
    before: Localized;
    after: Localized;
  };
  projects: {
    heading: Localized;
    subheading: Localized;
    items: ProjectItem[];
  };
  /** Website designs; the section is hidden while there are none. */
  sites: {
    heading: Localized;
    subheading: Localized;
    items: SiteShowcaseItem[];
  };
  /** Vertical videos; the section is hidden while there are none. */
  reels: {
    heading: Localized;
    subheading: Localized;
    items: ReelItem[];
  };
  contact: {
    heading: Localized;
    subheading: Localized;
    email: string;
    socials: SocialLink[];
  };
  /** Client-revisions game, right after the projects. */
  clientGame: {
    enabled: boolean;
    heading: Localized;
    subheading: Localized;
  };
  /** Small game that closes the page. */
  game: {
    enabled: boolean;
    heading: Localized;
    subheading: Localized;
  };
  footer: {
    text: Localized;
  };
}

export const defaultContent: SiteContent = {
  siteName: { ar: "سلسبيل", en: "Salsabil" },
  hero: {
    greeting: { ar: "أهلًا، أنا", en: "Hi, I'm" },
    name: { ar: "سلسبيل", en: "Salsabil" },
    tagline: {
      ar: "أصمّم واجهات وهويات وحملات توصل الفكرة بوضوح وتبقى في الذاكرة",
      en: "I design interfaces, brands and campaigns that make ideas clear and hard to forget",
    },
    ctaPrimary: { ar: "مشاهدة أعمالي", en: "View my work" },
    ctaSecondary: { ar: "للتواصل معي", en: "Get in touch" },
    gallery: {
      images: [
        {
          url: "/work/hero-twinkle.webp",
          alt: { ar: "إعلان عطر توينكل", en: "Twinkle perfume ad" },
        },
        {
          url: "/work/hero-season.webp",
          alt: { ar: "كاروسيل مبيعات الموسم لوكالة إتقان", en: "Season sales carousel for Etqan agency" },
        },
        {
          url: "/work/hero-chess.webp",
          alt: { ar: "إعلان لينكدإن ريكروتر", en: "LinkedIn Recruiter ad" },
        },
        {
          url: "/work/hero-typewriter.webp",
          alt: { ar: "كاروسيل قانوني", en: "Legal content carousel" },
        },
        {
          url: "/work/hero-adobe.webp",
          alt: { ar: "إعلان أدوبي لعروض نوفمبر الأبيض", en: "Adobe ad for White November" },
        },
        {
          url: "/work/hero-etqan.webp",
          alt: { ar: "كاروسيل تعريفي لوكالة إتقان", en: "Intro carousel for Etqan agency" },
        },
      ],
      speed: 40,
      cellSize: 12,
      scatter: 140,
    },
  },
  trail: {
    sentence: {
      ar: "وراء كل *تصميم* فكرة تستحق أن تُرى",
      en: "Behind every *design* is an idea worth seeing",
    },
    images: [
      "clock",
      "maze",
      "gemini",
      "rosa",
      "hackathon",
      "glass",
      "burberry",
    ].map((name) => ({
      url: `/work/trail-${name}.webp`,
      alt: { ar: "", en: "" },
    })),
    size: 150,
    spacing: 90,
    gravity: 2600,
  },
  skills: {
    heading: { ar: "مهاراتي", en: "My skills" },
    items: [
      { name: { ar: "تصميم سوشيال ميديا", en: "Social media design" }, icon: "phone" },
      { name: { ar: "موشن وريلز", en: "Motion & reels" }, icon: "video" },
      { name: { ar: "تصميم واجهات", en: "UI design" }, icon: "layout" },
      { name: { ar: "الهوية البصرية", en: "Branding" }, icon: "palette" },
      { name: { ar: "تجربة المستخدم", en: "UX" }, icon: "route" },
      { name: { ar: "تطوير الويب", en: "Web development" }, icon: "code" },
    ],
  },
  compare: {
    heading: { ar: "قبل وبعد", en: "Before & after" },
    subheading: {
      ar: "الصفحة نفسها بتصميم أفضل، والفرق يظهر بالسحب",
      en: "The same page, better designed. Drag to see the difference",
    },
    before: { ar: "قبل", en: "Before" },
    after: { ar: "بعد", en: "After" },
  },
  projects: {
    heading: { ar: "أعمالي", en: "My work" },
    subheading: {
      ar: "مختارات من الحملات والمنشورات والإنفوجرافيك. ضغطة على أي عمل تعرضه كاملًا",
      en: "A selection of campaigns, posts and infographics. Click any piece to see it in full",
    },
    items: [
      {
        title: { ar: "إتقان — تعرف تلعب شطرنج؟", en: "Etqan — Can you play chess?" },
        description: {
          ar: "قطعة شطرنج خضراء من خلال عدسة، تعبّر عن استراتيجية العلامات التجارية.",
          en: "A green chess piece through a lens, about brand strategy.",
        },
        tags: ["Social Media", "Etqan"],
        link: "#",
        image: "/work/etqan-chess.webp",
        size: "post",
        ratio: 1080 / 1440,
      },
      {
        title: { ar: "إتقان في الثمانينات", en: "Etqan in the eighties" },
        description: {
          ar: "مشهد ريترو يتخيّل الوكالة قبل عقود.",
          en: "A retro scene imagining the agency decades ago.",
        },
        tags: ["Social Media", "Etqan"],
        link: "#",
        image: "/work/etqan-eighties.webp",
        size: "post",
        ratio: 1080 / 1440,
      },
      {
        title: { ar: "إتقان — وش يخلي فكرة تعلق؟", en: "Etqan — What makes an idea stick?" },
        description: {
          ar: "عنوان ثلاثي الأبعاد عالق في خيوط عنكبوت، تمامًا كالفكرة التي لا تُنسى.",
          en: "3D lettering caught in a spider web, like an idea you can't shake off.",
        },
        tags: ["Social Media", "Etqan"],
        link: "#",
        image: "/work/etqan-web.webp",
        size: "post",
        ratio: 1080 / 1440,
      },
      {
        title: { ar: "إتقان — قالوا لا", en: "Etqan — They said no" },
        description: {
          ar: "أفكار لم يُكشف عنها بعد، تحت غطاء أخضر.",
          en: "Ideas yet to be revealed, under a green cloth.",
        },
        tags: ["Social Media", "Etqan"],
        link: "#",
        image: "/work/etqan-cover.webp",
        size: "post",
        ratio: 1080 / 1440,
      },
      {
        title: { ar: "نورق — متجرك أول لقاء", en: "Nawraq — Your store is the first meeting" },
        description: {
          ar: "المتجر الإلكتروني في صورة واجهة محل وقت الغروب.",
          en: "An online store shown as a shopfront at dusk.",
        },
        tags: ["Social Media", "Nawraq"],
        link: "#",
        image: "/work/nawraq-store.webp",
        size: "post",
        ratio: 1080 / 1440,
      },
      {
        title: { ar: "نورق — لذة القهوة", en: "Nawraq — The joy of coffee" },
        description: {
          ar: "كوب قهوة ومفكرة بدرجات الأزرق الداكن.",
          en: "A mug and a planner in deep blue.",
        },
        tags: ["Social Media", "Nawraq"],
        link: "#",
        image: "/work/nawraq-coffee.webp",
        size: "post",
        ratio: 1080 / 1440,
      },
      {
        title: { ar: "نورق — بعد 10 سنين", en: "Nawraq — Ten years from now" },
        description: {
          ar: "فكرة صغيرة ترى مستقبلها في المرآة.",
          en: "A small idea seeing its future in a mirror.",
        },
        tags: ["Social Media", "Nawraq"],
        link: "#",
        image: "/work/nawraq-mirror.webp",
        size: "post",
        ratio: 1080 / 1440,
      },
      {
        title: { ar: "نورق — بطاقة ملفتة", en: "Nawraq — A card that stands out" },
        description: {
          ar: "بطاقات أعمال بخامات مختلفة وإضاءة برتقالية.",
          en: "Business cards in different finishes under orange light.",
        },
        tags: ["Social Media", "Nawraq"],
        link: "#",
        image: "/work/nawraq-card.webp",
        size: "post",
        ratio: 1080 / 1440,
      },
      {
        title: { ar: "نورق — ضايعة", en: "Nawraq — Lost" },
        description: {
          ar: "ممر حلزوني مزدحم بالمهام، والمفكرة هي المخرج.",
          en: "A spiral crowded with tasks, and a planner as the way out.",
        },
        tags: ["Social Media", "Nawraq"],
        link: "#",
        image: "/work/nawraq-spiral.webp",
        size: "post",
        ratio: 1080 / 1440,
      },
      {
        title: { ar: "نورق — مشروعك للحين فكرة؟", en: "Nawraq — Is your project still an idea?" },
        description: {
          ar: "متجر صغير مضيء داخل صندوق زجاجي.",
          en: "A tiny glowing shop inside a glass box.",
        },
        tags: ["Social Media", "Nawraq"],
        link: "#",
        image: "/work/nawraq-idea.webp",
        size: "post",
        ratio: 1080 / 1440,
      },
      {
        title: { ar: "نورق — العودة للمدارس", en: "Nawraq — Back to school" },
        description: {
          ar: "إعلان مفكرة بأسلوب خبر عاجل في صحيفة.",
          en: "A planner ad styled as breaking news.",
        },
        tags: ["Social Media", "Nawraq"],
        link: "#",
        image: "/work/nawraq-school.webp",
        size: "post",
        ratio: 1080 / 1440,
      },
      {
        title: { ar: "نورق — ما لقيت اللي يناسبني", en: "Nawraq — Nothing suits me" },
        description: {
          ar: "باب مضيء وسط أوراق ملاحظات متطايرة.",
          en: "A glowing doorway among flying notes.",
        },
        tags: ["Social Media", "Nawraq"],
        link: "#",
        image: "/work/nawraq-notes.webp",
        size: "post",
        ratio: 1080 / 1440,
      },
      {
        title: { ar: "نيار — لحظات لا تُنسى", en: "Naiar — Unforgettable moments" },
        description: {
          ar: "إعلان عطر على رصيف خشبي وقت الغروب.",
          en: "Perfume ad on a wooden pier at sunset.",
        },
        tags: ["Social Media", "Perfume"],
        link: "#",
        image: "/work/naiar-sea.webp",
        size: "post",
        ratio: 1080 / 1440,
      },
      {
        title: { ar: "نيار — أثر يدوم", en: "Naiar — A lasting trace" },
        description: {
          ar: "إعلان عطر بأجواء ليلية وإضاءة زرقاء.",
          en: "Perfume ad with a night mood and blue light.",
        },
        tags: ["Social Media", "Perfume"],
        link: "#",
        image: "/work/naiar-night.webp",
        size: "post",
        ratio: 1080 / 1350,
      },
      {
        title: { ar: "نيار — انتعاش الصيف", en: "Naiar — Summer freshness" },
        description: {
          ar: "إعلان عطر صيفي بانتعاش البرتقال والماء.",
          en: "A summer perfume ad, fresh with orange and water.",
        },
        tags: ["Social Media", "Perfume"],
        link: "#",
        image: "/work/naiar-summer.webp",
        size: "post",
        ratio: 1080 / 1350,
      },
      {
        title: { ar: "نيار — أنوثة ناعمة", en: "Naiar — Soft femininity" },
        description: {
          ar: "إعلان عطر نسائي مع زهرة أوركيد بيضاء.",
          en: "Feminine perfume ad with a white orchid.",
        },
        tags: ["Social Media", "Perfume"],
        link: "#",
        image: "/work/naiar-orchid.webp",
        size: "post",
        ratio: 1080 / 1350,
      },
      {
        title: { ar: "حملة اليوم الوطني 95", en: "Saudi National Day 95 campaign" },
        description: {
          ar: "حملة عروض اليوم الوطني السعودي لمنصة Linkin.sa.",
          en: "Saudi National Day offers campaign for Linkin.sa.",
        },
        tags: ["Campaign"],
        link: "#",
        image: "/work/national-day.webp",
        size: "large",
        ratio: 1200 / 642,
      },
      {
        title: { ar: "ستوري رمضان لإتقان", en: "Ramadan story for Etqan" },
        description: {
          ar: "ستوري رمضاني بأجواء دافئة لوكالة إتقان.",
          en: "A warm Ramadan story for Etqan agency.",
        },
        tags: ["Story"],
        link: "#",
        image: "/work/story-ramadan.webp",
        size: "story",
        ratio: 1080 / 1920,
      },
      {
        title: { ar: "تطور صحائف الدعوى", en: "How lawsuit filings evolved" },
        description: {
          ar: "إنفوجرافيك يقارن صحائف الدعوى قبل التطوير وبعده.",
          en: "Before-and-after infographic on lawsuit filings.",
        },
        tags: ["Infographic"],
        link: "#",
        image: "/work/info-lawsuits.webp",
        size: "tall",
        ratio: 1200 / 1695,
      },
      {
        title: { ar: "عرض Rubify التقديمي", en: "Rubify presentation" },
        description: {
          ar: "عرض تقديمي بألوان جريئة وأشكال سائلة.",
          en: "Presentation with bold colours and liquid shapes.",
        },
        tags: ["Presentation"],
        link: "#",
        image: "/work/rubify.webp",
        size: "small",
        ratio: 1024 / 791,
      },
      {
        title: { ar: "نيار — لا تبحث عن الانتباه", en: "Naiar — Don't seek attention" },
        description: {
          ar: "إعلان عطر بأجواء رياضية في ملعب تنس.",
          en: "Perfume ad with a sporty tennis-court mood.",
        },
        tags: ["Social Media", "Perfume"],
        link: "#",
        image: "/work/naiar-tennis.webp",
        size: "post",
        ratio: 1080 / 1429,
      },
      {
        title: { ar: "نيار — فوحان يجذب الانتباه", en: "Naiar — A scent that turns heads" },
        description: {
          ar: "إعلان عطر وسط شجر البرتقال.",
          en: "Perfume ad among orange trees.",
        },
        tags: ["Social Media", "Perfume"],
        link: "#",
        image: "/work/naiar-oranges.webp",
        size: "post",
        ratio: 1080 / 1429,
      },
      {
        title: { ar: "نيار — لو ما انبهروا كلميني", en: "Naiar — If they're not impressed, call me" },
        description: {
          ar: "إعلان بفكرة جريئة يجمع عطور نيار في مشهد واحد.",
          en: "A bold concept ad bringing Naiar's perfumes into one scene.",
        },
        tags: ["Social Media", "Perfume"],
        link: "#",
        image: "/work/naiar-mask.webp",
        size: "post",
        ratio: 1080 / 1429,
      },
      {
        title: { ar: "Linkin.sa بالأرقام", en: "Linkin.sa in numbers" },
        description: {
          ar: "إنفوجرافيك يعرض أبرز أرقام المنصة.",
          en: "Infographic presenting the platform's numbers.",
        },
        tags: ["Infographic"],
        link: "#",
        image: "/work/info-linkin.webp",
        size: "tall",
        ratio: 1200 / 1810,
      },
      {
        title: { ar: "قوالب هاكاثونات", en: "Hackathonat templates" },
        description: {
          ar: "قوالب سوشيال ميديا بأشكال هندسية وألوان جريئة.",
          en: "Social media templates with geometric shapes and strong colours.",
        },
        tags: ["Templates", "Social Media"],
        link: "#",
        image: "/work/hackathon.webp",
        size: "wide",
        ratio: 1200 / 675,
      },
      {
        title: { ar: "التقاضي الإلكتروني", en: "Electronic litigation" },
        description: {
          ar: "إنفوجرافيك يلخّص خدمة التقاضي الإلكتروني بالأرقام.",
          en: "Infographic summing up the e-litigation service in numbers.",
        },
        tags: ["Infographic"],
        link: "#",
        image: "/work/info-court.webp",
        size: "tall",
        ratio: 1200 / 1695,
      },
      {
        title: { ar: "عطور Twinkle", en: "Twinkle perfumes" },
        description: {
          ar: "تصميم إعلاني لعطر، بإضاءة دافئة وأجواء فاخرة.",
          en: "Perfume ad with warm light and a luxurious mood.",
        },
        tags: ["Social Media", "Ad"],
        link: "#",
        image: "/work/twinkle.webp",
        size: "post",
        ratio: 1080 / 1350,
      },
      {
        title: { ar: "ستوري يوم التأسيس", en: "Founding Day story" },
        description: {
          ar: "ستوري عروض يوم التأسيس لمنصة Linkin.sa.",
          en: "Founding Day offers story for Linkin.sa.",
        },
        tags: ["Story"],
        link: "#",
        image: "/work/story-founding.webp",
        size: "story",
        ratio: 1080 / 1920,
      },
      {
        title: { ar: "الغازات الصناعية", en: "Industrial gases" },
        description: {
          ar: "إنفوجرافيك يبسّط استخدام كل غاز صناعي.",
          en: "Infographic explaining what each industrial gas does.",
        },
        tags: ["Infographic"],
        link: "#",
        image: "/work/info-gases.webp",
        size: "tall",
        ratio: 736 / 1110,
      },
      {
        title: { ar: "مركز المصالحة", en: "Mediation centre" },
        description: {
          ar: "إنفوجرافيك يعرّف بمركز المصالحة وأبرز أرقامه.",
          en: "Infographic introducing the mediation centre and its numbers.",
        },
        tags: ["Infographic"],
        link: "#",
        image: "/work/info-mediation.webp",
        size: "tall",
        ratio: 1200 / 1695,
      },
    ],
  },
  sites: {
    heading: { ar: "واجهات مواقع", en: "Websites" },
    subheading: {
      ar: "واجهات صمّمتها لمشاريع مختلفة. ضغطة تفرد الصفحة، والسحب يتنقّل داخلها",
      en: "Interfaces I designed for different projects. Click to unroll a page, drag to move through it",
    },
    items: [
      {
        title: { ar: "بيت القهوة — متجر أدوات القهوة", en: "Bayt Al-Qahwa — Coffee gear store" },
        image: "/sites/coffee.webp",
        link: "",
      },
      {
        title: { ar: "سالي ديزاين — تصاميم تخرج مخصصة", en: "Saly Design — Custom graduation wear" },
        image: "/sites/saly.webp",
        link: "",
      },
      {
        title: { ar: "بيت الأليف — لوازم الحيوانات الأليفة", en: "Bayt Al-Aleef — Pet supplies store" },
        image: "/sites/pets.webp",
        link: "",
      },
    ],
  },
  reels: {
    heading: { ar: "ريلز", en: "Reels" },
    subheading: {
      ar: "قصص قصيرة متحركة، تعمل بالصوت بضغطة واحدة",
      en: "Short stories in motion. Press any one to play it with sound",
    },
    items: [
      {
        title: { ar: "عيد ميلاد بالصلصال", en: "Claymation birthday" },
        video: "/reels/birthday.mp4",
        poster: "/reels/birthday.webp",
      },
      {
        title: { ar: "مش كله بيتفتّح في نفس الوقت", en: "Not everything blooms at once" },
        video: "/reels/bloom.mp4",
        poster: "/reels/bloom.webp",
      },
      {
        title: { ar: "البالونات والأحلام", en: "Balloons and dreams" },
        video: "/reels/balloons.mp4",
        poster: "/reels/balloons.webp",
      },
      {
        title: { ar: "بيت أبو فهد", en: "Beit Abu Fahad" },
        video: "/reels/abu-fahad.mp4",
        poster: "/reels/abu-fahad.webp",
      },
      {
        title: { ar: "بيت بنصف السعر", en: "The half-price house" },
        video: "/reels/half-price-house.mp4",
        poster: "/reels/half-price-house.webp",
      },
    ],
  },
  contact: {
    heading: { ar: "للتواصل معي", en: "Get in touch" },
    subheading: {
      ar: "فكرة جديدة أو مشروع يحتاج إلى تصميم؟ رسالة واحدة تكفي لنبدأ.",
      en: "A new idea, or a project that needs design? One message is enough to start.",
    },
    email: "salsabilomran910@gmail.com",
    socials: [
      { label: "Instagram", url: "https://www.instagram.com/salsabil_creates/" },
      { label: "Behance", url: "https://www.behance.net/salsabilomran" },
      { label: "Facebook", url: "https://www.facebook.com/1415726474950673" },
    ],
  },
  clientGame: {
    enabled: true,
    heading: { ar: "العميل عايز تعديل", en: "One more revision" },
    subheading: {
      ar: "ضغطة على الجزء المطلوب في التصميم، قبل أن ينفد صبر العميل",
      en: "Press the part the client is asking about, before their patience runs out",
    },
  },
  game: {
    enabled: true,
    heading: { ar: "محاذاة بالمللي", en: "Stack it pixel-perfect" },
    subheading: {
      ar: "استراحة قصيرة: ضغطة في اللحظة المناسبة تضع كل قطعة فوق الأخرى بدقة",
      en: "A short break: press at the right moment to line each block up with the one below",
    },
  },
  footer: {
    text: {
      ar: "صُنع بحب © سلسبيل",
      en: "Made with love © Salsabil",
    },
  },
};
