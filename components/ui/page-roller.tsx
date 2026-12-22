"use client";

import { useEffect, useRef } from "react";

const STRIPS = 38;
/** Page travel in px per second while nothing else moves it. */
const DRIFT = 42;
/** Share of the page's own scrolling that also turns the roller. */
const SCROLL_PUSH = 0.35;
const PERSPECTIVE = 1300;
/** How long the page stays put after a visitor moves it, in ms. */
const REST_MS = 2500;

/**
 * A full-page screenshot wrapped around a turning roller. `flat` unrolls it
 * into an ordinary page. Dragging the parent element, or pressing the up and
 * down arrows on it, moves the page by hand.
 *
 * The page is cut into strips; each frame places the visible ones along an arc
 * whose radius grows without limit as the roller opens, which is what flattens
 * it. Strips leaving one end are reused at the other with the next slice.
 */
export function PageRoller({
  image,
  flat,
  paused,
  direction,
}: {
  image: string;
  flat: boolean;
  paused: boolean;
  direction: 1 | -1;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const live = useRef({ flat, paused });

  useEffect(() => {
    live.current = { flat, paused };
  }, [flat, paused]);

  useEffect(() => {
    const box = boxRef.current;
    const handle = box?.parentElement;
    if (!box || !handle) return;
    const strips = [...box.children] as HTMLElement[];
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let ratio = 0;
    let width = 0;
    let radius = 0;
    let stripHeight = 0;
    let pageHeight = 0;
    let travel = 0;
    let curl = 1;
    let push = 0;
    let scrolled = window.scrollY;
    let raf = 0;
    let last = 0;
    let visible = false;
    let gone = false;
    let held: number | null = null;
    let pointerY = 0;
    let pointerTime = 0;
    let speed = 0;
    let restUntil = 0;

    const measure = () => {
      if (!ratio) return;
      width = box.clientWidth;
      radius = box.clientHeight / 2;
      stripHeight = Math.ceil((Math.PI * radius) / (STRIPS - 2));
      pageHeight = Math.round(width / ratio);
      for (const strip of strips) {
        // spare pixels hide the seam between neighbours
        strip.style.height = `${stripHeight + 3}px`;
        strip.style.marginTop = `${-stripHeight / 2}px`;
        strip.style.backgroundSize = `${width}px ${pageHeight}px`;
        strip.dataset.slice = "";
      }
      place();
    };

    const place = () => {
      const bend = radius / Math.max(0.015, curl);
      const first = Math.floor(travel / stripHeight) - STRIPS / 2;
      for (let slice = first; slice < first + STRIPS; slice++) {
        const strip = strips[((slice % STRIPS) + STRIPS) % STRIPS];
        const angle = ((slice + 0.5) * stripHeight - travel) / bend;
        if (Math.abs(angle) > 1.5) {
          strip.style.visibility = "hidden";
          continue;
        }
        if (strip.dataset.slice !== String(slice)) {
          strip.dataset.slice = String(slice);
          const from = (((slice * stripHeight) % pageHeight) + pageHeight) % pageHeight;
          strip.style.backgroundPositionY = `${-from}px`;
        }
        const y = Math.sin(angle) * bend;
        const z = (Math.cos(angle) - 1) * bend;
        strip.style.visibility = "visible";
        strip.style.transform = `translate3d(0, ${y}px, ${z}px) rotateX(${-angle}rad)`;
        const shade = strip.firstElementChild as HTMLElement;
        shade.style.opacity = String((1 - Math.cos(angle)) * 0.7);
      }
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const target = live.current.flat ? 0 : 1;
      curl += (target - curl) * (calm ? 1 : Math.min(1, dt * 7));
      const resting = held !== null || now < restUntil;
      const drift = calm || live.current.paused || resting ? 0 : DRIFT * direction;
      const step = push * Math.min(1, dt * 8);
      push -= step;
      travel += drift * dt + step;
      place();
    };

    const wake = () => {
      if (raf || !visible || !ratio) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const sleep = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const onScroll = () => {
      const moved = window.scrollY - scrolled;
      scrolled = window.scrollY;
      if (visible && !calm && !live.current.paused && held === null) {
        push = Math.max(-500, Math.min(500, push + moved * SCROLL_PUSH * direction));
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    /* ----- moving the page by hand ----- */
    const onPointerDown = (event: PointerEvent) => {
      // on touch a curled roller leaves the swipe to the page itself
      if (event.button !== 0 || (event.pointerType !== "mouse" && !live.current.flat)) return;
      held = event.pointerId;
      pointerY = event.clientY;
      pointerTime = event.timeStamp;
      speed = 0;
      push = 0;
      handle.setPointerCapture(event.pointerId);
    };
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerId !== held) return;
      const moved = pointerY - event.clientY;
      const elapsed = Math.max(1, event.timeStamp - pointerTime) / 1000;
      travel += moved;
      speed = speed * 0.6 + (moved / elapsed) * 0.4;
      pointerY = event.clientY;
      pointerTime = event.timeStamp;
    };
    const onPointerEnd = (event: PointerEvent) => {
      if (event.pointerId !== held) return;
      held = null;
      restUntil = performance.now() + REST_MS;
      // held still before letting go: no throw
      if (!calm && event.timeStamp - pointerTime < 90) {
        push = Math.max(-260, Math.min(260, speed * 0.2));
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
      event.preventDefault();
      push += event.key === "ArrowDown" ? 160 : -160;
      restUntil = performance.now() + REST_MS;
    };
    handle.addEventListener("pointerdown", onPointerDown);
    handle.addEventListener("pointermove", onPointerMove);
    handle.addEventListener("pointerup", onPointerEnd);
    handle.addEventListener("pointercancel", onPointerEnd);
    handle.addEventListener("keydown", onKeyDown);

    // the screenshots are heavy, so they load only when the section is close
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        const file = new Image();
        file.onload = () => {
          if (gone || !file.naturalHeight) return;
          ratio = file.naturalWidth / file.naturalHeight;
          for (const strip of strips) strip.style.backgroundImage = `url("${image}")`;
          measure();
          wake();
        };
        file.src = image;
      },
      { rootMargin: "2000px" }
    );
    near.observe(box);

    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
      else sleep();
    });
    seen.observe(box);

    const resize = new ResizeObserver(measure);
    resize.observe(box);

    return () => {
      gone = true;
      sleep();
      window.removeEventListener("scroll", onScroll);
      handle.removeEventListener("pointerdown", onPointerDown);
      handle.removeEventListener("pointermove", onPointerMove);
      handle.removeEventListener("pointerup", onPointerEnd);
      handle.removeEventListener("pointercancel", onPointerEnd);
      handle.removeEventListener("keydown", onKeyDown);
      near.disconnect();
      seen.disconnect();
      resize.disconnect();
    };
  }, [image, direction]);

  return (
    <div
      ref={boxRef}
      aria-hidden
      style={{ perspective: PERSPECTIVE }}
      className="relative h-full w-full overflow-hidden rounded-2xl"
    >
      {Array.from({ length: STRIPS }, (_, i) => (
        <div
          key={i}
          className="invisible absolute inset-x-0 top-1/2 bg-white bg-repeat-y will-change-transform"
        >
          <div className="h-full w-full bg-[#1b1730] opacity-0" />
        </div>
      ))}
    </div>
  );
}
