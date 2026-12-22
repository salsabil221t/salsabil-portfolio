"use client";

import { useEffect, useId, useRef } from "react";
import { useReducedMotion } from "framer-motion";

export interface CompareSliderProps {
  /** SVG content, drawn in a width × height box. */
  before: React.ReactNode;
  after: React.ReactNode;
  beforeColor: string;
  afterColor: string;
  width: number;
  height: number;
  confettiColors: string[];
  beforeLabel: string;
  afterLabel: string;
  label: string;
  /** "Before" sits on the reading side: left, or right for RTL. */
  rtl?: boolean;
}

const SVG_NS = "http://www.w3.org/2000/svg";
const MIN = 0.04;
const MAX_BEND = 70;
const MAX_BLUR = 14;
const MAX_CONFETTI = 40;

interface Piece {
  el: SVGElement;
  x: number;
  y: number;
  vx: number;
  vy: number;
  spin: number;
  age: number;
}

const clamp = (v: number, min: number, max: number) =>
  Math.max(min, Math.min(max, v));

function confettiShape(kind: number, size: number): SVGElement {
  const names = ["circle", "rect", "polygon"] as const;
  const el = document.createElementNS(SVG_NS, names[kind]);
  if (kind === 0) el.setAttribute("r", `${size / 2}`);
  if (kind === 1) {
    el.setAttribute("x", `${-size / 2}`);
    el.setAttribute("y", `${-size / 2}`);
    el.setAttribute("width", `${size}`);
    el.setAttribute("height", `${size}`);
  }
  if (kind === 2) {
    el.setAttribute("points", `0,${-size / 2} ${size / 2},${size / 2} ${-size / 2},${size / 2}`);
  }
  return el;
}

/**
 * Before/after slider for two drawings. The divider bends while dragged, the
 * side being covered smears, shapes spray off the line, and the face on the
 * handle cheers up as more of "after" shows.
 */
export function CompareSlider({
  before,
  after,
  beforeColor,
  afterColor,
  width,
  height,
  confettiColors,
  beforeLabel,
  afterLabel,
  label,
  rtl = false,
}: CompareSliderProps) {
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const clipRef = useRef<SVGPathElement>(null);
  const lineRef = useRef<SVGPathElement>(null);
  const blurRef = useRef<SVGFEGaussianBlurElement>(null);
  const beforeRef = useRef<SVGGElement>(null);
  const afterRef = useRef<SVGGElement>(null);
  const confettiRef = useRef<SVGGElement>(null);
  const knobRef = useRef<SVGGElement>(null);
  const faceRef = useRef<SVGCircleElement>(null);
  const mouthRef = useRef<SVGPathElement>(null);
  const beforeLabelRef = useRef<HTMLSpanElement>(null);
  const afterLabelRef = useRef<HTMLSpanElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    // Divider position across the drawing, 0 (left) → 1 (right).
    let x = 0.5;
    let target = 0.5;
    let velocity = 0;
    let bend = 0;
    let pullY = height / 2;
    let dragging = false;
    let touched = false;
    let frame = 0;
    let last = 0;
    let sprayed = 0;
    let pieces: Piece[] = [];

    const draw = () => {
      const px = x * width;
      const edge = `${px} 0Q${px + bend * 2} ${pullY} ${px} ${height}`;
      clipRef.current?.setAttribute(
        "d",
        rtl ? `M${edge}L${width} ${height}L${width} 0Z` : `M${edge}L0 ${height}L0 0Z`
      );
      lineRef.current?.setAttribute("d", `M${edge}`);
      // point of the curve level with the middle of the screen
      const k = 0.5;
      const knobX = px + 2 * k * (1 - k) * bend * 2;
      knobRef.current?.setAttribute(
        "transform",
        `translate(${knobX} ${height / 2}) rotate(${clamp(bend * 0.35, -18, 18)})`
      );

      const joy = rtl ? 1 - x : x;
      const happy = 1 - joy; // share of "after" on show
      const curve = (happy - 0.5) * 44;
      mouthRef.current?.setAttribute(
        "d",
        `M-15 ${11 - curve * 0.25}Q0 ${11 + curve * 0.75} 15 ${11 - curve * 0.25}`
      );
      faceRef.current?.setAttribute(
        "fill",
        `color-mix(in srgb, #ffd23f ${Math.round(happy * 100)}%, #aaa59b)`
      );
      if (beforeLabelRef.current)
        beforeLabelRef.current.style.opacity = `${clamp((joy - 0.12) * 6, 0, 1)}`;
      if (afterLabelRef.current)
        afterLabelRef.current.style.opacity = `${clamp((happy - 0.12) * 6, 0, 1)}`;
      root.setAttribute("aria-valuenow", `${Math.round(happy * 100)}`);

      // the side the divider is closing in on smears
      const smear = Math.min(MAX_BLUR, Math.abs(velocity) * 5);
      const intoBefore = rtl ? velocity > 0 : velocity < 0;
      blurRef.current?.setAttribute("stdDeviation", `${smear.toFixed(1)} 0`);
      for (const [el, active] of [
        [beforeRef.current, intoBefore],
        [afterRef.current, !intoBefore],
      ] as const) {
        if (!el) continue;
        if (active && smear > 0.6) {
          el.setAttribute("filter", `url(#${id}-blur)`);
          el.setAttribute("transform", `translate(${Math.sign(velocity) * smear * 1.4} 0)`);
        } else {
          el.removeAttribute("filter");
          el.removeAttribute("transform");
        }
      }
    };

    const spray = () => {
      const layer = confettiRef.current;
      if (!layer || pieces.length >= MAX_CONFETTI) return;
      const el = confettiShape(Math.floor(Math.random() * 3), 9 + Math.random() * 13);
      el.setAttribute("fill", confettiColors[Math.floor(Math.random() * confettiColors.length)]);
      layer.appendChild(el);
      pieces.push({
        el,
        x: x * width,
        y: Math.random() * height,
        vx: -Math.sign(velocity) * (60 + Math.random() * 260),
        vy: -120 - Math.random() * 160,
        spin: (Math.random() - 0.5) * 500,
        age: 0,
      });
    };

    const step = (now: number) => {
      const dt = Math.min(0.04, last ? (now - last) / 1000 : 1 / 60);
      last = now;
      const previous = x;
      x += (target - x) * (reducedMotion ? 1 : 1 - Math.exp(-dt * (dragging ? 26 : 9)));
      const speed = reducedMotion ? 0 : (x - previous) / dt;
      velocity += (speed - velocity) * Math.min(1, dt * 18);
      bend += (clamp(velocity * -45, -MAX_BEND, MAX_BEND) - bend) * Math.min(1, dt * 14);

      sprayed += Math.abs(x - previous) * width;
      while (sprayed > 22) {
        sprayed -= 22;
        if (!reducedMotion && touched) spray();
      }
      pieces = pieces.filter((piece) => {
        piece.age += dt;
        if (piece.age > 0.9) {
          piece.el.remove();
          return false;
        }
        piece.vy += 700 * dt;
        piece.x += piece.vx * dt;
        piece.y += piece.vy * dt;
        piece.el.setAttribute(
          "transform",
          `translate(${piece.x} ${piece.y}) rotate(${piece.spin * piece.age}) scale(${1 - piece.age / 0.9})`
        );
        return true;
      });

      const settled =
        Math.abs(target - x) < 0.0005 &&
        Math.abs(velocity) < 0.01 &&
        Math.abs(bend) < 0.2 &&
        pieces.length === 0;
      if (settled) {
        x = target;
        velocity = 0;
        bend = 0;
        frame = 0;
        last = 0;
      } else {
        frame = requestAnimationFrame(step);
      }
      draw();
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(step);
    };
    const moveTo = (next: number) => {
      target = clamp(next, MIN, 1 - MIN);
      wake();
    };

    const follow = (event: PointerEvent) => {
      const rect = root.getBoundingClientRect();
      pullY = clamp((event.clientY - rect.top) / rect.height, 0.2, 0.8) * height;
      moveTo((event.clientX - rect.left) / rect.width);
    };
    const onDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      touched = true;
      dragging = true;
      root.setPointerCapture(event.pointerId);
      follow(event);
    };
    const onMove = (event: PointerEvent) => {
      if (dragging) follow(event);
    };
    const onUp = () => {
      dragging = false;
    };
    const onKeyDown = (event: KeyboardEvent) => {
      const jumps: Record<string, number> = {
        ArrowLeft: target - 0.08,
        ArrowRight: target + 0.08,
        Home: 0,
        End: 1,
      };
      if (!(event.key in jumps)) return;
      event.preventDefault();
      touched = true;
      moveTo(jumps[event.key]);
    };
    root.addEventListener("pointerdown", onDown);
    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerup", onUp);
    root.addEventListener("pointercancel", onUp);
    root.addEventListener("keydown", onKeyDown);

    // A nudge the first time it is seen, to show that it moves.
    let nudge = 0;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        if (reducedMotion || touched) return;
        moveTo(rtl ? 0.3 : 0.7);
        nudge = window.setTimeout(() => {
          if (!touched) moveTo(0.5);
        }, 750);
      },
      { threshold: 0.6 }
    );
    seen.observe(root);
    draw();

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(nudge);
      seen.disconnect();
      pieces.forEach((piece) => piece.el.remove());
      root.removeEventListener("pointerdown", onDown);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerup", onUp);
      root.removeEventListener("pointercancel", onUp);
      root.removeEventListener("keydown", onKeyDown);
    };
  }, [confettiColors, height, id, reducedMotion, rtl, width]);

  const tag =
    "pointer-events-none absolute top-3 rounded-full px-3 py-1 text-xs font-bold md:top-4 md:px-4 md:text-sm";
  return (
    <div
      ref={rootRef}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={50}
      className="relative cursor-ew-resize touch-pan-y select-none overflow-hidden rounded-[inherit] outline-none focus-visible:ring-4 focus-visible:ring-accent"
    >
      <svg viewBox={`0 0 ${width} ${height}`} className="block h-auto w-full" aria-hidden>
        <defs>
          <clipPath id={`${id}-clip`}>
            <path ref={clipRef} />
          </clipPath>
          <filter id={`${id}-blur`} x="-5%" y="0" width="110%" height="100%">
            <feGaussianBlur ref={blurRef} stdDeviation="0 0" />
          </filter>
        </defs>
        <rect width={width} height={height} fill={afterColor} />
        <g ref={afterRef}>{after}</g>
        <g clipPath={`url(#${id}-clip)`}>
          <rect width={width} height={height} fill={beforeColor} />
          <g ref={beforeRef}>{before}</g>
        </g>
        <path ref={lineRef} fill="none" stroke="#fff" strokeWidth={6} />
        <g ref={confettiRef} />
        <g ref={knobRef}>
          <path
            d="M-50-13L-64 0L-50 13M50-13L64 0L50 13"
            fill="none"
            stroke="#fff"
            strokeWidth={8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle r={38} fill="#fff" />
          <circle ref={faceRef} r={31} />
          <circle cx={-10} cy={-6} r={4} fill="#2b2f55" />
          <circle cx={10} cy={-6} r={4} fill="#2b2f55" />
          <path
            ref={mouthRef}
            fill="none"
            stroke="#2b2f55"
            strokeWidth={4.5}
            strokeLinecap="round"
          />
        </g>
      </svg>
      <span ref={beforeLabelRef} className={`${tag} start-3 bg-[#66645f] text-white md:start-4`}>
        {beforeLabel}
      </span>
      <span ref={afterLabelRef} className={`${tag} end-3 bg-[#ff5fa8] text-[#1b1730] md:end-4`}>
        {afterLabel}
      </span>
    </div>
  );
}
