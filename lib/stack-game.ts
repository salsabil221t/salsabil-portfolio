/** Block-stacking game drawn on a canvas. Knows nothing about React. */

const BLOCK = 46;
const GAP = 74;
/** Being this close (px) counts as a perfect drop. */
const PERFECT = 6;
const START_SPEED = 210;
const TOP_SPEED = 520;
const INK = "#1b1730";
const CREAM = "#fff7ec";
const COLORS = ["#ffea88", "#7dccad", "#4d6787", CREAM, INK];
/** Sky behind the tower; it changes as the tower climbs. */
const SKY = [
  [245, 153, 198],
  [205, 185, 245],
  [169, 196, 232],
];
const FLOORS_PER_SKY = 14;
const BEST_KEY = "stack-game-best";

interface Block {
  /** Left edge, measured from the middle of the stage. */
  x: number;
  w: number;
  color: string;
  /** 1 right after landing, then fades to 0. */
  squash: number;
}

interface Piece {
  x: number;
  y: number;
  w: number;
  vx: number;
  vy: number;
  angle: number;
  spin: number;
  color: string;
}

export interface StackGameEvents {
  onScore: (score: number, streak: number) => void;
  onOver: (score: number, best: number, isRecord: boolean) => void;
}

export interface StackGame {
  start: () => void;
  drop: () => void;
  look: (clientX: number, clientY: number) => void;
  destroy: () => void;
}

function readBest() {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

function saveBest(best: number) {
  try {
    localStorage.setItem(BEST_KEY, String(best));
  } catch {
    // private browsing: the best score just isn't kept
  }
}

export function createStackGame(
  canvas: HTMLCanvasElement,
  { onScore, onOver }: StackGameEvents
): StackGame {
  const ctx = canvas.getContext("2d");
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let width = 0;
  let height = 0;
  let baseWidth = 220;
  let mode: "idle" | "playing" | "falling" | "over" = "idle";
  let tower: Block[] = [];
  let pieces: Piece[] = [];
  let mover = { x: 0, w: 0, color: COLORS[0], phase: 0, lift: GAP };
  let guide = { left: 0, right: 0, floor: 0, life: 0 };
  let streak = 0;
  let camera = 0;
  let time = 0;
  let pointer: { x: number; y: number } | null = null;

  let raf = 0;
  let last = 0;
  let visible = false;
  let overTimer = 0;

  const colorOf = (index: number) => COLORS[index % COLORS.length];
  const score = () => tower.length - 1;

  function idleTower() {
    const shifts = [0, 10, -7, 5];
    tower = shifts.map((shift, i) => ({
      x: -baseWidth / 2 + shift,
      w: baseWidth - i * 12,
      color: colorOf(i),
      squash: 0,
    }));
  }

  function nextMover() {
    const top = tower[tower.length - 1];
    mover = {
      x: 0,
      w: top.w,
      color: colorOf(tower.length),
      // alternate the side it comes from
      phase: tower.length % 2 ? -Math.PI / 2 : Math.PI / 2,
      lift: GAP,
    };
    mode = "playing";
  }

  function start() {
    clearTimeout(overTimer);
    tower = [{ x: -baseWidth / 2, w: baseWidth, color: colorOf(0), squash: 0 }];
    pieces = [];
    guide.life = 0;
    streak = 0;
    onScore(0, 0);
    nextMover();
    wake();
  }

  function drop() {
    if (mode === "playing") mode = "falling";
  }

  function toss(x: number, w: number, color: string, direction: number) {
    pieces.push({
      x,
      y: tower.length * BLOCK,
      w,
      vx: direction * 90,
      vy: 60,
      angle: 0,
      spin: direction * (calm ? 0 : 2.4),
      color,
    });
  }

  function land() {
    const top = tower[tower.length - 1];
    const offset = mover.x - top.x;

    if (Math.abs(offset) >= top.w) {
      toss(mover.x, mover.w, mover.color, Math.sign(offset));
      mode = "over";
      const best = readBest();
      const final = score();
      if (final > best) saveBest(final);
      overTimer = window.setTimeout(
        () => onOver(final, Math.max(best, final), final > best),
        750
      );
      return;
    }

    if (Math.abs(offset) <= PERFECT) {
      streak += 1;
      // three perfect drops in a row start giving width back
      const grown = streak >= 3 ? Math.min(baseWidth, top.w + 14) : top.w;
      const x = top.x - (grown - top.w) / 2;
      tower.push({ x, w: grown, color: mover.color, squash: 1 });
      guide = { left: x, right: x + grown, floor: tower.length, life: 1 };
    } else {
      streak = 0;
      const w = top.w - Math.abs(offset);
      const x = Math.max(mover.x, top.x);
      if (offset > 0) toss(x + w, offset, mover.color, 1);
      else toss(mover.x, -offset, mover.color, -1);
      tower.push({ x, w, color: mover.color, squash: 1 });
    }
    onScore(score(), streak);
    nextMover();
  }

  function step(dt: number) {
    time += dt;
    if (mode === "playing") {
      const reach = Math.min(width / 2 - 24, 290);
      const speed = Math.min(TOP_SPEED, START_SPEED + score() * 9);
      mover.phase += (speed / reach) * dt;
      mover.x = Math.sin(mover.phase) * reach - mover.w / 2;
    } else if (mode === "falling") {
      mover.lift -= 950 * dt;
      if (mover.lift <= 0) land();
    }

    for (const block of tower) block.squash = Math.max(0, block.squash - dt * 5);
    guide.life = Math.max(0, guide.life - dt * 1.5);
    for (const piece of pieces) {
      piece.vy -= 1500 * dt;
      piece.x += piece.vx * dt;
      piece.y += piece.vy * dt;
      piece.angle += piece.spin * dt;
    }
    pieces = pieces.filter((piece) => piece.y - camera > -200);

    const target = Math.max(0, tower.length * BLOCK - height * 0.38);
    camera += (target - camera) * Math.min(1, dt * 6);
  }

  function skyColor() {
    const climbed = Math.min(SKY.length - 1.001, camera / BLOCK / FLOORS_PER_SKY);
    const from = Math.floor(climbed);
    const mix = climbed - from;
    const rgb = SKY[from].map((c, i) => Math.round(c + (SKY[from + 1][i] - c) * mix));
    return `rgb(${rgb.join(" ")})`;
  }

  /** Two eyes that look at a point, and a smile when there is room for it. */
  function face(
    cx: number,
    cy: number,
    w: number,
    color: string,
    target: { x: number; y: number } | null,
    blink: boolean,
    sad: boolean
  ) {
    if (!ctx || w < 26) return;
    const spread = Math.min(15, w / 5);
    const far = target ? Math.max(40, Math.hypot(target.x - cx, target.y - cy)) : 1;
    const dx = target ? ((target.x - cx) / far) * 3.5 : 0;
    const dy = target ? ((target.y - cy) / far) * 3.5 : 0;
    ctx.fillStyle = color === INK || color === "#4d6787" ? CREAM : INK;
    ctx.strokeStyle = ctx.fillStyle;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(cx + side * spread + dx, cy - 5 + dy, 3.6, blink ? 0.8 : 3.6, 0, 0, 7);
      ctx.fill();
    }
    if (w < 60) return;
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    ctx.beginPath();
    if (sad) ctx.arc(cx, cy + 14, 6, Math.PI * 1.15, Math.PI * 1.85);
    else ctx.arc(cx, cy + 3, 6, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
  }

  function box(x: number, y: number, w: number, h: number, color: string) {
    if (!ctx) return;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, Math.min(12, w / 2));
    ctx.fill();
  }

  function draw() {
    if (!ctx) return;
    // the top stays pink so the section joins the one above it
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, `rgb(${SKY[0].join(" ")})`);
    sky.addColorStop(0.55, skyColor());
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    const middle = width / 2;
    const yOf = (floor: number) => height + camera - floor;

    const moving = mode === "playing" || mode === "falling";
    const moverY = yOf(tower.length * BLOCK + mover.lift + BLOCK);
    const target = moving
      ? { x: middle + mover.x + mover.w / 2, y: moverY + BLOCK / 2 }
      : pointer;

    tower.forEach((block, i) => {
      const y = yOf((i + 1) * BLOCK);
      if (y > height || y < -BLOCK) return;
      const squash = calm ? 0 : Math.sin(block.squash * Math.PI) * 5;
      box(middle + block.x - squash, y + squash, block.w + squash * 2, BLOCK - squash - 2, block.color);
      face(
        middle + block.x + block.w / 2,
        y + BLOCK / 2 + squash / 2,
        block.w,
        block.color,
        target,
        !calm && (time + i * 0.83) % 4.1 < 0.13,
        mode === "over"
      );
    });

    if (moving) {
      box(middle + mover.x, moverY, mover.w, BLOCK - 2, mover.color);
      face(middle + mover.x + mover.w / 2, moverY + BLOCK / 2, mover.w, mover.color, null, false, false);
    }

    for (const piece of pieces) {
      ctx.save();
      ctx.translate(middle + piece.x + piece.w / 2, yOf(piece.y) - BLOCK / 2);
      ctx.rotate(piece.angle);
      box(-piece.w / 2, -BLOCK / 2, piece.w, BLOCK - 2, piece.color);
      ctx.restore();
    }

    if (guide.life > 0) {
      // alignment guides, like the ones a design tool shows
      const y = yOf(guide.floor * BLOCK);
      ctx.globalAlpha = Math.min(1, guide.life * 2);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      for (const x of [guide.left, guide.right]) {
        ctx.moveTo(middle + x, y - 60);
        ctx.lineTo(middle + x, y + BLOCK * 2 + 24);
      }
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      for (const x of [guide.left, guide.right]) {
        for (const end of [y - 60, y + BLOCK * 2 + 24]) {
          ctx.moveTo(middle + x - 6, end);
          ctx.lineTo(middle + x + 6, end);
          ctx.moveTo(middle + x, end - 6);
          ctx.lineTo(middle + x, end + 6);
        }
      }
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }

  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.033, (now - last) / 1000);
    last = now;
    step(dt);
    draw();
  }

  /** The loop only runs while the stage can be seen, so leaving pauses it. */
  function wake() {
    if (raf || !visible) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  const seen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
    else {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  });
  seen.observe(canvas);

  const resize = new ResizeObserver(() => {
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx?.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (mode === "idle") {
      baseWidth = Math.min(240, Math.round(width * 0.46));
      idleTower();
    }
    draw();
  });
  resize.observe(canvas);

  return {
    start,
    drop,
    look(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      pointer = { x: clientX - rect.left, y: clientY - rect.top };
    },
    destroy() {
      cancelAnimationFrame(raf);
      clearTimeout(overTimer);
      seen.disconnect();
      resize.disconnect();
    },
  };
}
