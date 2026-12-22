"use client";

import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { useReducedMotion } from "framer-motion";
import { Link as LinkIcon, Mail } from "lucide-react";
import { Button } from "@/components/ui/neon-button";
import type { SocialLink } from "@/lib/content";

const INK = "#1b1730";
const LINE = { stroke: INK, strokeWidth: 2.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;

type Mood = "calm" | "happy" | "sad";

const BODIES = {
  circle: { color: "#ffd84d", path: <circle cx={30} cy={31} r={20} /> },
  square: { color: "#7dccad", path: <rect x={11} y={13} width={38} height={38} rx={10} /> },
  triangle: { color: "#cdb9f5", path: <path d="M27 14q3-5 6 0l17 31q3 6-4 6H14q-7 0-4-6Z" /> },
  drop: { color: "#ffb38a", path: <path d="M30 9C40 20 50 27 50 37c0 10-9 14-20 14s-20-4-20-14c0-10 10-17 20-28Z" /> },
};
type Shape = keyof typeof BODIES;

/** Someone small sitting on the top edge of a button (y = 51 in the drawing). */
function Sitter({ shape, mood, delay = 0, sign }: { shape: Shape; mood: Mood; delay?: number; sign?: ReactNode }) {
  const { color, path } = BODIES[shape];
  const raised = sign !== undefined;
  const face = raised ? "happy" : mood;
  const armsUp = raised || mood === "happy";
  return (
    <svg
      viewBox="0 0 60 64"
      aria-hidden
      className="sitter h-[51px] w-12 overflow-visible"
      data-mood={face}
      data-raised={raised || undefined}
      style={{ animationDelay: `${delay}s` }}
    >
      <g className="sitter-legs" fill="none" {...LINE}>
        <path d="M23 49v9h-4" style={{ animationDelay: `${delay}s` }} />
        <path d="M37 49v9h4" style={{ animationDelay: `${delay - 0.6}s` }} />
      </g>
      {raised ? (
        <g className="sitter-sign">
          <rect x={7} y={-42} width={46} height={40} rx={10} fill="#fff7ec" {...LINE} />
          <svg x={17} y={-35} width={26} height={26} viewBox="0 0 24 24">
            {sign}
          </svg>
        </g>
      ) : null}
      <g className="sitter-body" style={{ animationDelay: `${delay}s` }}>
        <g fill={color} {...LINE}>
          {path}
        </g>
        <g transform={shape === "triangle" ? "translate(0 6)" : shape === "drop" ? "translate(0 3)" : undefined}>
          {face === "happy" ? (
            <>
              <path d="M20 29q3-5 6 0M34 29q3-5 6 0" fill="none" {...LINE} />
              <path d="M23 34q7 10 14 0Z" fill={INK} {...LINE} />
            </>
          ) : (
            <>
              <g fill={INK} className="sitter-eyes">
                <circle cx={23} cy={29} r={2.6} />
                <circle cx={37} cy={29} r={2.6} />
              </g>
              {face === "sad" ? (
                <>
                  <path d="M25 40q5-6 10 0M18 24l6-3M42 24l-6-3" fill="none" {...LINE} />
                  <path className="sitter-tear" d="M39 34c3 4 3 6 0 6s-3-2 0-6Z" fill="#8ec9f0" style={{ animationDelay: `${delay}s` }} />
                </>
              ) : (
                <path d="M26 37q4 3 8 0" fill="none" {...LINE} />
              )}
            </>
          )}
        </g>
      </g>
      <g fill="none" {...LINE}>
        {armsUp ? (
          <>
            <g className={raised ? undefined : "sitter-clap-start"} style={{ animationDelay: `${delay}s` }}>
              <path d="M11 32Q4 14 26 2" />
              <circle cx={26} cy={2} r={3} fill={color} />
            </g>
            <g className={raised ? undefined : "sitter-clap-end"} style={{ animationDelay: `${delay}s` }}>
              <path d="M49 32Q56 14 34 2" />
              <circle cx={34} cy={2} r={3} fill={color} />
            </g>
          </>
        ) : (
          <>
            <path d="M11 35Q4 42 8 50M49 35q7 7 3 15" />
            <circle cx={8} cy={50} r={2.6} fill={color} />
            <circle cx={52} cy={50} r={2.6} fill={color} />
          </>
        )}
      </g>
    </svg>
  );
}

/** Logo for a link, drawn in a 24 × 24 box. */
function logoFor(url: string): ReactNode {
  if (url.includes("instagram."))
    return (
      <g fill="none" stroke="#d6249f" strokeWidth={2.4}>
        <rect x={2.5} y={2.5} width={19} height={19} rx={5.5} />
        <circle cx={12} cy={12} r={4.5} />
        <circle cx={17.4} cy={6.6} r={0.6} fill="#d6249f" strokeWidth={1.4} />
      </g>
    );
  if (url.includes("behance."))
    return (
      <g fill="none" stroke="#1769ff" strokeWidth={2.6} strokeLinejoin="round">
        <path d="M2 5h5.5a3.2 3.2 0 0 1 0 6.6H2ZM2 11.6h6a3.6 3.6 0 0 1 0 7.2H2Z" />
        <path d="M14.2 14h7.6a3.9 3.9 0 1 0-1 3.1M15 6.4h6" />
      </g>
    );
  if (url.includes("facebook."))
    return (
      <>
        <circle cx={12} cy={12} r={11.5} fill="#0866ff" />
        <path d="M13.6 23v-8.4h3l.6-3.6h-3.6V8.8c0-1.2.5-1.9 2-1.9h1.8V3.8c-.6-.1-1.5-.2-2.6-.2-3 0-4.8 1.7-4.8 4.7V11H6.9v3.6H10V23Z" fill="#fff" />
      </>
    );
  return <LinkIcon width={24} height={24} stroke={INK} />;
}

const SHAPES: Shape[] = ["triangle", "circle", "square", "drop"];
/** How close the pointer has to be to the email button, in px. */
const NEAR = 110;
/** Time to see the jump before the new tab covers it, in ms. */
const JUMP_MS = 650;
const SIGN_MS = 3200;

/** Email and social buttons with a crew sitting on them. They clap when the
    pointer comes near the email, sulk when it leaves, and the one on a pressed
    social button jumps up holding its logo. */
export function ContactButtons({ email, socials }: { email: string; socials: SocialLink[] }) {
  const mailRef = useRef<HTMLAnchorElement>(null);
  const [mood, setMood] = useState<Mood>("calm");
  const [raised, setRaised] = useState<number | null>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const onPointer = (event: PointerEvent) => {
      const box = mailRef.current?.getBoundingClientRect();
      if (!box) return;
      const dx = Math.max(box.left - event.clientX, 0, event.clientX - box.right);
      const dy = Math.max(box.top - event.clientY, 0, event.clientY - box.bottom);
      const near = Math.hypot(dx, dy) < NEAR;
      // nobody is sad before being noticed once
      setMood((now) => (near ? "happy" : now === "happy" ? "sad" : now));
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("pointerdown", onPointer, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, []);

  useEffect(() => {
    if (raised === null) return;
    const timer = setTimeout(() => setRaised(null), SIGN_MS);
    return () => clearTimeout(timer);
  }, [raised]);

  const press = (event: MouseEvent, index: number, url: string) => {
    setRaised(index);
    // leave "open in a new window" shortcuts and reduced motion to the browser
    if (reduced || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setTimeout(() => {
      const tab = window.open(url, "_blank");
      if (tab) tab.opener = null;
      else window.location.href = url;
    }, JUMP_MS);
  };

  return (
    <div className="pt-8">
      <a
        ref={mailRef}
        href={`mailto:${email}`}
        onFocus={() => setMood("happy")}
        onBlur={() => setMood("sad")}
        className="relative inline-block"
      >
        <span className="pointer-events-none absolute inset-x-6 bottom-full z-10 -mb-[11px] flex justify-between">
          <Sitter shape="circle" mood={mood} />
          <Sitter shape="drop" mood={mood} delay={-0.35} />
          <Sitter shape="square" mood={mood} delay={-0.7} />
        </span>
        <Button variant="solid" size="lg" tabIndex={-1} className="inline-flex items-center gap-2 font-semibold">
          <Mail className="h-4 w-4" />
          {email}
        </Button>
      </a>

      <div className="mt-24 flex flex-wrap items-center justify-center gap-x-4 gap-y-14">
        {socials
          .filter((social) => social.url && social.url !== "#")
          .map((social, i) => (
            <a
              key={social.label}
              href={social.url}
              target="_blank"
              rel="noreferrer"
              onClick={(event) => press(event, i, social.url)}
              className="relative rounded-full border border-white/25 px-5 py-2.5 text-sm font-medium text-white/85 transition-colors hover:border-sky hover:text-sky"
            >
              <span className={`pointer-events-none absolute inset-x-0 bottom-full -mb-[10px] flex justify-center ${raised === i ? "z-20" : "z-10"}`}>
                <Sitter
                  shape={SHAPES[i % SHAPES.length]}
                  mood={mood}
                  delay={-0.2 - i * 0.3}
                  sign={raised === i ? logoFor(social.url) : undefined}
                />
              </span>
              {social.label}
            </a>
          ))}
      </div>
    </div>
  );
}
