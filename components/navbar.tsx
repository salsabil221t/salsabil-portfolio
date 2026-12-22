"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Menu, Settings, X } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { ThemeToggle } from "@/components/theme-toggle";
import { LanguageToggle } from "@/components/language-toggle";
import { HeaderFace } from "@/components/ui/header-face";
import type { SiteContent } from "@/lib/content";

const INK = "#1b1730";
const SHAPES = {
  circle: "circle(50%)",
  square: "inset(6% round 22%)",
  triangle: "polygon(50% 4%, 100% 94%, 0 94%)",
  window: "inset(16% 0 round 18%)",
  diamond: "polygon(50% 0, 100% 50%, 50% 100%, 0 50%)",
};

/** Link marker; turns dark and spins while its link is highlighted. */
function Marker({ shape, color, on }: { shape: keyof typeof SHAPES; color: string; on: boolean }) {
  return (
    <span
      aria-hidden
      style={{ clipPath: SHAPES[shape], backgroundColor: on ? INK : color }}
      className={`h-3 w-3 shrink-0 transition-all duration-500 motion-reduce:transition-none ${on ? "rotate-[360deg]" : ""}`}
    />
  );
}

/** Floating capsule header with a highlight that slides between the links and
    rests on the section being read. */
export function Navbar({ content }: { content: SiteContent }) {
  const { t, lang } = useLanguage();
  const [active, setActive] = useState("");
  const [hovered, setHovered] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const reducedMotion = useReducedMotion();

  const links = [
    { id: "skills", label: t(content.skills.heading), shape: "circle", color: "#f599c6" },
    { id: "projects", label: t(content.projects.heading), shape: "square", color: "#ffea88" },
    ...(content.sites.items.some((site) => site.image)
      ? ([{ id: "sites", label: t(content.sites.heading), shape: "window", color: "#cdb9f5" }] as const)
      : []),
    ...(content.reels.items.some((reel) => reel.video)
      ? ([{ id: "reels", label: t(content.reels.heading), shape: "diamond", color: "#a9c4e8" }] as const)
      : []),
    { id: "contact", label: t(content.contact.heading), shape: "triangle", color: "#7dccad" },
  ] as const;

  // The section crossing the middle of the screen is the active one.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const { id } = entry.target;
          if (entry.isIntersecting) setActive(id);
          else setActive((current) => (current === id ? "" : current));
        }
      },
      { rootMargin: "-50% 0px -50% 0px" }
    );
    for (const id of ["skills", "projects", "sites", "reels", "contact"]) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const highlighted = hovered ?? active;
  const iconButton =
    "h-9 w-9 items-center justify-center rounded-full text-foreground transition-colors hover:bg-foreground/10";

  return (
    <motion.nav
      layoutRoot
      initial={reducedMotion ? false : { y: -80 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", stiffness: 200, damping: 20 }}
      className="fixed inset-x-3 top-2 z-50 mx-auto max-w-4xl"
    >
      <div className="flex h-14 items-center justify-between gap-2 rounded-full border border-foreground/10! bg-card/80 px-2 shadow-lg shadow-black/10 backdrop-blur-xl">
        <Link
          href="#home"
          className="group flex items-center gap-2.5 rounded-full pe-3 text-xl font-extrabold text-foreground"
        >
          <HeaderFace className="h-10 w-10 transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110" />
          {t(content.siteName)}
        </Link>

        <div className="hidden items-center md:flex" onPointerLeave={() => setHovered(null)}>
          {links.map((link) => {
            const on = highlighted === link.id;
            return (
              <a
                key={link.id}
                href={`#${link.id}`}
                aria-current={active === link.id ? "location" : undefined}
                onPointerEnter={() => setHovered(link.id)}
                onFocus={() => setHovered(link.id)}
                onBlur={() => setHovered(null)}
                style={{ color: on ? INK : undefined }}
                className="relative flex items-center gap-2 whitespace-nowrap rounded-full px-2 py-2 text-sm lg:px-4 lg:text-base font-bold text-foreground outline-none transition-colors"
              >
                {on ? (
                  <motion.span
                    layoutId="nav-highlight"
                    initial={false}
                    animate={{ backgroundColor: link.color }}
                    transition={
                      reducedMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 380, damping: 28 }
                    }
                    style={{ borderRadius: 999 }}
                    className="absolute inset-0"
                  />
                ) : null}
                <span className="relative flex items-center gap-2">
                  <Marker shape={link.shape} color={link.color} on={on} />
                  {link.label}
                </span>
              </a>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          <LanguageToggle />
          <ThemeToggle />
          <Link
            href="/admin"
            aria-label={lang === "ar" ? "لوحة التحكم" : "Dashboard"}
            title={lang === "ar" ? "لوحة التحكم" : "Dashboard"}
            className={`hidden md:inline-flex ${iconButton}`}
          >
            <Settings className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={lang === "ar" ? "القائمة" : "Menu"}
            className={`inline-flex md:hidden ${iconButton}`}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.96 }}
            transition={{ duration: reducedMotion ? 0 : 0.18 }}
            className="mt-2 flex flex-col gap-2 rounded-[1.75rem] border border-foreground/10! bg-card p-3 shadow-xl md:hidden"
          >
            {links.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={() => setOpen(false)}
                style={{ backgroundColor: link.color, color: INK }}
                className="flex items-center gap-3 rounded-2xl px-5 py-3.5 text-xl font-extrabold"
              >
                <Marker shape={link.shape} color={link.color} on />
                {link.label}
              </a>
            ))}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.nav>
  );
}
