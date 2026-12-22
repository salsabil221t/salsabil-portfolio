"use client";

import { useEffect, useId, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { useReducedMotion } from "framer-motion";
import { Link as LinkIcon, Mail } from "lucide-react";
import type { SocialLink } from "@/lib/content";

const INK = "#1b1730";
const LINE = { stroke: INK, strokeWidth: 2.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;

type Mood = "calm" | "happy" | "sad";

/** Bodies run far below the button's edge (y = 47), so a jump never shows their end. */
const BODIES = {
  circle: "M10 31a20 20 0 0 1 40 0v70H10Z",
  square: "M11 23q0-10 10-10h18q10 0 10 10v78H11Z",
  triangle: "M27 14q3-5 6 0L51 47v54H9V47Z",
  drop: "M30 9C40 20 50 27 50 37v64H10V37c0-10 10-17 20-28Z",
};
type Shape = keyof typeof BODIES;

/** An outlined arm in the body's colour, ending in a round hand. */
function Arm({ d, color }: { d: string; color: string }) {
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke={INK} strokeWidth={10} />
      <path d={d} stroke={color} strokeWidth={4.8} />
    </g>
  );
}

/** Someone growing out of the top edge of a button: same fill and outline, and
    no line between the two, so both read as one shape. */
function Sitter({
  shape,
  color,
  mood,
  delay = 0,
  sign,
}: {
  shape: Shape;
  color: string;
  mood: Mood;
  delay?: number;
  sign?: ReactNode;
}) {
  const clip = useId();
  const raised = sign !== undefined;
  const face = raised ? "happy" : mood;
  const low = shape === "triangle";
  const timing = { animationDelay: `${delay}s` };
  return (
    <svg viewBox="0 0 60 64" aria-hidden className="h-[51.2px] w-12 overflow-visible">
      <clipPath id={clip}>
        <rect x={-30} y={-100} width={120} height={147.6} />
      </clipPath>
      <g clipPath={`url(#${clip})`}>
        <g className="sitter" data-mood={face} data-raised={raised || undefined}>
          {raised ? (
            <g className="sitter-sign">
              <rect x={7} y={-42} width={46} height={40} rx={10} fill="#fff7ec" {...LINE} />
              <svg x={17} y={-35} width={26} height={26} viewBox="0 0 24 24">
                {sign}
              </svg>
            </g>
          ) : null}
          {face === "happy" ? (
            <>
              <g className={raised ? undefined : "sitter-clap-start"} style={timing}>
                <Arm d={low ? "M17 42Q-2 18 25 3" : "M14 36Q1 16 25 3"} color={color} />
              </g>
              <g className={raised ? undefined : "sitter-clap-end"} style={timing}>
                <Arm d={low ? "M43 42Q62 18 35 3" : "M46 36Q59 16 35 3"} color={color} />
              </g>
            </>
          ) : null}
          <g className="sitter-body" style={timing}>
            <path d={BODIES[shape]} fill={color} {...LINE} />
            <g transform={low ? "translate(0 4)" : undefined}>
              {face === "happy" ? (
                <>
                  <path d="M20 29q3-5 6 0M34 29q3-5 6 0" fill="none" {...LINE} />
                  <path d="M23 34q7 10 14 0Z" fill={INK} {...LINE} />
                </>
              ) : (
                <>
                  <g fill={INK} className="sitter-eyes">
                    <circle cx={23} cy={28} r={2.6} />
                    <circle cx={37} cy={28} r={2.6} />
                  </g>
                  {face === "sad" ? (
                    <>
                      <path d="M25 38q5-6 10 0M18 23l6-3M42 23l-6-3" fill="none" {...LINE} />
                      <path className="sitter-tear" d="M39 33c3 4 3 6 0 6s-3-2 0-6Z" fill="#8ec9f0" style={timing} />
                    </>
                  ) : (
                    <path d="M26 35q4 3 8 0" fill="none" {...LINE} />
                  )}
                </>
              )}
            </g>
          </g>
        </g>
        {face === "happy" ? null : (
          // hands resting on the button
          <g fill={color} {...LINE}>
            <path d="M10 39Q1 38 0 48h8" />
            <path d="M50 39q9-1 10 9h-8" />
          </g>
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

const MAIL_COLOR = "#f599c6";
const CREW: { shape: Shape; color: string }[] = [
  { shape: "triangle", color: "#cdb9f5" },
  { shape: "circle", color: "#ffd84d" },
  { shape: "square", color: "#7dccad" },
  { shape: "drop", color: "#ffb38a" },
];
const PILL =
  "relative inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#1b1730]! font-bold text-[#1b1730]";
/** Lines y = 47 of the drawing up with the inside of the button's outline. */
const PERCH = "pointer-events-none absolute bottom-full -mb-[13.6px] flex";
/** How close the pointer has to be to the email button, in px. */
const NEAR = 110;
/** Time to see the jump before the new tab covers it, in ms. */
const JUMP_MS = 650;
const SIGN_MS = 3200;

/** Email and social buttons with a crew growing out of them. They clap when the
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
        className={`${PILL} px-9 py-3.5 text-base`}
        style={{ background: MAIL_COLOR }}
      >
        <span className={`${PERCH} inset-x-7 z-10 justify-between`}>
          <Sitter shape="circle" color={MAIL_COLOR} mood={mood} />
          <Sitter shape="drop" color={MAIL_COLOR} mood={mood} delay={-0.35} />
          <Sitter shape="square" color={MAIL_COLOR} mood={mood} delay={-0.7} />
        </span>
        <Mail className="h-4 w-4" />
        {email}
      </a>

      <div className="mt-24 flex flex-wrap items-center justify-center gap-x-4 gap-y-14">
        {socials
          .filter((social) => social.url && social.url !== "#")
          .map((social, i) => {
            const { shape, color } = CREW[i % CREW.length];
            return (
              <a
                key={social.label}
                href={social.url}
                target="_blank"
                rel="noreferrer"
                onClick={(event) => press(event, i, social.url)}
                className={`${PILL} min-w-24 px-5 py-2.5 text-sm`}
                style={{ background: color }}
              >
                <span className={`${PERCH} inset-x-0 justify-center ${raised === i ? "z-20" : "z-10"}`}>
                  <Sitter
                    shape={shape}
                    color={color}
                    mood={mood}
                    delay={-0.2 - i * 0.3}
                    sign={raised === i ? logoFor(social.url) : undefined}
                  />
                </span>
                {social.label}
              </a>
            );
          })}
      </div>
    </div>
  );
}
