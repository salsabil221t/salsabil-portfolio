"use client";

import { useEffect, useRef } from "react";
import { motion, useScroll } from "framer-motion";

const REACH = 3;

/** Small smiling face whose eyes follow the pointer. The ring around it fills
    up as the page is scrolled. */
export function HeaderFace({ className }: { className?: string }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const eyesRef = useRef<SVGGElement>(null);
  const { scrollYProgress } = useScroll();

  useEffect(() => {
    const look = (event: PointerEvent) => {
      const rect = svgRef.current?.getBoundingClientRect();
      if (!rect) return;
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);
      const reach = REACH / Math.max(60, Math.hypot(dx, dy));
      eyesRef.current?.setAttribute("transform", `translate(${dx * reach} ${dy * reach})`);
    };
    window.addEventListener("pointermove", look, { passive: true });
    return () => window.removeEventListener("pointermove", look);
  }, []);

  return (
    <svg ref={svgRef} viewBox="-24 -24 48 48" className={className} aria-hidden>
      <circle r={21.5} fill="none" strokeWidth={3} className="stroke-foreground/15" />
      <motion.circle
        r={21.5}
        fill="none"
        strokeWidth={3}
        transform="rotate(-90)"
        style={{ pathLength: scrollYProgress }}
        className="stroke-accent"
      />
      <circle r={17} fill="#ffd23f" />
      <g ref={eyesRef} fill="#2b2f55">
        <circle cx={-6} cy={-3.5} r={2.6} />
        <circle cx={6} cy={-3.5} r={2.6} />
      </g>
      <path d="M-8 4Q0 14 8 4Z" fill="#2b2f55" stroke="#2b2f55" strokeWidth={1.5} strokeLinejoin="round" />
    </svg>
  );
}
