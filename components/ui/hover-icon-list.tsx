"use client";

import { useRef, useState, type ReactNode } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";

export interface HoverIconItem {
  label: string;
  /** Small text at the end of the row. */
  note: string;
  /** Illustration that fills the card. */
  art: ReactNode;
  /** Shown instead of the illustration when set. */
  image?: string;
}

const CARD = 232;
/** Space between stacked cards, so a neighbour never peeks in at the edge. */
const STACK_GAP = 12;
const FOLLOW = { stiffness: 160, damping: 22 };
const MAX_TILT = 14;
const CARD_COLORS = ["#f599c6", "#ffea88", "#7dccad", "#9db8dc"];

function Glyph({ item }: { item: HoverIconItem }) {
  return item.image ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={item.image} alt="" className="h-full w-full object-cover" />
  ) : (
    item.art
  );
}

/**
 * A list of large names. Pointing at one brings up a card with its illustration that
 * trails the pointer on a spring, tilts with its speed, and rolls to the next
 * one when the pointer changes rows. Touch screens show them in the rows.
 */
export function HoverIconList({ items }: { items: HoverIconItem[] }) {
  const listRef = useRef<HTMLUListElement>(null);
  const [hovered, setHovered] = useState<{ index: number; fresh: boolean } | null>(null);
  // the card keeps its last picture while it fades out
  const [shown, setShown] = useState(0);
  const reducedMotion = useReducedMotion();

  const targetX = useMotionValue(0);
  const targetY = useMotionValue(0);
  const x = useSpring(targetX, FOLLOW);
  const y = useSpring(targetY, FOLLOW);
  const speed = useVelocity(x);
  const tilt = useTransform(speed, [-1200, 1200], [-MAX_TILT, MAX_TILT]);

  function follow(event: React.PointerEvent, jump: boolean) {
    const rect = listRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = event.clientX - rect.left;
    // sit beside the pointer, towards the middle, so names stay readable
    const aside = (0.5 - px / rect.width) * CARD * 3.2;
    const nextX = px + aside - CARD / 2;
    const nextY = event.clientY - rect.top - CARD / 2;
    targetX.set(nextX);
    targetY.set(nextY);
    if (jump || reducedMotion) {
      x.jump(nextX);
      y.jump(nextY);
    }
  }

  function enter(event: React.PointerEvent, index: number) {
    if (event.pointerType !== "mouse") return;
    const fresh = hovered === null;
    follow(event, fresh);
    setHovered({ index, fresh });
    setShown(index);
  }

  return (
    <ul
      ref={listRef}
      onPointerMove={(e) => {
        if (e.pointerType === "mouse") follow(e, false);
      }}
      onPointerLeave={() => setHovered(null)}
      className="relative border-t"
    >
      {items.map((item, i) => {
        const active = hovered?.index === i;
        return (
          <li
            key={i}
            onPointerEnter={(e) => enter(e, i)}
            className={`flex cursor-default items-center gap-4 border-b py-5 transition-opacity duration-300 md:py-7 ${
              hovered && !active ? "opacity-30" : ""
            }`}
          >
            <span
              aria-hidden
              style={{ backgroundColor: CARD_COLORS[i % CARD_COLORS.length] }}
              className="hidden h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl [@media(hover:none)]:flex"
            >
              <Glyph item={item} />
            </span>
            <span
              className={`min-w-0 flex-1 text-2xl font-extrabold leading-snug transition-transform duration-300 sm:text-4xl md:text-6xl md:leading-snug ${
                active ? "ltr:translate-x-3 rtl:-translate-x-3" : ""
              }`}
            >
              {item.label}
            </span>
            <span dir="ltr" className="shrink-0 text-base font-semibold text-muted-foreground md:text-xl">
              {item.note}
            </span>
          </li>
        );
      })}

      <motion.li
        aria-hidden
        role="presentation"
        style={{
          x,
          y,
          rotate: reducedMotion ? 0 : tilt,
          width: CARD,
          height: CARD,
          backgroundColor: CARD_COLORS[shown % CARD_COLORS.length],
        }}
        initial={false}
        animate={{ opacity: hovered ? 1 : 0, scale: hovered || reducedMotion ? 1 : 0.5 }}
        transition={{ duration: reducedMotion ? 0 : 0.22, ease: "easeOut" }}
        className="pointer-events-none absolute left-0 top-0 z-10 overflow-hidden rounded-[2rem] shadow-2xl [@media(hover:none)]:hidden"
      >
        <motion.div
          initial={false}
          animate={{ y: -shown * (CARD + STACK_GAP) }}
          transition={
            reducedMotion || hovered?.fresh
              ? { duration: 0 }
              : { type: "spring", stiffness: 260, damping: 30 }
          }
        >
          {items.map((item, i) => (
            <div
              key={i}
              style={{
                height: CARD,
                marginBottom: STACK_GAP,
                backgroundColor: CARD_COLORS[i % CARD_COLORS.length],
              }}
              className={hovered && shown === i ? undefined : "skill-still"}
            >
              <Glyph item={item} />
            </div>
          ))}
        </motion.div>
      </motion.li>
    </ul>
  );
}
