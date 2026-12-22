"use client";

import { useEffect, useMemo, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface GravityTrailProps {
  images: { url: string; alt: string }[];
  /** Image width in px. */
  size?: number;
  /** Pointer travel between two images, in px. */
  spacing?: number;
  /** Fall acceleration in px/s². */
  gravity?: number;
  children: React.ReactNode;
  className?: string;
}

/** Share of the pointer's speed handed to each image. */
const THROW = 0.35;
const LIFT = 260;
const SPIN = 260;
const MAX_SPEED = 1400;
const MAX_ITEMS = 20;
const POP_SECONDS = 0.16;

interface Item {
  el: HTMLImageElement;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  spin: number;
  age: number;
}

const clampSpeed = (v: number) => Math.max(-MAX_SPEED, Math.min(MAX_SPEED, v));

/**
 * Images drop from the pointer as it crosses the area, flung with its speed,
 * then fall out of the bottom. With reduced motion they sit in a still row
 * under the content instead.
 */
export function GravityTrail({
  images,
  size = 150,
  spacing = 90,
  gravity = 2600,
  children,
  className,
}: GravityTrailProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  const urlKey = JSON.stringify(images.map((image) => image.url));
  const urls = useMemo(() => JSON.parse(urlKey) as string[], [urlKey]);

  useEffect(() => {
    const root = rootRef.current;
    const layer = layerRef.current;
    if (reducedMotion || !root || !layer || urls.length === 0) return;

    const templates = urls.map((url) => {
      const img = new Image();
      img.src = url;
      img.alt = "";
      img.draggable = false;
      img.className =
        "absolute left-0 top-0 rounded-2xl object-cover shadow-2xl will-change-transform";
      return img;
    });

    let items: Item[] = [];
    let next = 0;
    let frame = 0;
    let last = 0;
    let pointer: { x: number; y: number; time: number } | null = null;
    let travelled = 0;
    let vx = 0;
    let vy = 0;

    const step = (now: number) => {
      const dt = Math.min(0.04, last ? (now - last) / 1000 : 0);
      last = now;
      const floor = root.clientHeight + size * 1.5;
      items = items.filter((item) => {
        item.age += dt;
        item.vy += gravity * dt;
        item.x += item.vx * dt;
        item.y += item.vy * dt;
        item.angle += item.spin * dt;
        if (item.y > floor) {
          item.el.remove();
          return false;
        }
        const scale = 0.3 + 0.7 * Math.min(1, item.age / POP_SECONDS);
        item.el.style.transform = `translate(${item.x}px, ${item.y}px) translate(-50%, -50%) rotate(${item.angle}deg) scale(${scale})`;
        return true;
      });
      frame = items.length ? requestAnimationFrame(step) : 0;
      if (!frame) last = 0;
    };

    const drop = (x: number, y: number) => {
      // skip images that are still loading or failed to load
      let template: HTMLImageElement | undefined;
      for (let tries = 0; tries < templates.length && !template; tries++) {
        const candidate = templates[next++ % templates.length];
        if (candidate.complete && candidate.naturalWidth) template = candidate;
      }
      if (!template) return;

      const el = template.cloneNode() as HTMLImageElement;
      const width = Math.min(size, root.clientWidth * 0.34);
      el.style.width = `${width}px`;
      el.style.height = `${width * 1.2}px`;
      el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(0.3)`;
      layer.appendChild(el);
      items.push({
        el,
        x,
        y,
        vx: clampSpeed(vx * THROW),
        vy: clampSpeed(vy * THROW) - LIFT,
        angle: (Math.random() - 0.5) * 24,
        spin: (Math.random() - 0.5) * SPIN,
        age: 0,
      });
      if (items.length > MAX_ITEMS) items.shift()?.el.remove();
      if (!frame) frame = requestAnimationFrame(step);
    };

    const locate = (event: PointerEvent) => {
      const rect = root.getBoundingClientRect();
      return {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
        time: event.timeStamp,
      };
    };
    const onMove = (event: PointerEvent) => {
      const point = locate(event);
      if (pointer) {
        const dx = point.x - pointer.x;
        const dy = point.y - pointer.y;
        const elapsed = Math.max(4, point.time - pointer.time) / 1000;
        vx = vx * 0.5 + (dx / elapsed) * 0.5;
        vy = vy * 0.5 + (dy / elapsed) * 0.5;
        travelled += Math.hypot(dx, dy);
        if (travelled >= spacing) {
          travelled = 0;
          drop(point.x, point.y);
        }
      }
      pointer = point;
    };
    const onDown = (event: PointerEvent) => {
      const point = locate(event);
      vx = 0;
      vy = 0;
      pointer = point;
      drop(point.x, point.y);
    };
    const onLeave = () => {
      pointer = null;
      travelled = 0;
      vx = 0;
      vy = 0;
    };
    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerdown", onDown);
    root.addEventListener("pointerleave", onLeave);
    root.addEventListener("pointercancel", onLeave);

    return () => {
      cancelAnimationFrame(frame);
      items.forEach((item) => item.el.remove());
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerdown", onDown);
      root.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("pointercancel", onLeave);
    };
  }, [urls, size, spacing, gravity, reducedMotion]);

  return (
    <div
      ref={rootRef}
      className={cn("relative touch-pan-y overflow-hidden", className)}
    >
      {children}
      {reducedMotion ? (
        <div className="mt-10 flex flex-wrap justify-center gap-4 px-4">
          {images.map((image, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={i}
              src={image.url}
              alt={image.alt}
              className="h-32 w-28 rounded-2xl object-cover"
            />
          ))}
        </div>
      ) : (
        <div
          ref={layerRef}
          dir="ltr"
          aria-hidden
          className="pointer-events-none absolute inset-0"
        />
      )}
    </div>
  );
}
