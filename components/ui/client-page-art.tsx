/* The same client page drawn twice out of plain shapes: once neglected
   (washed-out, crooked, half-broken) and once tidy and vivid. */

export const ART_WIDTH = 960;
export const ART_HEIGHT = 640;

const VIVID = {
  paper: "#fff8ea",
  ink: "#2b2f55",
  soft: "#e9dcc6",
  pink: "#ff5fa8",
  yellow: "#ffd23f",
  mint: "#22c3a0",
  blue: "#4b7bec",
  orange: "#ff8a4c",
  purple: "#8e6bff",
  white: "#ffffff",
};
type Palette = typeof VIVID;

const FADED: Palette = {
  paper: "#b8b3a9",
  ink: "#66645f",
  soft: "#a39e94",
  pink: "#a0928f",
  yellow: "#aca58f",
  mint: "#8b9790",
  blue: "#868b92",
  orange: "#a3968a",
  purple: "#918d95",
  white: "#c6c2ba",
};

const TILE_W = 205;
const TILE_H = 150;

/** Art for each post, drawn around the tile's centre. */
const POSTS: ((c: Palette) => { bg: string; art: React.ReactNode })[] = [
  (c) => ({
    bg: c.pink,
    art: (
      <g className="art-spin">
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <circle key={a} cx={0} cy={-32} r={19} fill={c.white} transform={`rotate(${a})`} />
        ))}
        <circle r={18} fill={c.yellow} />
      </g>
    ),
  }),
  (c) => ({
    bg: c.yellow,
    art: (
      <>
        {[62, 46, 30, 14].map((r, i) => (
          <path
            key={r}
            d={`M${-r} 34A${r} ${r} 0 0 1 ${r} 34Z`}
            fill={[c.pink, c.orange, c.mint, c.yellow][i]}
          />
        ))}
      </>
    ),
  }),
  (c) => ({
    bg: c.mint,
    art: (
      <path
        className="art-pulse"
        d="M0 46C-62 4-40-42-14-36C-4-34 0-24 0-20C0-24 4-34 14-36C40-42 62 4 0 46Z"
        fill={c.white}
      />
    ),
  }),
  (c) => ({
    bg: c.blue,
    art: (
      <>
        <circle className="art-pulse" cx={48} cy={-32} r={17} fill={c.yellow} />
        <path d="M-86 75L-40-14L8 75Z" fill={c.white} />
        <path d="M-30 75L30-2L86 75Z" fill={c.mint} />
      </>
    ),
  }),
  (c) => ({
    bg: c.purple,
    art: (
      <>
        <path d="M-66 0Q0-62 66 0Q0 62-66 0Z" fill={c.white} />
        <circle className="art-look" r={24} fill={c.ink} />
        <circle className="art-look" cx={8} cy={-8} r={7} fill={c.white} />
      </>
    ),
  }),
  (c) => ({
    bg: c.orange,
    art: (
      <g className="art-spin">
        <polygon
          points="0,-52 14,-18 50,-16 22,7 31,42 0,22 -31,42 -22,7 -50,-16 -14,-18"
          fill={c.yellow}
        />
      </g>
    ),
  }),
  (c) => ({
    bg: c.white,
    art: (
      <>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect
            key={i}
            x={-60 + (i % 3) * 42}
            y={-40 + Math.floor(i / 3) * 42}
            width={36}
            height={36}
            rx={i % 2 ? 18 : 6}
            fill={[c.pink, c.blue, c.yellow, c.mint, c.orange, c.purple][i]}
          />
        ))}
      </>
    ),
  }),
  (c) => ({
    bg: c.ink,
    art: (
      <>
        <rect x={-13} y={-10} width={26} height={52} rx={6} fill={c.pink} />
        <path d="M-46-10A46 46 0 0 1 46-10Z" fill={c.yellow} />
        <circle cx={-20} cy={-26} r={7} fill={c.white} />
        <circle cx={14} cy={-34} r={8} fill={c.white} />
      </>
    ),
  }),
];

const tileCentre = (i: number) => ({
  x: 40 + TILE_W / 2 + (i % 4) * (TILE_W + 20),
  y: 300 + TILE_H / 2 + Math.floor(i / 4) * (TILE_H + 20),
});

/** Where each post ended up on the neglected page: dx, dy, tilt, scale. */
const MESS = [
  [14, 12, -9, 0.92],
  [-34, -34, 7, 1.08],
  [18, 30, 13, 0.8],
  [-10, -22, -6, 1],
  [36, -18, 8, 1.1],
  [6, 24, -15, 0.78],
  [-40, -12, 5, 1.05],
  [-14, 6, -11, 0.88],
];

function Avatar({ c, happy }: { c: Palette; happy: boolean }) {
  return (
    <>
      <circle r={66} fill={c.paper} />
      <circle r={56} fill={c.yellow} />
      <circle cx={-19} cy={-10} r={6.5} fill={c.ink} />
      <circle cx={19} cy={-10} r={6.5} fill={c.ink} />
      <path
        d={happy ? "M-26 12Q0 44 26 12Z" : "M-22 28Q0 6 22 28"}
        fill={happy ? c.ink : "none"}
        stroke={c.ink}
        strokeWidth={6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {happy ? (
        <>
          <circle cx={-36} cy={10} r={8} fill={c.pink} opacity={0.6} />
          <circle cx={36} cy={10} r={8} fill={c.pink} opacity={0.6} />
        </>
      ) : null}
    </>
  );
}

export function PageAfter() {
  const c = VIVID;
  return (
    <>
      {/* cover */}
      <rect width={ART_WIDTH} height={190} fill={c.blue} />
      <circle className="art-pulse" cx={760} cy={72} r={42} fill={c.yellow} />
      <path d="M0 190V130Q120 70 240 130T480 130T720 130T960 130V190Z" fill={c.mint} />
      <path d="M0 190V164Q120 120 240 164T480 164T720 164T960 164V190Z" fill={c.pink} />
      {[
        [300, 50],
        [470, 84],
        [600, 40],
      ].map(([x, y]) => (
        <g key={x} fill={c.white}>
          <circle cx={x} cy={y} r={15} />
          <circle cx={x + 20} cy={y - 7} r={19} />
          <circle cx={x + 42} cy={y} r={15} />
        </g>
      ))}
      {/* profile */}
      <g transform="translate(118 206)">
        <Avatar c={c} happy />
      </g>
      <rect x={204} y={212} width={190} height={22} rx={11} fill={c.ink} />
      <rect x={204} y={246} width={128} height={12} rx={6} fill={c.soft} />
      {[c.pink, c.mint, c.orange].map((fill, i) => (
        <g key={fill} transform={`translate(${462 + i * 74} 234)`}>
          <circle r={11} fill={fill} />
          <rect x={18} y={-5} width={30} height={10} rx={5} fill={c.soft} />
        </g>
      ))}
      <rect x={704} y={214} width={116} height={42} rx={21} fill={c.pink} />
      <rect x={734} y={230} width={56} height={10} rx={5} fill={c.white} />
      <rect x={834} y={214} width={86} height={42} rx={21} fill={c.yellow} />
      <rect x={858} y={230} width={38} height={10} rx={5} fill={c.ink} />
      {/* posts */}
      {POSTS.map((post, i) => {
        const { bg, art } = post(c);
        const { x, y } = tileCentre(i);
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <rect x={-TILE_W / 2} y={-TILE_H / 2} width={TILE_W} height={TILE_H} rx={20} fill={bg} />
            {art}
          </g>
        );
      })}
    </>
  );
}

export function PageBefore() {
  const c = FADED;
  return (
    <>
      {/* cover, slipped off its corner */}
      <g transform="rotate(-2.4)">
        <rect x={-20} y={-20} width={1000} height={188} fill={c.blue} />
        <path d="M-20 168V140Q90 60 200 140T400 128T660 146T980 120V168Z" fill={c.mint} />
        <circle cx={420} cy={44} r={30} fill={c.yellow} />
      </g>
      {/* cobweb */}
      <g stroke={c.white} strokeWidth={2} fill="none">
        <path d="M960 0L800 20M960 0L826 92M960 0L890 142M960 0L946 160" />
        <path d="M900 8Q904 24 910 34Q922 48 934 52Q946 56 955 58" />
        <path d="M850 14Q858 40 876 58Q896 84 922 94Q940 100 951 104" />
      </g>
      {/* profile */}
      <g transform="translate(176 224) rotate(-14) scale(.86)">
        <Avatar c={c} happy={false} />
      </g>
      <rect x={258} y={206} width={226} height={18} rx={3} fill={c.ink} transform="rotate(5 258 206)" />
      <rect x={246} y={258} width={84} height={16} rx={3} fill={c.soft} transform="rotate(-7 246 258)" />
      <rect x={392} y={262} width={150} height={9} fill={c.soft} transform="rotate(3 392 262)" />
      <g className="art-swing">
        <rect x={610} y={196} width={150} height={34} fill={c.pink} transform="rotate(9 610 196)" />
      </g>
      <rect x={800} y={236} width={70} height={52} fill={c.yellow} transform="rotate(-12 800 236)" />
      {/* posts */}
      {POSTS.map((post, i) => {
        const { bg, art } = post(c);
        const { x, y } = tileCentre(i);
        const [dx, dy, tilt, scale] = MESS[i];
        const missing = i === 3 || i === 5;
        return (
          <g
            key={i}
            transform={`translate(${x + dx} ${y + dy}) rotate(${tilt}) scale(${scale})`}
          >
            <g className={i === 1 || i === 6 ? "art-swing" : undefined}>
              <rect
                x={-TILE_W / 2}
                y={-TILE_H / 2}
                width={TILE_W}
                height={TILE_H}
                rx={i % 3 ? 4 : 0}
                fill={missing ? c.soft : bg}
                stroke={c.ink}
                strokeWidth={missing ? 4 : 0}
                strokeDasharray="12 10"
              />
              {missing ? (
                <path d="M-22-22L22 22M22-22L-22 22" stroke={c.ink} strokeWidth={8} strokeLinecap="round" />
              ) : (
                <g transform={`translate(${(i % 3) * 16 - 14} 8) scale(${i % 2 ? 1.15 : 0.75})`}>{art}</g>
              )}
            </g>
          </g>
        );
      })}
      {/* lost shapes */}
      <polygon points="560,300 586,344 534,344" fill={c.ink} opacity={0.5} />
      <circle cx={30} cy={470} r={20} fill={c.orange} />
      <rect x={470} y={604} width={52} height={52} fill={c.purple} transform="rotate(28 470 604)" />
    </>
  );
}

export const CONFETTI_COLORS = [
  VIVID.pink,
  VIVID.yellow,
  VIVID.mint,
  VIVID.blue,
  VIVID.orange,
  VIVID.purple,
];
export const PAPER = { before: FADED.paper, after: VIVID.paper };
