"use client";

import { useEffect, type RefObject } from "react";
import { useMotionValue, type MotionValue } from "framer-motion";

/**
 * Scroll progress (0→1) of a pinned scene: 0 when the wrapper's top hits the
 * viewport top, 1 when its bottom reaches the viewport bottom. Measured live
 * from getBoundingClientRect, so it never goes stale the way useScroll's
 * cached target measurements can.
 *
 * `lead` starts the progress earlier, while the scene is still scrolling in:
 * 0.6 means its top is 60% of a screen below the viewport top.
 * `tail` ends it later in the same way, while the scene is scrolling out.
 */
export function useSceneProgress(
  ref: RefObject<HTMLElement | null>,
  lead = 0,
  tail = 0
): MotionValue<number> {
  const progress = useMotionValue(0);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const early = lead * window.innerHeight;
      const total = el.offsetHeight - window.innerHeight * (1 - tail) + early;
      const p = total > 0 ? (early - rect.top) / total : 0;
      progress.set(Math.min(1, Math.max(0, p)));
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [ref, progress, lead, tail]);

  return progress;
}

/**
 * 0→1 while an element's top rises from the bottom of the viewport through
 * `distance` of a screen; `delay` (also in screens) starts it later.
 */
export function useEnterProgress(
  ref: RefObject<HTMLElement | null>,
  distance: number,
  delay = 0
): MotionValue<number> {
  const progress = useMotionValue(0);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const risen = 1 - delay - el.getBoundingClientRect().top / window.innerHeight;
      progress.set(Math.min(1, Math.max(0, risen / distance)));
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    // a tile can also move because the ones above it changed height
    const resize = new ResizeObserver(schedule);
    resize.observe(document.body);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      resize.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [ref, progress, distance, delay]);

  return progress;
}
