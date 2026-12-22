import {
  Brush,
  Camera,
  Circle,
  Clapperboard,
  CodeXml,
  Gem,
  Heart,
  Hexagon,
  LayoutDashboard,
  Lightbulb,
  Palette,
  PenTool,
  Rocket,
  Route,
  Shapes,
  Smartphone,
  Sparkles,
  Star,
  Triangle,
  Type,
  type LucideIcon,
} from "lucide-react";
import type { SkillItem } from "@/lib/content";

export const SKILL_ICONS: Record<string, { icon: LucideIcon; label: string }> = {
  layout: { icon: LayoutDashboard, label: "واجهة" },
  route: { icon: Route, label: "رحلة المستخدم" },
  code: { icon: CodeXml, label: "كود" },
  palette: { icon: Palette, label: "ألوان" },
  pen: { icon: PenTool, label: "قلم" },
  brush: { icon: Brush, label: "فرشاة" },
  type: { icon: Type, label: "خط" },
  shapes: { icon: Shapes, label: "أشكال" },
  phone: { icon: Smartphone, label: "موبايل" },
  camera: { icon: Camera, label: "كاميرا" },
  video: { icon: Clapperboard, label: "فيديو" },
  idea: { icon: Lightbulb, label: "فكرة" },
  rocket: { icon: Rocket, label: "صاروخ" },
  sparkles: { icon: Sparkles, label: "لمعة" },
  gem: { icon: Gem, label: "جوهرة" },
  heart: { icon: Heart, label: "قلب" },
  star: { icon: Star, label: "نجمة" },
  circle: { icon: Circle, label: "دائرة" },
  triangle: { icon: Triangle, label: "مثلث" },
  hexagon: { icon: Hexagon, label: "سداسي" },
};

/** Skills saved before shapes existed get one by their position. */
export function skillIconKey(skill: SkillItem, index: number): string {
  if (skill.icon && Object.hasOwn(SKILL_ICONS, skill.icon)) return skill.icon;
  const keys = Object.keys(SKILL_ICONS);
  return keys[index % keys.length];
}
