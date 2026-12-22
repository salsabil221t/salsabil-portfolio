"use client";

import { useEffect, useRef, useState } from "react";
import { Play, RotateCcw } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { createStackGame, type StackGame } from "@/lib/stack-game";
import type { SiteContent } from "@/lib/content";

const RANKS = [
  { from: 0, ar: "مسودة أولى. المحاولة القادمة أفضل!", en: "A first sketch. Try again!" },
  { from: 5, ar: "العين بدأت تلتقط التفاصيل", en: "Your eye is warming up" },
  { from: 12, ar: "محاذاة احترافية", en: "Properly aligned work" },
  { from: 22, ar: "عين خبيرة بالتفاصيل", en: "A true designer's eye" },
  { from: 35, ar: "دقة بالمللي! لا شيء يحتاج إلى تعديل", en: "Pixel-perfect. Nothing left to fix" },
];

const pill =
  "pointer-events-auto inline-flex cursor-pointer items-center gap-2.5 rounded-full bg-[#1b1730] px-8 py-3 text-lg font-extrabold text-[#fff7ec] transition-transform hover:scale-105 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#1b1730] motion-reduce:transition-none";

/** Block-stacking game at the end of the page; the tower stands on the footer. */
export function GameScene({ content }: { content: SiteContent }) {
  const { t, lang } = useLanguage();
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLButtonElement>(null);
  const gameRef = useRef<StackGame | null>(null);
  const [phase, setPhase] = useState<"idle" | "playing" | "over">("idle");
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [result, setResult] = useState({ best: 0, isRecord: false });
  const enabled = content.game.enabled;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const game = createStackGame(canvas, {
      onScore: (value, perfects) => {
        setScore(value);
        setStreak(perfects);
      },
      onOver: (_, best, isRecord) => {
        setResult({ best, isRecord });
        setPhase("over");
      },
    });
    gameRef.current = game;
    const look = (event: PointerEvent) => game.look(event.clientX, event.clientY);
    window.addEventListener("pointermove", look, { passive: true });
    return () => {
      window.removeEventListener("pointermove", look);
      game.destroy();
      gameRef.current = null;
    };
  }, [enabled]);

  if (!enabled) return null;

  const play = () => {
    setPhase("playing");
    gameRef.current?.start();
    sectionRef.current?.scrollIntoView({ block: "end" });
    stageRef.current?.focus({ preventScroll: true });
  };

  const rank = RANKS.findLast((item) => score >= item.from) ?? RANKS[0];

  return (
    <section
      id="game"
      ref={sectionRef}
      className="relative -mt-px h-[min(46rem,100svh)] min-h-[35rem] overflow-hidden bg-[#f599c6] text-[#1b1730]"
    >
      <canvas ref={canvasRef} aria-hidden className="absolute inset-0 h-full w-full" />

      {/* The whole stage is one big button: press anywhere to drop. */}
      <button
        ref={stageRef}
        type="button"
        tabIndex={phase === "playing" ? 0 : -1}
        aria-hidden={phase !== "playing"}
        aria-label={lang === "ar" ? "تنزيل القطعة" : "Drop the block"}
        onPointerDown={(event) => {
          if (event.button === 0) gameRef.current?.drop();
        }}
        onKeyDown={(event) => {
          if (event.key !== " " && event.key !== "Enter") return;
          event.preventDefault();
          if (!event.repeat) gameRef.current?.drop();
        }}
        className={`absolute inset-0 touch-manipulation select-none outline-none [-webkit-tap-highlight-color:transparent] ${phase === "playing" ? "cursor-pointer" : "pointer-events-none"}`}
      />

      <div className="pointer-events-none relative flex flex-col items-center px-4 pt-20 text-center">
        {phase === "playing" ? (
          <>
            <p className="text-7xl font-extrabold leading-none tabular-nums md:text-8xl">
              {score}
            </p>
            <p className="mt-2 min-h-7 text-lg font-bold">
              {streak > 0
                ? `${lang === "ar" ? "بالمللي!" : "Perfect!"}${streak > 1 ? ` ×${streak}` : ""}`
                : score === 0
                  ? lang === "ar"
                    ? "ضغطة في أي مكان"
                    : "Press anywhere"
                  : null}
            </p>
          </>
        ) : null}

        {phase === "idle" ? (
          <>
            <h2 className="mb-2 text-3xl font-extrabold md:text-5xl">
              {t(content.game.heading)}
              <span className="text-[#fff7ec]">.</span>
            </h2>
            <p className="max-w-md text-lg">{t(content.game.subheading)}</p>
            <button type="button" onClick={play} className={`mt-7 ${pill}`}>
              <Play className="h-4 w-4 fill-current" />
              {lang === "ar" ? "بدء اللعب" : "Play"}
            </button>
          </>
        ) : null}

        {phase === "over" ? (
          <div role="status" className="flex flex-col items-center">
            <p className="text-7xl font-extrabold leading-none tabular-nums md:text-8xl">
              {score}
            </p>
            <p className="mt-2 text-2xl font-extrabold">{lang === "ar" ? rank.ar : rank.en}</p>
            <p className="mt-1 text-base">
              {result.isRecord
                ? lang === "ar"
                  ? "رقم قياسي جديد"
                  : "That's a new personal best"
                : `${lang === "ar" ? "أفضل نتيجة" : "Your best"}: ${result.best}`}
            </p>
            <button type="button" onClick={play} className={`mt-5 ${pill}`}>
              <RotateCcw className="h-4 w-4" />
              {lang === "ar" ? "لعبة جديدة" : "Play again"}
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}
