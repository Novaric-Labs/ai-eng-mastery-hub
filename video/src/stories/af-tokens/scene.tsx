import { AbsoluteFill } from "remotion";
import { between, Bubble, c, display, Label, mix, ramp, Wrong, type SceneProps } from "../kit";

// Metal letters for a shop sign. On your side every letter lies on its own. On
// the model's side the same letters snap together into closed pieces, so nobody
// can count what's inside until they are spread out again.

const T = { ask: 3.7, five: 6.3, order: 8.2, gap: 10.6, why: 12.6, you: 14.8, pieces: 18.3, closed: 24.5, spread: 31, six: 36, pay: 37.6 };
const X = 720;
const PITCH = 120;
const TILE = 104;
const WORDS = ["Evergreen", "Gardeners"];
/** One way to cut the two words. Every model has its own. */
const PIECES = [{ row: 0, from: 0, to: 3 }, { row: 0, from: 4, to: 8 }, { row: 1, from: 0, to: 5 }, { row: 1, from: 6, to: 8 }];
const LETTERS = WORDS.flatMap((word, row) => [...word].map((ch, col) => ({ ch, row, col })));
const isE = (ch: string) => ch.toLowerCase() === "e";
/** How wide each letter is when it stands in a word. */
const WIDTH: Record<string, number> = { E: 44, v: 42, e: 46, r: 33, g: 49, n: 47, G: 60, a: 49, d: 49, s: 37 };
const widthOf = (letters: { ch: string }[]) => letters.reduce((sum, l) => sum + WIDTH[l.ch], 0);
/** The sixth E is the one that Tom didn't order. */
const MISSING = LETTERS.map((l, i) => ({ ...l, i })).filter((l) => isE(l.ch))[5].i;
const eNumber = (i: number) => LETTERS.slice(0, i + 1).filter((l) => isE(l.ch)).length;

function Tile({ x, y, ch, w = TILE, opacity = 1, lit = 0, ink = 1, bare = 0 }: {
  x: number; y: number; ch: string; w?: number; opacity?: number; lit?: number; ink?: number; bare?: number;
}) {
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <rect width={w} height={TILE} rx={10} fill={c.line2} opacity={1 - bare} />
      <rect width={w} height={TILE} rx={10} fill={c.yellow} opacity={lit} />
      <text x={w / 2} y={74} textAnchor="middle" fontFamily={display} fontSize={74} fontWeight={600} fill={lit > 0.5 ? c.onYellow : c.text} opacity={ink}>{ch}</text>
    </g>
  );
}

/** The shop that the sign hangs on. */
const Shop = ({ opacity }: { opacity: number }) => (
  <g opacity={opacity}>
    <rect x={X - 10} y={446} width={1090} height={384} fill={c.bg2} />
    {Array.from({ length: 10 }, (_, i) => (
      <path key={i} d={`M${X - 10 + i * 109} 446h109v64a54.5 40 0 0 1 -109 0Z`} fill={i % 2 ? c.line : c.dim} />
    ))}
    <rect x={X + 40} y={590} width={360} height={190} rx={6} fill={c.bg3} stroke={c.line2} strokeWidth={4} />
    <rect x={X + 670} y={590} width={360} height={190} rx={6} fill={c.bg3} stroke={c.line2} strokeWidth={4} />
    <rect x={X + 450} y={580} width={170} height={250} rx={6} fill={c.line} stroke={c.line2} strokeWidth={4} />
    <circle cx={X + 594} cy={710} r={8} fill={c.dim} />
    {/* plants in both windows */}
    {[110, 220, 330, 740, 850, 960].map((x, i) => (
      <g key={x} transform={`translate(${X + x} 780)`}>
        <path d="M-26 -44H26L18 0H-18Z" fill={c.line2} />
        {[-32, 0, 32].map((a) => <ellipse key={a} cy={-84} rx={12} ry={i % 2 ? 44 : 36} fill={c.blue} opacity={0.75} transform={`rotate(${a} 0 -44)`} />)}
      </g>
    ))}
  </g>
);

/** Every letter on its own: the sign at first, then the letters as you see them. */
function Sign({ t }: { t: number }) {
  const bench = ramp(t, T.you, T.you + 1) * (1 - ramp(t, T.pay, T.pay + 0.9));
  const top = mix(176, 120, bench);
  const fixed = ramp(t, T.pay + 1.6, T.pay + 2.6);
  return (
    <g>
      <rect x={X - 10} y={top - 20} width={1090} height={272} rx={14} fill={c.bg3} stroke={c.line2} strokeWidth={4} opacity={ramp(t, 0.1, 0.6) * (1 - bench)} />
      {LETTERS.map((l, i) => {
        const late = l.row * 9 + l.col;
        // The plan is drawn first. The metal letters arrive once Tom has ordered them.
        const plan = ramp(t, 0.5 + late * 0.07, 0.9 + late * 0.07);
        const metal = ramp(t, T.order + 0.3 + late * 0.07, T.order + 0.8 + late * 0.07);
        const at = { x: X + l.col * PITCH, y: top + l.row * 126 };
        if (i !== MISSING) {
          const lit = isE(l.ch) ? between(t, T.ask + 0.8, T.order + 0.2, 0.4) * 0.999 : 0;
          return <Tile key={i} {...at} ch={l.ch} bare={1 - metal} ink={plan * mix(1, Math.max(0.35, metal), ramp(t, T.order, T.order + 0.3))} lit={lit} />;
        }
        const gap = ramp(t, T.gap - 0.3, T.gap) * (1 - ramp(t, T.you, T.you + 0.5));
        const back = ramp(t, T.you + 0.3, T.you + 1) * (1 - ramp(t, T.pay, T.pay + 0.4));
        // The sixth E arrives from below, so it never covers another letter.
        const piece = { x: at.x, y: mix(620, at.y, fixed) };
        return (
          <g key={i}>
            <Tile {...at} ch={l.ch} bare={1} ink={plan * (1 - ramp(t, T.order, T.order + 0.5))} lit={between(t, T.ask + 0.8, T.order + 0.2, 0.4) * 0.999} />
            <Tile {...at} ch={l.ch} opacity={back} />
            <rect x={at.x + 3} y={at.y + 3} width={TILE - 6} height={TILE - 6} rx={8} fill="none" stroke={c.red} strokeWidth={5} strokeDasharray="12 9"
              opacity={Math.max(gap, ramp(t, T.pay + 0.5, T.pay + 1) * (1 - fixed))} />
            <Tile {...piece} ch={l.ch} lit={1} opacity={ramp(t, T.pay + 0.9, T.pay + 1.3)} />
          </g>
        );
      })}
    </g>
  );
}

/** The model's side: letters snap into pieces, the pieces close, and then they are spread out again. */
function Pieces({ t, ending }: { t: number; ending: number }) {
  const again = ramp(t, T.pay + 4.3, T.pay + 5);
  // A copy of the letters slides down to the model's side.
  const down = ramp(t, T.you + 1.7, T.you + 2.9);
  const show = ramp(t, T.you + 1.7, T.you + 1.9) * (1 - ramp(t, T.pay - 0.3, T.pay + 0.2));
  const open = ramp(t, T.spread + 1, T.spread + 2.2);
  const closed = t > T.pay + 1 ? 1 : ramp(t, T.closed + 1.6, T.closed + 2.4) * (1 - ramp(t, T.spread + 0.4, T.spread + 1));
  const opacity = Math.max(show, again);
  if (!opacity) return null;
  const top = mix(mix(120, 500, down), 490, ending);
  return (
    <g opacity={opacity}>
      {PIECES.map((p, n) => {
        const snap = t > T.pay + 1 ? 1 : ramp(t, T.pieces + 1.2 + n * 0.5, T.pieces + 1.9 + n * 0.5) * (1 - open);
        const count = p.to - p.from + 1;
        const wide = count * PITCH - (PITCH - TILE);
        const y = top + p.row * mix(126, 156, open * (1 - again));
        const x = X + p.from * PITCH;
        // Snapped letters sit close together in the middle of their piece.
        const letters = LETTERS.slice(p.row * 9 + p.from, p.row * 9 + p.to + 1);
        const inset = (wide - widthOf(letters)) / 2;
        return (
          <g key={n}>
            <rect x={x} y={y} width={wide} height={TILE} rx={16} fill={c.line2} opacity={snap} />
            <rect x={x + 10} y={y + 10} width={wide - 20} height={TILE - 20} rx={9} fill="none" stroke={c.blue} strokeWidth={3} opacity={closed} />
            {letters.map((l, k) => {
              const i = p.row * 9 + p.from + k;
              const nth = eNumber(i);
              const counted = isE(l.ch) ? ramp(t, T.spread + 1.9 + nth * 0.42, T.spread + 2.2 + nth * 0.42) * (1 - ramp(t, T.pay, T.pay + 0.5)) : 0;
              const w = mix(TILE, WIDTH[l.ch], snap);
              return (
                <g key={k}>
                  <Tile x={mix(x + k * PITCH, x + inset + widthOf(letters.slice(0, k)), snap)} y={y} w={w} ch={l.ch} bare={snap} ink={1 - closed} lit={counted} />
                  {counted > 0 && <text x={x + k * PITCH + TILE / 2} y={y + 138} textAnchor="middle" fontSize={30} fontWeight={600} fill={c.yellow} opacity={counted}>{nth}</text>}
                </g>
              );
            })}
            <text x={x + wide / 2} y={y + 64} textAnchor="middle" fontSize={38} fill={c.text} opacity={between(t, T.closed + 2.5, T.spread + 0.4, 0.4)}>E's: ?</text>
          </g>
        );
      })}
    </g>
  );
}

const Big = ({ top, opacity, children }: { top: number; opacity: number; children: React.ReactNode }) => (
  <div style={{ position: "absolute", left: 0, top, width: 540, opacity, fontFamily: display, fontSize: 60, lineHeight: 1.2, fontWeight: 500 }}>{children}</div>
);

function Talk({ t }: { t: number }) {
  const first = 1 - ramp(t, T.you - 0.1, T.you + 0.4);
  const spread = 1 - ramp(t, T.pay - 0.3, T.pay + 0.1);
  return (
    <div style={{ position: "absolute", left: 120, top: 0, width: 540 }}>
      <Label x={0} y={156} opacity={ramp(t, 0.3, 0.8) * first}>Tom's sign</Label>
      <Bubble y={210} mine opacity={ramp(t, T.ask, T.ask + 0.4) * first}>How many E's do I need for this sign?</Bubble>
      <Bubble y={370} opacity={ramp(t, T.five - 0.2, T.five + 0.1) * first}>You need <Wrong k={ramp(t, T.why, T.why + 0.5)}>five E's</Wrong>.</Bubble>
      <div style={{ position: "absolute", left: 0, top: 500, fontSize: 38, color: c.red, opacity: ramp(t, T.gap, T.gap + 0.4) * first }}>One E is missing.</div>

      <Big top={196} opacity={between(t, T.you + 0.7, T.pay, 0.4)}>You see letters</Big>
      <Big top={540} opacity={between(t, T.pieces + 0.1, T.spread + 0.2, 0.4)}>The model gets pieces</Big>
      <Label x={0} y={704} opacity={between(t, T.pieces + 3, T.spread + 0.2, 0.4)}>An example. Each model cuts differently.</Label>

      <Bubble y={470} mine opacity={ramp(t, T.spread + 0.5, T.spread + 0.9) * spread}>Write out each letter, then count the E's.</Bubble>
      <Bubble y={640} opacity={ramp(t, T.six - 0.2, T.six + 0.1) * spread}>You need <b style={{ color: c.yellow }}>six E's</b>.</Bubble>

      <Label x={0} y={156} opacity={ramp(t, T.pay + 0.4, T.pay + 0.8)}>Tom counts them himself</Label>
      <div style={{ position: "absolute", left: 0, top: 210, fontSize: 40, lineHeight: 1.6, opacity: ramp(t, T.pay + 0.6, T.pay + 1) }}>
        Evergreen: four<br />Gardeners: two
      </div>
    </div>
  );
}

export function Scene({ t, ending }: SceneProps) {
  // At the end the finished sign and the model's pieces shrink to the right.
  const scale = mix(1, 600 / 1090, ending);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(${mix(0, 1200 - (X - 10) * scale, ending)} ${mix(0, 250, ending)}) scale(${scale})`}>
          <Shop opacity={ramp(t, 0.1, 0.7) * (1 - ramp(t, T.you, T.you + 0.6)) + ramp(t, T.pay + 0.1, T.pay + 0.8) * (1 - ramp(t, T.pay + 4, T.pay + 4.4))} />
          <Sign t={t} />
          <Pieces t={t} ending={ending} />
        </g>
      </svg>
      <AbsoluteFill style={{ opacity: 1 - ending }}><Talk t={t} /></AbsoluteFill>
    </>
  );
}
