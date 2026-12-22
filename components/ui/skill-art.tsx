import type { LucideIcon } from "lucide-react";

const INK = "#1f2440";
const CREAM = "#fff7ec";
const PINK = "#f599c6";
const YELLOW = "#ffd23f";
const GREEN = "#7dccad";
const BLUE = "#5f86c4";

const OUTLINE = { stroke: INK, strokeWidth: 5, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/** Two eyes that glance around and a smile, centred on x, y. */
function Face({ x, y, size = 1, color = INK }: { x: number; y: number; size?: number; color?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <g className="skill-glance" fill={color}>
        <circle cx={-11} cy={-5} r={5} />
        <circle cx={11} cy={-5} r={5} />
      </g>
      <path d="M-13 7Q0 24 13 7Z" fill={color} stroke={color} strokeWidth={3} strokeLinejoin="round" />
    </g>
  );
}

/** A web page whose blocks keep rearranging themselves. */
function LayoutArt() {
  return (
    <>
      <g className="skill-sway">
        <rect x={26} y={34} width={148} height={130} rx={16} fill={CREAM} {...OUTLINE} />
        <path d="M26 64V50a16 16 0 0 1 16-16h116a16 16 0 0 1 16 16v14Z" fill={INK} {...OUTLINE} />
        <circle cx={45} cy={50} r={5} fill={PINK} />
        <circle cx={61} cy={50} r={5} fill={YELLOW} />
        <circle cx={77} cy={50} r={5} fill={GREEN} />
        <rect x={40} y={78} width={70} height={72} rx={10} fill={YELLOW} {...OUTLINE} />
        <Face x={75} y={112} />
        <rect className="skill-swap-down" x={122} y={78} width={38} height={31} rx={8} fill={GREEN} {...OUTLINE} />
        <rect className="skill-swap-up" x={122} y={119} width={38} height={31} rx={8} fill={BLUE} {...OUTLINE} />
      </g>
      <path
        className="skill-tap"
        d="M146 132l8 42 10-13 17-1Z"
        fill={CREAM}
        {...OUTLINE}
      />
    </>
  );
}

const TRAIL = "M42 158H118A26 26 0 0 0 118 106H78A24 24 0 0 1 78 58H140";

/** Someone small walking the whole journey to the pin. */
function RouteArt() {
  return (
    <>
      <path d={TRAIL} fill="none" stroke={INK} strokeWidth={26} strokeLinecap="round" />
      <path className="skill-dashes" d={TRAIL} fill="none" stroke={CREAM} strokeWidth={4} strokeLinecap="round" strokeDasharray="1 13" />
      <circle cx={42} cy={158} r={9} fill={GREEN} {...OUTLINE} />
      <g className="skill-hop">
        <path d="M150 74C132 54 124 44 124 34a26 26 0 0 1 52 0c0 10-8 20-26 40Z" fill={PINK} {...OUTLINE} />
        <Face x={150} y={35} size={0.72} />
      </g>
      <g className="skill-walk" style={{ offsetPath: `path("${TRAIL}")` }}>
        <circle r={19} fill={BLUE} {...OUTLINE} />
        <Face x={0} y={0} size={0.65} color={CREAM} />
      </g>
    </>
  );
}

/** A computer with code brackets for eyes, typing away. */
function CodeArt() {
  return (
    <>
      <path d="M86 128h28l6 24H80Z" fill={BLUE} {...OUTLINE} />
      <g className="skill-sway">
        <rect x={30} y={26} width={140} height={106} rx={18} fill={CREAM} {...OUTLINE} />
        <rect x={42} y={38} width={116} height={82} rx={10} fill={INK} />
        <g className="skill-glance" fill="none" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round">
          <path d="M80 56L64 69l16 13" stroke={PINK} />
          <path d="M120 56l16 13-16 13" stroke={YELLOW} />
        </g>
        <path className="skill-talk" d="M88 90Q100 110 112 90Z" fill={GREEN} stroke={GREEN} strokeWidth={5} strokeLinejoin="round" />
      </g>
      <rect x={38} y={148} width={124} height={30} rx={11} fill={CREAM} {...OUTLINE} />
      {[PINK, GREEN, YELLOW, BLUE, PINK].map((color, i) => (
        <rect
          key={i}
          className="skill-key"
          style={{ animationDelay: `${[0, 0.36, 0.12, 0.6, 0.24][i]}s` }}
          x={51 + i * 21}
          y={156}
          width={14}
          height={13}
          rx={4}
          fill={color}
        />
      ))}
    </>
  );
}

/** A paint palette, pleased with its colours, and the brush at work. */
function PaletteArt() {
  return (
    <>
      <g className="skill-sway">
        <path
          d="M94 34C50 34 22 64 22 102s30 70 72 70c16 0 20-10 15-21-6-14 2-25 18-25h18c17 0 27-11 27-29 0-37-34-63-78-63Z"
          fill={CREAM}
          {...OUTLINE}
        />
        <Face x={84} y={110} size={1.15} />
        {[
          [54, 82, PINK],
          [82, 60, YELLOW],
          [116, 60, GREEN],
          [145, 84, BLUE],
        ].map(([x, y, color], i) => (
          <circle
            key={i}
            className="skill-blob"
            style={{ animationDelay: `${i * 0.35}s` }}
            cx={x}
            cy={y}
            r={12}
            fill={String(color)}
            stroke={INK}
            strokeWidth={4}
          />
        ))}
      </g>
      <g className="skill-brush">
        <path d="M150 140l28-46a8 8 0 0 1 14 8l-28 46Z" fill={YELLOW} {...OUTLINE} />
        <path d="M150 140l14 8c0 18-12 30-32 30 8-8 6-14 6-22 0-9 5-15 12-16Z" fill={PINK} {...OUTLINE} />
      </g>
    </>
  );
}

/** A phone in love with its own feed. */
function PhoneArt() {
  return (
    <>
      <g className="skill-sway">
        <rect x={52} y={18} width={96} height={164} rx={20} fill={INK} {...OUTLINE} />
        <rect x={62} y={32} width={76} height={132} rx={10} fill={CREAM} />
        <circle cx={75} cy={46} r={7} fill={PINK} />
        <path d="M88 46h34" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        <rect x={68} y={60} width={64} height={66} rx={10} fill={YELLOW} {...OUTLINE} />
        <Face x={100} y={92} size={1.05} />
        <path d="M70 142h30M70 153h18" stroke={INK} strokeWidth={5} strokeLinecap="round" />
      </g>
      {[
        [150, 128, PINK, 1.15, 0],
        [166, 78, GREEN, 0.8, 0.5],
        [36, 92, PINK, 0.85, 0.25],
      ].map(([x, y, color, size, delay], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${size})`}>
          <path
            className="skill-hop"
            style={{ animationDelay: `${-Number(delay)}s` }}
            d="M0 16C-26-2-18-20-8-20-3-20 0-15 0-12 0-15 3-20 8-20 18-20 26-2 0 16Z"
            fill={String(color)}
            {...OUTLINE}
          />
        </g>
      ))}
    </>
  );
}

/** A clapperboard calling the shots. */
function ReelArt() {
  return (
    <>
      <g className="skill-clap">
        <path d="M30 66L160 34l6 24L36 90Z" fill={CREAM} {...OUTLINE} />
        <path d="M52 61l16 21M84 53l16 21M116 45l16 21" stroke={INK} strokeWidth={12} />
      </g>
      <rect x={32} y={80} width={136} height={92} rx={14} fill={INK} {...OUTLINE} />
      <rect x={42} y={90} width={116} height={72} rx={8} fill={PINK} />
      <Face x={88} y={124} size={1.2} />
      <g className="skill-blob">
        <path d="M128 112l20 13-20 13Z" fill={YELLOW} {...OUTLINE} />
      </g>
    </>
  );
}

const PETALS = Array.from({ length: 24 }, (_, i) => {
  const angle = (i / 24) * Math.PI * 2;
  const reach = i % 2 ? 66 : 82;
  return `${(100 + Math.cos(angle) * reach).toFixed(1)},${(100 + Math.sin(angle) * reach).toFixed(1)}`;
}).join(" ");

const SCENES: Record<string, () => React.JSX.Element> = {
  layout: LayoutArt,
  route: RouteArt,
  code: CodeArt,
  palette: PaletteArt,
  phone: PhoneArt,
  video: ReelArt,
};

/** A small moving illustration for a skill. Icons without a drawing of their
    own bounce on a turning starburst. */
export function SkillArt({ name, icon: Icon }: { name: string; icon: LucideIcon }) {
  const Scene = Object.hasOwn(SCENES, name) ? SCENES[name] : null;
  return (
    <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden>
      {Scene ? (
        <Scene />
      ) : (
        <>
          <polygon className="art-spin" points={PETALS} fill={CREAM} {...OUTLINE} />
          <g className="skill-hop">
            <Icon x={62} y={62} width={76} height={76} color={INK} strokeWidth={2} />
          </g>
        </>
      )}
    </svg>
  );
}
