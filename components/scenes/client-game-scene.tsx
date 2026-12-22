"use client";

import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Heart, Play, RotateCcw } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { useLanguage } from "@/lib/i18n";
import {
  ARTS,
  IDLE,
  INKS,
  LAYOUTS,
  LIVES,
  PAPERS,
  answer,
  nextRound,
  startGame,
  timeLimit,
  type GameState,
  type Part,
} from "@/lib/client-game";
import type { SiteContent } from "@/lib/content";

const BEST_KEY = "client-game-best";
const REACT_MS = 750;

const INTRO = { ar: "تعديل صغير بس، خمس دقايق!", en: "Just one tiny change, five minutes!" };
const CHEERS = [
  { ar: "أيوه كده!", en: "Yes, like that!" },
  { ar: "تحفة! بس…", en: "Gorgeous! But…" },
  { ar: "قرّبنا خلاص", en: "Nearly there" },
  { ar: "حلو، حاجة أخيرة", en: "Nice, one last thing" },
];
const WRONG = { ar: "لا لا، مش ده!", en: "No no, not that!" };
const LATE = { ar: "التسليم كان امبارح!", en: "This was due yesterday!" };
const TOUCHED = { ar: "ليه؟! ده كان تمام!", en: "Why?! It was perfect!" };

const RANKS = [
  { from: 0, ar: "العميل رجع للنسخة الأولى", en: "The client went back to version one" },
  { from: 5, ar: "بداية صبر جميل", en: "A promising amount of patience" },
  { from: 12, ar: "أعصاب من حديد", en: "Nerves of steel" },
  { from: 22, ar: "العميل طلب شغل تاني!", en: "The client wants to book you again!" },
  { from: 35, ar: "أسطورة التعديلات", en: "Legend of the endless revision" },
];

const pill =
  "inline-flex cursor-pointer items-center gap-2.5 rounded-full bg-[#1b1730] px-8 py-3 text-lg font-extrabold text-[#fff7ec] transition-transform hover:scale-105 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#1b1730] motion-reduce:transition-none";

/** Saves the score if it beats the best one so far. */
function keepBest(score: number) {
  try {
    const best = Number(localStorage.getItem(BEST_KEY)) || 0;
    if (score > best) localStorage.setItem(BEST_KEY, String(score));
    return { best: Math.max(best, score), isRecord: score > best };
  } catch {
    // private browsing: the best score just isn't kept
    return { best: score, isRecord: false };
  }
}

type Mood = "calm" | "happy" | "angry";

function ClientFace({ mood, limit }: { mood: Mood; limit: number | null }) {
  return (
    <svg viewBox="0 0 120 132" aria-hidden className="h-full w-full overflow-visible">
      {/* collar and tie */}
      <path d="M22 132c2-20 18-28 38-28s36 8 38 28Z" fill="#4d6787" />
      <path d="m48 104 12 12 12-12-4-4H52Z" fill="#fff7ec" />
      <path d="m60 114 6 6-3 12h-6l-3-12Z" fill="#f599c6" />
      <g className={mood === "angry" ? "client-shake" : mood === "happy" ? "client-hop" : "client-breathe"}>
        <circle cx="60" cy="56" r="48" fill="#ffd84d" />
        {/* patience running out */}
        {limit !== null ? (
          <circle key={limit} cx="60" cy="56" r="48" fill="#f2545b" className="client-heat" style={{ animationDuration: `${limit}ms` }} />
        ) : null}
        {mood === "angry" ? <circle cx="60" cy="56" r="48" fill="#f2545b" opacity="0.6" /> : null}
        <g fill="none" stroke="#1b1730" strokeWidth="5" strokeLinecap="round">
          {mood === "happy" ? (
            <>
              <path d="M34 50q7-10 14 0M72 50q7-10 14 0" />
              <path d="M36 68q24 28 48 0Z" fill="#1b1730" strokeLinejoin="round" />
            </>
          ) : mood === "angry" ? (
            <>
              <path d="m32 38 17 8M88 38l-17 8" />
              <path d="M42 80q18-16 36 0" />
            </>
          ) : (
            <>
              <path d="M34 36q7-5 14-1M72 32q8-4 15 3" />
              <path d="M46 76q14 6 28-3" />
            </>
          )}
        </g>
        {mood !== "happy" ? (
          <g fill="#1b1730" className={mood === "calm" ? "client-blink" : undefined}>
            <circle cx="42" cy="54" r="5.5" />
            <circle cx="79" cy="54" r="5.5" />
          </g>
        ) : null}
      </g>
    </svg>
  );
}

function Drawing({ kind }: { kind: (typeof ARTS)[number] }) {
  const face = (
    <g stroke="#1b1730" strokeWidth="4" strokeLinecap="round" fill="none">
      <path d="M41 47v1M59 47v1" strokeWidth="6" />
      <path d="M42 58q8 7 16 0" />
    </g>
  );
  return (
    <svg viewBox="0 0 100 100" aria-hidden className="h-full w-full">
      {kind === "sun" ? (
        <>
          <g stroke="#f5a524" strokeWidth="7" strokeLinecap="round">
            {Array.from({ length: 8 }, (_, i) => (
              <path key={i} d="M50 6v9" transform={`rotate(${i * 45} 50 50)`} />
            ))}
          </g>
          <circle cx="50" cy="50" r="27" fill="#ffd84d" />
        </>
      ) : kind === "flower" ? (
        <>
          {Array.from({ length: 6 }, (_, i) => (
            <circle key={i} cx="50" cy="22" r="17" fill="#f599c6" transform={`rotate(${i * 60} 50 50)`} />
          ))}
          <circle cx="50" cy="50" r="21" fill="#ffea88" />
        </>
      ) : kind === "cat" ? (
        <>
          <path d="M17 12 40 27h20l23-15v42a33 33 0 0 1-66 0Z" fill="#cdb9f5" stroke="#cdb9f5" strokeWidth="6" strokeLinejoin="round" />
          <path d="M8 52l16 3M8 64l16-3M92 52l-16 3M92 64l-16-3" stroke="#1b1730" strokeWidth="3" strokeLinecap="round" />
        </>
      ) : (
        <path d="m50 9 12 26 28 3-21 19 6 28-25-14-25 14 6-28L10 38l28-3Z" fill="#7dccad" stroke="#7dccad" strokeWidth="8" strokeLinejoin="round" />
      )}
      {face}
    </svg>
  );
}

const BURST = ["#f599c6", "#ffd84d", "#4d6787", "#7dccad", "#f599c6", "#ffd84d", "#4d6787", "#7dccad"];

function Burst({ at }: { at: [number, number] }) {
  return (
    <span aria-hidden className="pointer-events-none absolute" style={{ left: `${at[0]}%`, top: `${at[1]}%` }}>
      {BURST.map((color, i) => {
        const angle = (i / BURST.length) * Math.PI * 2;
        return (
          <motion.span
            key={i}
            className="absolute -ml-1.5 -mt-1.5 h-3 w-3 rounded-full"
            style={{ background: color }}
            initial={{ x: 0, y: 0, scale: 1 }}
            animate={{ x: Math.cos(angle) * 84, y: Math.sin(angle) * 84, scale: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          />
        );
      })}
    </span>
  );
}

/** The poster the client keeps changing. Every part is a button. */
function Poster({ state, onPress }: { state: GameState; onPress: (part: Part) => void }) {
  const { lang } = useLanguage();
  const ar = lang === "ar";
  const { design } = state;
  const playing = state.phase === "playing";
  const layout = LAYOUTS[design.layout];

  const part = (
    name: Exclude<Part, "paper">,
    label: string,
    look: { scale: number; rotate: number },
    children: ReactNode,
    size: string
  ) => (
    <motion.button
      type="button"
      aria-label={label}
      disabled={!playing}
      onClick={() => onPress(name)}
      className={`absolute -translate-x-1/2 -translate-y-1/2 touch-manipulation rounded-xl outline-offset-4 focus-visible:outline-3 focus-visible:outline-[#1b1730] enabled:cursor-pointer ${size}`}
      initial={false}
      animate={{ left: `${layout[name][0]}%`, top: `${layout[name][1]}%` }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
    >
      <motion.span
        className="block h-full w-full"
        initial={false}
        animate={look}
        whileTap={playing ? { scale: look.scale * 0.9 } : undefined}
        transition={{ type: "spring", stiffness: 420, damping: 13 }}
      >
        {children}
      </motion.span>
    </motion.button>
  );

  return (
    <div
      className="relative aspect-square w-full overflow-hidden rounded-3xl border-4 border-[#1b1730]! text-[#1b1730] transition-colors duration-300 [container-type:inline-size]"
      style={{ background: PAPERS[design.paper] }}
    >
      <button
        type="button"
        aria-label={ar ? "الخلفية" : "Background"}
        disabled={!playing}
        onClick={() => onPress("paper")}
        className="absolute inset-0 touch-manipulation -outline-offset-8 focus-visible:outline-3 focus-visible:outline-[#1b1730] enabled:cursor-pointer"
      />
      {part(
        "art",
        ar ? "الرسمة" : "Drawing",
        { scale: design.artScale, rotate: 0 },
        <Drawing kind={ARTS[design.art]} />,
        "h-[32%] w-[32%]"
      )}
      {part(
        "logo",
        ar ? "اللوجو" : "Logo",
        { scale: design.logoScale, rotate: design.logoTilt },
        <span className="grid h-full w-full place-items-center rounded-[28%] bg-[#1b1730]">
          <span className="text-[5.6cqw] font-extrabold leading-none text-[#ffea88]">{ar ? "لوجو" : "logo"}</span>
        </span>,
        "h-[20%] w-[20%]"
      )}
      {part(
        "title",
        ar ? "العنوان" : "Headline",
        { scale: design.titleScale, rotate: design.titleTilt },
        <span
          className="block whitespace-nowrap px-[2cqw] py-[1.5cqw] text-[12cqw] font-extrabold leading-tight transition-colors"
          style={{ color: INKS[design.titleInk] }}
        >
          {ar ? "عرض كبير!" : "Big sale!"}
        </span>,
        ""
      )}
      {part(
        "cta",
        ar ? "الزرار" : "Button",
        { scale: design.ctaScale, rotate: 0 },
        <span
          className="block whitespace-nowrap rounded-full px-[7cqw] py-[3cqw] text-[5.5cqw] font-extrabold leading-tight text-white transition-colors"
          style={{ background: INKS[design.ctaInk] }}
        >
          {ar ? "للطلب الآن" : "Order now"}
        </span>,
        ""
      )}
      {state.step === "react" && state.touched ? (
        <Burst key={state.round} at={state.touched === "paper" ? [50, 50] : layout[state.touched]} />
      ) : null}
    </div>
  );
}

/** "One more revision": press the part the client is asking about in time. */
export function ClientGameScene({ content }: { content: SiteContent }) {
  const { t, lang } = useLanguage();
  const ar = lang === "ar";
  const reduced = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<GameState>(IDLE);
  const [result, setResult] = useState({ best: 0, isRecord: false });
  const [away, setAway] = useState(false);
  const { enabled, heading, subheading } = content.clientGame;
  const playing = state.phase === "playing";
  const asking = playing && state.step === "ask" && !away;
  const limit = timeLimit(state);

  // The clock stops while the game is off screen; the ask restarts on return.
  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    let visible = true;
    const update = () => setAway(!visible || document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    }, { threshold: 0.25 });
    observer.observe(panel);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [enabled]);

  const onTime = useEffectEvent(() => {
    if (state.step === "ask") {
      setState(answer(state, null));
      return;
    }
    const next = nextRound(state, Math.random());
    if (next.phase === "over") setResult(keepBest(next.score));
    setState(next);
  });
  useEffect(() => {
    if (!playing || away) return;
    const timer = setTimeout(() => onTime(), state.step === "ask" ? limit : REACT_MS);
    return () => clearTimeout(timer);
  }, [playing, away, limit, state.step, state.round]);

  if (!enabled) return null;

  const play = () => {
    setState(startGame(Math.random()));
    panelRef.current?.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" });
  };

  const rank = RANKS.findLast((item) => state.score >= item.from) ?? RANKS[0];
  const failed = state.outcome === "wrong" || state.outcome === "late";
  const mood: Mood = failed ? "angry" : state.outcome === "done" ? "happy" : "calm";
  const line = !playing
    ? INTRO
    : state.outcome === "done"
      ? CHEERS[state.score % CHEERS.length]
      : state.outcome === "late"
        ? LATE
        : state.outcome === "wrong"
          ? state.ask.part === null
            ? TOUCHED
            : WRONG
          : state.ask.say;

  return (
    <section id="client-game" className="scroll-mt-16 bg-background px-4 pt-8 pb-10 md:pt-12">
      <Reveal className="mx-auto max-w-5xl">
        <div
          ref={panelRef}
          className="grid items-center gap-5 rounded-[2rem] bg-[#7dccad] p-4 text-[#1b1730] md:grid-cols-2 md:gap-10 md:rounded-[2.5rem] md:p-10"
        >
          <div className="flex min-h-[17rem] flex-col items-center justify-center text-center md:min-h-[26rem]">
            {playing ? (
              <div className="mb-3 flex w-full max-w-sm items-center justify-between">
                <p dir="ltr" className="rounded-full bg-[#1b1730] px-4 py-1.5 text-sm font-bold tabular-nums text-[#fff7ec]">
                  final_v{state.score + 1}
                </p>
                <p className="flex gap-1" role="img" aria-label={ar ? `المحاولات المتبقية: ${state.lives}` : `Tries left: ${state.lives}`}>
                  {Array.from({ length: LIVES }, (_, i) => (
                    <Heart key={i} className={`h-6 w-6 transition-colors ${i < state.lives ? "fill-[#d81e74] text-[#d81e74]" : "fill-transparent text-[#1b1730]/35"}`} />
                  ))}
                </p>
              </div>
            ) : (
              <h2 className="mb-2 text-3xl font-extrabold md:text-5xl">
                {state.phase === "over" ? (
                  <span dir="ltr" className="break-all">final_FINAL_v{state.score}</span>
                ) : (
                  <>
                    {t(heading)}
                    <span className="text-[#fff7ec]">.</span>
                  </>
                )}
              </h2>
            )}

            {state.phase === "over" ? (
              <div role="status">
                <p className="text-xl font-extrabold">{ar ? rank.ar : rank.en}</p>
                <p className="mt-1">
                  {result.isRecord
                    ? ar ? "رقم قياسي جديد" : "That's a new personal best"
                    : `${ar ? "أفضل نتيجة" : "Your best"}: ${result.best}`}
                </p>
              </div>
            ) : null}
            {state.phase === "idle" ? <p className="max-w-sm text-base md:text-lg">{t(subheading)}</p> : null}

            <div className={`flex w-full max-w-sm items-center justify-center gap-3 md:flex-col-reverse ${playing ? "" : "mt-4"}`}>
              <div className={`shrink-0 md:h-40 md:w-36 ${playing ? "h-32 w-28" : "h-24 w-22"}`}>
                <ClientFace
                  mood={state.phase === "over" ? "happy" : mood}
                  limit={asking && state.ask.part !== null ? limit : null}
                />
              </div>
              {state.phase !== "over" ? (
                <motion.div
                  key={`${state.round}-${state.step}`}
                  initial={reduced ? false : { scale: 0.8 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 500, damping: 20 }}
                  className="flex min-h-20 min-w-0 flex-1 flex-col justify-center rounded-3xl bg-[#fff7ec] px-4 py-3 md:min-h-24 md:w-full md:flex-none"
                >
                  <p aria-live="assertive" className="text-lg font-extrabold leading-snug md:text-2xl">
                    {ar ? line.ar : line.en}
                  </p>
                  {playing ? (
                    <span aria-hidden className="mt-2.5 block h-2 overflow-hidden rounded-full bg-[#1b1730]/15">
                      {asking ? (
                        <span
                          className="client-clock block h-full rounded-full bg-[#1b1730]"
                          style={{ animationDuration: `${limit}ms`, transformOrigin: ar ? "right" : "left" }}
                        />
                      ) : null}
                    </span>
                  ) : null}
                </motion.div>
              ) : null}
            </div>

            {!playing ? (
              <button type="button" onClick={play} className={`mt-5 ${pill}`}>
                {state.phase === "over" ? <RotateCcw className="h-4 w-4" /> : <Play className="h-4 w-4 fill-current" />}
                {state.phase === "over" ? (ar ? "لعبة جديدة" : "Play again") : ar ? "بدء اللعب" : "Play"}
              </button>
            ) : null}
          </div>

          <div className={`mx-auto w-full max-w-[min(26rem,52svh)] md:max-w-[26rem] ${state.step === "react" && failed ? "client-shake" : ""}`}>
            <Poster state={state} onPress={(name) => setState(answer(state, name))} />
          </div>
        </div>
      </Reveal>
    </section>
  );
}
