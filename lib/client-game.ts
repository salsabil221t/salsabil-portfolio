/** Rules of the "one more revision" game: a client asks, the player presses
    the part of the poster that was asked about. Pure, knows nothing of React. */
import type { Localized } from "@/lib/content";

export type Part = "logo" | "title" | "art" | "cta" | "paper";

export const PAPERS = ["#fff7ec", "#ffd3e6", "#d9f3e6", "#dccfff", "#cfe3ff"];
export const INKS = ["#1b1730", "#d81e74", "#2f56c9", "#0f7a54", "#c2410c"];
export const ARTS = ["sun", "flower", "cat", "star"] as const;

/** Middle of each part, in % of the poster. */
export const LAYOUTS: Record<Exclude<Part, "paper">, [number, number]>[] = [
  { logo: [20, 18], art: [73, 24], title: [50, 55], cta: [50, 83] },
  { art: [50, 25], title: [50, 56], logo: [20, 82], cta: [68, 83] },
  { title: [50, 18], art: [29, 52], logo: [77, 48], cta: [50, 85] },
  { cta: [50, 15], title: [50, 40], art: [71, 74], logo: [23, 74] },
];

export interface Design {
  paper: number;
  logoScale: number;
  logoTilt: number;
  titleInk: number;
  titleScale: number;
  titleTilt: number;
  art: number;
  artScale: number;
  ctaInk: number;
  ctaScale: number;
  layout: number;
}

export const FIRST_DESIGN: Design = {
  paper: 0,
  logoScale: 1,
  logoTilt: 0,
  titleInk: 0,
  titleScale: 1,
  titleTilt: 0,
  art: 0,
  artScale: 1,
  ctaInk: 1,
  ctaScale: 1,
  layout: 0,
};

interface Ask {
  /** null: the client is happy for once, so nothing may be pressed. */
  part: Part | null;
  say: Localized;
  change: Partial<Design>;
}

const ART_ASKS: Localized[] = [
  { ar: "شمس مكان الرسمة دي؟", en: "A sun instead of that drawing?" },
  { ar: "وردة مكان الرسمة دي؟", en: "A flower instead of that drawing?" },
  { ar: "الرسمة تبقى قطة. الناس بتحب القطط", en: "Make the drawing a cat. People love cats" },
  { ar: "نجمة مكان الرسمة دي؟", en: "A star instead of that drawing?" },
];

const HANDS_OFF: Ask = {
  part: null,
  say: { ar: "الله! كده تمام، من غير أي لمسة", en: "Wow! It's perfect, don't touch a thing" },
  change: {},
};

function asksFor(d: Design): Ask[] {
  const ink = (n: number) => (n + 1) % INKS.length;
  const art = (d.art + 1) % ARTS.length;
  return [
    d.logoScale < 1.5
      ? { part: "logo", say: { ar: "اللوجو أكبر شوية", en: "Logo a bit bigger" }, change: { logoScale: d.logoScale + 0.25 } }
      : { part: "logo", say: { ar: "ليه اللوجو كبير كده؟", en: "Why is the logo so big?" }, change: { logoScale: 0.8 } },
    { part: "logo", say: { ar: "اللوجو محتاج روح", en: "The logo needs more soul" }, change: { logoTilt: d.logoTilt + 90 } },
    { part: "title", say: { ar: "العنوان بلون أفرح", en: "A happier colour for the headline" }, change: { titleInk: ink(d.titleInk) } },
    d.titleTilt
      ? { part: "title", say: { ar: "العنوان مايل! مين عمل كده؟", en: "The headline is crooked! Who did that?" }, change: { titleTilt: 0 } }
      : { part: "title", say: { ar: "العنوان فيه ملل، ميلة بسيطة", en: "The headline is boring, tilt it" }, change: { titleTilt: -9 } },
    d.titleScale < 1.2
      ? { part: "title", say: { ar: "العنوان مش باين", en: "I can't see the headline" }, change: { titleScale: 1.25 } }
      : { part: "title", say: { ar: "العنوان بيزعّق", en: "The headline is shouting" }, change: { titleScale: 0.9 } },
    { part: "art", say: ART_ASKS[art], change: { art } },
    d.artScale < 1.2
      ? { part: "art", say: { ar: "الرسمة تملا العين", en: "Make the drawing pop" }, change: { artScale: 1.3 } }
      : { part: "art", say: { ar: "الرسمة واخدة المكان كله", en: "The drawing takes all the room" }, change: { artScale: 0.85 } },
    { part: "cta", say: { ar: "الزرار بلون تاني", en: "Another colour for the button" }, change: { ctaInk: ink(d.ctaInk) } },
    d.ctaScale < 1.1
      ? { part: "cta", say: { ar: "الزرار أوضح، علشان المبيعات", en: "A clearer button, for sales" }, change: { ctaScale: 1.2 } }
      : { part: "cta", say: { ar: "الزرار أهدى شوية", en: "Calm the button down" }, change: { ctaScale: 0.9 } },
    { part: "paper", say: { ar: "الخلفية مش مريحة", en: "The background feels off" }, change: { paper: (d.paper + 1) % PAPERS.length } },
  ];
}

export interface GameState {
  phase: "idle" | "playing" | "over";
  /** While playing: the client is asking, or reacting to the last answer. */
  step: "ask" | "react";
  outcome: "done" | "wrong" | "late" | null;
  round: number;
  score: number;
  lives: number;
  ask: Ask;
  design: Design;
  /** Part changed last, for the burst drawn on it. */
  touched: Part | null;
}

export const LIVES = 3;
/** Edits between two reshuffles of the poster. */
const SHUFFLE_EVERY = 5;

export const IDLE: GameState = {
  phase: "idle",
  step: "ask",
  outcome: null,
  round: 0,
  score: 0,
  lives: LIVES,
  ask: HANDS_OFF,
  design: FIRST_DESIGN,
  touched: null,
};

/** Time to answer, in ms: shorter with every version. */
export function timeLimit(state: GameState): number {
  if (state.ask.part === null) return 1700;
  return Math.max(1300, 4000 * 0.955 ** state.score);
}

/** `roll` is a random number in [0, 1). */
export function nextRound(state: GameState, roll: number): GameState {
  if (state.lives === 0) return { ...state, phase: "over", outcome: null };
  const last = state.ask.part;
  const next = { ...state, step: "ask" as const, outcome: null, touched: null, round: state.round + 1 };
  if (state.score >= 6 && last !== null && roll < 0.14) return { ...next, ask: HANDS_OFF };
  // never the same part twice in a row, so the eye has to move
  const asks = asksFor(state.design).filter((ask) => ask.part !== last);
  return { ...next, ask: asks[Math.floor(((roll * 997) % 1) * asks.length)] };
}

export function startGame(roll: number): GameState {
  return nextRound({ ...IDLE, phase: "playing" }, 0.14 + roll * 0.86);
}

/** The player pressed `part`, or the time ran out (null). */
export function answer(state: GameState, part: Part | null): GameState {
  if (state.phase !== "playing" || state.step !== "ask") return state;
  if (part !== state.ask.part) {
    return {
      ...state,
      step: "react",
      outcome: part === null ? "late" : "wrong",
      lives: state.lives - 1,
    };
  }
  const score = state.score + 1;
  const design = { ...state.design, ...state.ask.change };
  if (score % SHUFFLE_EVERY === 0) design.layout = (design.layout + 1) % LAYOUTS.length;
  return { ...state, step: "react", outcome: "done", score, design, touched: part };
}
