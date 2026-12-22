"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { MotionValue } from "framer-motion";
import { cn } from "@/lib/utils";

export interface GalleryImage {
  url: string;
  alt: string;
}

export interface DisintegratingGalleryProps {
  images: GalleryImage[];
  /** Drift speed in px/s. */
  speed?: number;
  /** Size of the squares a card breaks into, in px. */
  cellSize?: number;
  /** How far loose squares fly, in px. */
  scatter?: number;
  /** Drift direction: right-to-left for LTR pages, the reverse for RTL. */
  rtl?: boolean;
  /** 0→1: breaks up every card, wherever it sits on the strip. */
  dissolve?: MotionValue<number>;
  label: string;
  className?: string;
}

const CARD_RATIO = 7 / 9;
const MAX_CARD_HEIGHT = 440;
const GAP = 28;
/** Share of each half of the strip in which cards break apart. */
const EDGE = 0.45;
const APPEAR_MS = 1200;

const VERTEX = `#version 300 es
in vec2 aCell;
in vec2 aCorner;
in vec4 aRand;
uniform vec2 uView;
uniform vec2 uCard;
uniform vec2 uCellPx;
uniform vec2 uCover;
uniform float uX;
uniform float uScatter;
uniform float uDissolve;
out vec2 vUv;

void main() {
  vec2 home = vec2(uX, 0.0) + (aCell - 0.5) * uCard;

  // 0 inside the calm middle, 1 at the very edge of the strip
  float edge = clamp((abs(home.x) / (uView.x * 0.5) - ${(1 - EDGE).toFixed(2)}) / ${EDGE.toFixed(2)}, 0.0, 1.0);
  // every square lets go at its own moment
  float atEdge = clamp((edge - aRand.x * 0.55) / 0.45, 0.0, 1.0);
  float everywhere = clamp(uDissolve * 1.6 - aRand.y * 0.6, 0.0, 1.0);
  float loose = max(atEdge, everywhere);

  vec2 outward = vec2(sign(home.x) * (0.35 + aRand.z * 0.9), (aRand.w - 0.5) * 1.8);
  vec2 upward = vec2((aRand.z - 0.5) * 2.2, (aRand.w - 0.3) * 1.8);
  vec2 offset = (outward * atEdge + upward * everywhere) * uScatter;

  // settled squares overlap by half a pixel so no seams show
  vec2 size = uCellPx * (1.0 - loose * loose) + (loose > 0.0 ? 0.0 : 0.5);
  vec2 position = home + offset + aCorner * size;

  vec2 uv = clamp(aCell + aCorner * uCellPx / uCard, 0.0, 1.0) - 0.5;
  vUv = vec2(0.5 + uv.x * uCover.x, 0.5 - uv.y * uCover.y);
  gl_Position = vec4(position / (uView * 0.5), 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision mediump float;
uniform sampler2D uImage;
in vec2 vUv;
out vec4 color;
void main() {
  vec4 texel = texture(uImage, vUv);
  color = vec4(texel.rgb * texel.a, texel.a);
}`;

const UNIFORMS = [
  "uView",
  "uCard",
  "uCellPx",
  "uCover",
  "uX",
  "uScatter",
  "uDissolve",
] as const;

function createProgram(gl: WebGL2RenderingContext): WebGLProgram | null {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
  console.error("disintegrating-gallery:", gl.getProgramInfoLog(program));
  gl.deleteProgram(program);
  return null;
}

/** Two triangles per square: cell centre (2), corner (2), random seeds (4). */
function buildCells(cols: number, rows: number): Float32Array {
  const corners = [-0.5, -0.5, 0.5, -0.5, -0.5, 0.5, -0.5, 0.5, 0.5, -0.5, 0.5, 0.5];
  const data = new Float32Array(cols * rows * 6 * 8);
  let i = 0;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const seeds = [Math.random(), Math.random(), Math.random(), Math.random()];
      for (let c = 0; c < corners.length; c += 2) {
        data.set(
          [(col + 0.5) / cols, (row + 0.5) / rows, corners[c], corners[c + 1], ...seeds],
          i
        );
        i += 8;
      }
    }
  }
  return data;
}

let webgl2Support: boolean | undefined;

function canAnimate(): boolean {
  webgl2Support ??= Boolean(document.createElement("canvas").getContext("webgl2"));
  return (
    webgl2Support &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function subscribeToMotionPreference(onChange: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/**
 * An endless strip of images. Cards break into squares near the edges of the
 * strip and reassemble as they drift (or are dragged) back in. Visitors who
 * prefer reduced motion, or have no WebGL2, get a plain scrollable strip.
 */
export function DisintegratingGallery({
  images,
  speed = 40,
  cellSize = 12,
  scatter = 140,
  rtl = false,
  dissolve,
  label,
  className,
}: DisintegratingGalleryProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const driftRef = useRef(0);
  const animated = useSyncExternalStore(
    subscribeToMotionPreference,
    canAnimate,
    () => true
  );
  const [failed, setFailed] = useState(false);
  const showCanvas = animated && !failed;

  // Alt text changes with the language; only new URLs should reload textures.
  const urlKey = JSON.stringify(images.map((image) => image.url));
  const urls = useMemo(() => JSON.parse(urlKey) as string[], [urlKey]);

  useEffect(() => {
    driftRef.current = speed * (rtl ? -1 : 1);
  }, [speed, rtl]);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!showCanvas || !root || !canvas || urls.length === 0) return;

    const gl = canvas.getContext("webgl2", { alpha: true, antialias: false });
    const program = gl && createProgram(gl);
    if (!gl || !program) {
      const id = requestAnimationFrame(() => setFailed(true));
      return () => cancelAnimationFrame(id);
    }

    const locations = Object.fromEntries(
      UNIFORMS.map((name) => [name, gl.getUniformLocation(program, name)])
    ) as Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>;

    const buffer = gl.createBuffer();
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    for (const [name, size, offset] of [
      ["aCell", 2, 0],
      ["aCorner", 2, 8],
      ["aRand", 4, 16],
    ] as const) {
      const location = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, size, gl.FLOAT, false, 32, offset);
    }
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    /* ----- textures ----- */
    let disposed = false;
    type Slide = { texture: WebGLTexture; aspect: number; loadedAt: number };
    const slides: (Slide | null)[] = urls.map(() => null);
    urls.forEach((url, index) => {
      const img = new Image();
      if (!url.startsWith("data:")) img.crossOrigin = "anonymous";
      img.onload = () => {
        if (disposed) return;
        const texture = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        slides[index] = {
          texture,
          aspect: (img.naturalWidth || 1) / (img.naturalHeight || 1),
          loadedAt: performance.now(),
        };
      };
      img.src = url;
    });

    /* ----- layout ----- */
    let width = 0;
    let height = 0;
    let cardWidth = 0;
    let cardHeight = 0;
    let cols = 0;
    let rows = 0;
    const resize = () => {
      width = root.clientWidth;
      height = root.clientHeight;
      if (!width || !height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);

      cardHeight = Math.min(height * 0.84, MAX_CARD_HEIGHT, (width * 0.66) / CARD_RATIO);
      cardWidth = cardHeight * CARD_RATIO;
      const nextCols = Math.max(4, Math.round(cardWidth / cellSize));
      const nextRows = Math.max(4, Math.round(cardHeight / cellSize));
      if (nextCols !== cols || nextRows !== rows) {
        cols = nextCols;
        rows = nextRows;
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, buildCells(cols, rows), gl.STATIC_DRAW);
      }
    };
    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(root);

    /* ----- motion ----- */
    let offset = 0;
    let velocity = driftRef.current;
    let dragging = false;
    let pointerX = 0;
    let pointerTime = 0;

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      dragging = true;
      velocity = 0;
      pointerX = event.clientX;
      pointerTime = event.timeStamp;
      root.setPointerCapture(event.pointerId);
    };
    const onPointerMove = (event: PointerEvent) => {
      if (!dragging) return;
      const delta = pointerX - event.clientX;
      const elapsed = Math.max(1, event.timeStamp - pointerTime) / 1000;
      offset += delta;
      velocity = velocity * 0.6 + (delta / elapsed) * 0.4;
      pointerX = event.clientX;
      pointerTime = event.timeStamp;
    };
    const onPointerEnd = (event: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      // held still before letting go: no throw
      if (event.timeStamp - pointerTime > 90) velocity = 0;
      velocity = Math.max(-2600, Math.min(2600, velocity));
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      velocity = event.key === "ArrowRight" ? 700 : -700;
    };
    root.addEventListener("pointerdown", onPointerDown);
    root.addEventListener("pointermove", onPointerMove);
    root.addEventListener("pointerup", onPointerEnd);
    root.addEventListener("pointercancel", onPointerEnd);
    root.addEventListener("keydown", onKeyDown);

    const onContextLost = () => setFailed(true);
    canvas.addEventListener("webglcontextlost", onContextLost);

    /* ----- render loop, paused while off screen ----- */
    let frame = 0;
    let last = 0;
    const render = (now: number) => {
      frame = requestAnimationFrame(render);
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0);
      last = now;
      if (!dragging) {
        velocity += (driftRef.current - velocity) * (1 - Math.exp(-dt * 2.4));
        offset += velocity * dt;
      }
      if (!width || !height) return;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);
      gl.bindVertexArray(vao);
      gl.uniform2f(locations.uView, width, height);
      gl.uniform2f(locations.uCard, cardWidth, cardHeight);
      gl.uniform2f(locations.uCellPx, cardWidth / cols, cardHeight / rows);
      gl.uniform1f(locations.uScatter, scatter);

      const stride = cardWidth + GAP;
      const reach = (width + cardWidth) / 2;
      const scrolled = dissolve?.get() ?? 0;
      const from = Math.ceil((offset - reach) / stride);
      const to = Math.floor((offset + reach) / stride);
      for (let k = from; k <= to; k++) {
        const slide = slides[((k % slides.length) + slides.length) % slides.length];
        if (!slide) continue;
        const appeared = Math.min(1, (now - slide.loadedAt) / APPEAR_MS);
        const ratio = slide.aspect / CARD_RATIO;
        gl.uniform1f(locations.uX, k * stride - offset);
        gl.uniform1f(locations.uDissolve, Math.max(scrolled, (1 - appeared) ** 2));
        gl.uniform2f(
          locations.uCover,
          ratio > 1 ? 1 / ratio : 1,
          ratio > 1 ? 1 : ratio
        );
        gl.bindTexture(gl.TEXTURE_2D, slide.texture);
        gl.drawArrays(gl.TRIANGLES, 0, cols * rows * 6);
      }
    };
    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (entry.isIntersecting) frame = requestAnimationFrame(render);
    });
    visibility.observe(root);

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      visibility.disconnect();
      resizeObserver.disconnect();
      root.removeEventListener("pointerdown", onPointerDown);
      root.removeEventListener("pointermove", onPointerMove);
      root.removeEventListener("pointerup", onPointerEnd);
      root.removeEventListener("pointercancel", onPointerEnd);
      root.removeEventListener("keydown", onKeyDown);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      slides.forEach((slide) => slide && gl.deleteTexture(slide.texture));
      gl.deleteBuffer(buffer);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
    };
  }, [showCanvas, urls, cellSize, scatter, dissolve]);

  if (!showCanvas) {
    return (
      <div
        role="region"
        aria-label={label}
        tabIndex={0}
        className={cn("flex items-center gap-7 overflow-x-auto px-6", className)}
      >
        {images.map((image, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={i}
            src={image.url}
            alt={image.alt}
            className="aspect-[7/9] h-[84%] max-h-[440px] shrink-0 object-cover"
          />
        ))}
      </div>
    );
  }

  return (
    <div
      ref={rootRef}
      role="region"
      aria-label={label}
      tabIndex={0}
      className={cn(
        "relative cursor-grab touch-pan-y select-none outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent active:cursor-grabbing",
        className
      )}
    >
      <canvas ref={canvasRef} aria-hidden className="absolute inset-0 h-full w-full" />
      <ul className="sr-only">
        {images.map((image, i) =>
          image.alt ? <li key={i}>{image.alt}</li> : null
        )}
      </ul>
    </div>
  );
}
