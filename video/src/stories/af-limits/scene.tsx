import { AbsoluteFill } from "remotion";
import { between, c, fly, Label, mix, ramp, type Point, type SceneProps } from "../kit";

// A quote leaves a school poster and turns into a kite. Clouds hide the strings, so
// every kite looks the same. When the clouds move away, one string is tied to an
// old newspaper, and the string of the quote is tied to nothing.

const T = { asked: 6.8, nobody: 8.8, kites: 11.2, news: 17, quote: 21.4, nothing: 23.9, likely: 25.6, sure: 31.2, source: 35.4 };
const POSTER = { x: 220, y: 80, w: 660, h: 730 };
const QUOTE = { x: 480, y: 246 };
const NEWS = { x: 1480, y: 246 };
const SURE = { x: 974, y: 250 };
const PAPER = { x: 1250, y: 640, w: 460, h: 168 };

/** Sentences that a teacher might have said. Each one sounds as good as the others. */
const LIKELY = [
  ["“The river took", "our homes, but", "not our hope.”"],
  ["“We lost a street,", "but we found", "each other.”"],
  ["“The water rose,", "and so did", "this town.”"],
];
const SWAP = [T.likely + 1.7, T.likely + 3.2, T.likely + 4.7];

/** A little movement in the wind. */
const sway = (now: number, seed: number): Point => ({ x: Math.sin(now * 0.8 + seed) * 9, y: Math.sin(now * 1.1 + seed * 2) * 7 });

function Poster({ t }: { t: number }) {
  const first = ramp(t, 0.2, 0.8) * (1 - ramp(t, T.kites, T.kites + 0.4));
  const again = ramp(t, T.source + 1, T.source + 1.6);
  const quote = ramp(t, 3, 3.3);
  const show = first + again;
  return show > 0 && (
    <div style={{ position: "absolute", left: POSTER.x, top: POSTER.y, width: POSTER.w, height: POSTER.h, opacity: show, borderRadius: 8, background: c.paper, color: c.bg, textAlign: "center" }}>
      <div style={{ marginTop: 34, fontSize: 54, fontWeight: 600 }}>The flood of 1924</div>
      <svg width={POSTER.w} height={210} style={{ position: "absolute", left: 0, top: 124 }} fill={c.paper} stroke={c.paperDim} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round">
        {[130, 290, 450].map((x, i) => (
          <g key={x} transform={`translate(${x} ${i === 1 ? 6 : 26})`}>
            <path d="M0 150v-88l42-40l42 40v88" /><path d="M-12 74l54-52l54 52" fill="none" /><rect x={28} y={72} width={28} height={28} />
          </g>
        ))}
        {[138, 168].map((y, row) => (
          <path key={y} d={`M50 ${y}${"q20 -18 40 0t40 0".repeat(7)}`} stroke={row ? c.blue : c.line2} fill="none" strokeWidth={7} />
        ))}
        <rect x={40} y={186} width={580} height={24} fill={c.paper} stroke="none" />
      </svg>
      {again === 0 ? (
        <>
          <div style={{ position: "absolute", left: 30, right: 30, top: 366, fontSize: 52, lineHeight: 1.25, fontWeight: 600, opacity: quote }}>{LIKELY[0].map((l) => <div key={l}>{l}</div>)}</div>
          <div style={{ position: "absolute", left: 30, right: 30, top: 610, fontSize: 32, color: c.paperDim, opacity: ramp(t, 4.4, 4.9) }}>The town's schoolteacher, 1924</div>
        </>
      ) : (
        <>
          <div style={{ position: "absolute", left: 30, right: 30, top: 386, fontSize: 52, lineHeight: 1.25, fontWeight: 600 }}>The water reached<br />Main Street.</div>
          <div style={{ position: "absolute", left: 90, right: 90, top: 600, padding: "14px 0", borderRadius: 8, fontSize: 32, fontWeight: 600, background: c.yellow, opacity: ramp(t, T.source + 2.6, T.source + 3) }}>Source: town newspaper, 1924</div>
        </>
      )}
    </div>
  );
}

/** Where the quote came from, and where people look for it. */
function Search({ t }: { t: number }) {
  const app = between(t, 0.7, T.asked - 0.1, 0.4);
  const visitor = between(t, T.asked + 0.3, T.kites + 0.3, 0.35);
  const k = ramp(t, 2.3, 3.1);
  const at = fly({ x: 1090, y: 226 }, { x: POSTER.x + 80, y: 446 }, k, 50);
  const bubble = { position: "absolute", left: 1040, borderRadius: 24, borderBottomLeftRadius: 5, fontSize: 42, lineHeight: 1.35 } as const;
  return (
    <>
      <div style={{ opacity: app }}>
        <Label x={1040} y={130}>The app's answer</Label>
        <div style={{ ...bubble, top: 186, width: 620, boxSizing: "border-box", padding: "34px 44px", background: c.bg2, border: `2px solid ${c.line2}` }}>{LIKELY[0].map((l) => <div key={l}>{l}</div>)}
          <div style={{ marginTop: 18, fontSize: 32, color: c.dim }}>The town's schoolteacher</div>
        </div>
      </div>
      {k > 0 && k < 1 && (
        <div style={{ position: "absolute", left: at.x, top: at.y, padding: "16px 28px", borderRadius: 10, background: c.yellow, color: c.onYellow, fontSize: 42, lineHeight: 1.3, fontWeight: 600 }}>{LIKELY[0].map((l) => <div key={l}>{l}</div>)}</div>
      )}
      <div style={{ opacity: visitor }}>
        <Label x={1040} y={130}>A visitor at the school fair</Label>
        <div style={{ ...bubble, top: 186, padding: "24px 40px", background: c.line, whiteSpace: "nowrap" }}>Where is this quote from?</div>
        {["Newspapers from 1924", "Town records", "The library"].map((place, i) => (
          <div key={place} style={{ position: "absolute", left: 1040, top: 370 + i * 116, width: 700, height: 92, boxSizing: "border-box", padding: "0 34px", borderRadius: 12, border: `2px solid ${c.line2}`, display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 36, opacity: ramp(t, T.asked + 0.9 + i * 0.3, T.asked + 1.3 + i * 0.3) }}>
            {place}
            <span style={{ color: c.red, opacity: ramp(t, T.nobody + i * 0.4, T.nobody + 0.3 + i * 0.4) }}>Not there</span>
          </div>
        ))}
      </div>
    </>
  );
}

/** A paper kite. Its string starts at the lowest point, 210 below the middle. */
function Kite({ x, y, size = 1, opacity = 1, texts }: Point & { size?: number; opacity?: number; texts: { lines: string[]; opacity: number }[] }) {
  return opacity > 0 && (
    <div style={{ position: "absolute", left: x, top: y, opacity, transform: `scale(${size})` }}>
      <svg width={560} height={380} viewBox="-280 -160 560 380" style={{ position: "absolute", left: -280, top: -160 }} strokeLinejoin="round" strokeWidth={4}>
        <path d="M0 -150L270 -10L0 210L-270 -10z" fill={c.paper} stroke={c.blue} />
        <path d="M0 -150v34M0 210v-64M-270 -10h34M270 -10h-34" stroke={c.dim} />
      </svg>
      {texts.map(({ lines, opacity: o }) => (
        <div key={lines[0]} style={{ position: "absolute", left: -200, width: 400, top: -76, textAlign: "center", color: c.bg, fontSize: 34, lineHeight: "44px", fontWeight: 600, opacity: o }}>{lines.map((l) => <div key={l}>{l}</div>)}</div>
      ))}
    </div>
  );
}

const line = (a: Point, b: Point, bend: number) => `M${a.x} ${a.y}Q${(a.x + b.x) / 2 + bend} ${(a.y + b.y) / 2} ${b.x} ${b.y}`;
/** The point at `k` along that same curve. */
const along = (a: Point, b: Point, bend: number, k: number): Point => {
  const mid = { x: (a.x + b.x) / 2 + bend, y: (a.y + b.y) / 2 };
  const at = (p: number, q: number, r: number) => (1 - k) ** 2 * p + 2 * k * (1 - k) * q + k * k * r;
  return { x: at(a.x, mid.x, b.x), y: at(a.y, mid.y, b.y) };
};

/** A bank of cloud, wide enough to hide everything under one kite. */
function Cloud({ x, opacity }: { x: number; opacity: number }) {
  return (
    <g fill={c.bg3} opacity={opacity} transform={`translate(${x} 0)`}>
      <rect x={-340} y={610} width={680} height={206} rx={100} />
      <circle cx={-170} cy={640} r={104} /><circle cx={0} cy={610} r={126} /><circle cx={175} cy={645} r={100} />
    </g>
  );
}

function Kites({ t, now, ending }: SceneProps) {
  const leave = ramp(t, T.source, T.source + 1);
  const a = sway(now, 1), b = sway(now, 4), d = sway(now, 7);

  // The quote lifts off from its place on the poster.
  const rise = ramp(t, T.kites + 0.5, T.kites + 1.6);
  const lifted = fly({ x: POSTER.x + POSTER.w / 2, y: 520 }, QUOTE, rise, 0);
  const quote = { x: lifted.x + a.x * rise - leave * 160, y: lifted.y + a.y * rise - leave * 500 };
  const newsRise = ramp(t, T.kites + 1, T.kites + 2.1);
  const news = { x: NEWS.x + b.x, y: mix(520, NEWS.y, newsRise) + b.y };
  const sureRise = ramp(t, T.sure + 1.9, T.sure + 2.8);
  const sure = { x: SURE.x + d.x, y: mix(470, SURE.y, sureRise) + d.y - leave * 500 };

  const quoteTop = { x: quote.x, y: quote.y + 210 }, quoteEnd = { x: quote.x + 30 + a.y, y: Math.min(quote.y + 440, 770) };
  const newsTop = { x: news.x, y: news.y + 210 }, knot = { x: NEWS.x, y: PAPER.y };
  const sureTop = { x: sure.x, y: sure.y + 155 }, sureEnd = { x: sure.x - 20 + d.y, y: Math.min(sure.y + 290, 640) };

  const downNews = ramp(t, T.news + 0.6, T.news + 2);
  const downQuote = ramp(t, T.quote + 0.7, T.nothing);
  const checkNews = ramp(t, T.source + 0.2, T.source + 1.1);
  const nothing = ramp(t, T.nothing, T.nothing + 0.3) * (1 - leave);
  const tied = ramp(t, T.news + 2, T.news + 2.3);
  const toPoster = ramp(t, T.source + 1.8, T.source + 2.6);
  const cloudIn = ramp(t, T.kites + 0.4, T.kites + 1.1);
  const offNews = ramp(t, T.news + 0.1, T.news + 0.9), offQuote = ramp(t, T.quote + 0.1, T.quote + 0.9);

  // Each sentence fades before the next one comes, and the first one comes back.
  const show = (i: number) => (i ? ramp(t, SWAP[i - 1] + 0.3, SWAP[i - 1] + 0.55) : 1) * (1 - ramp(t, SWAP[i], SWAP[i] + 0.25)) + (i ? 0 : ramp(t, SWAP[2] + 0.3, SWAP[2] + 0.55));
  const dot = (p: Point, k: number) => k > 0 && k < 1 && <circle cx={p.x} cy={p.y} r={13} fill={c.yellow} />;
  const loose = (p: Point, r: number, o: number) => <circle cx={p.x} cy={p.y + r * 0.5} r={r} fill="none" stroke={c.red} strokeWidth={4} strokeDasharray="11 10" opacity={o} />;
  return (
    <>
      {/* the newspaper waits behind the clouds */}
      <div style={{ position: "absolute", left: PAPER.x, top: PAPER.y, width: PAPER.w, height: PAPER.h, boxSizing: "border-box", padding: "24px 20px", borderRadius: 6, background: c.paper, color: c.bg, textAlign: "center", opacity: ramp(t, T.kites + 1.2, T.kites + 1.4) }}>
        <div style={{ fontSize: 27, color: c.paperDim }}>Town newspaper, 1924</div>
        <div style={{ marginTop: 10, paddingTop: 12, borderTop: `3px solid ${c.paperDim}`, fontSize: 34, fontWeight: 600 }}>Water reaches Main Street</div>
      </div>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }} fill="none" strokeLinecap="round">
        <g opacity={rise * (1 - leave)}>
          <path d={line(quoteTop, quoteEnd, 34)} stroke={c.blue} strokeWidth={4} />
          {loose(quoteEnd, 40, nothing)}
          {dot(along(quoteTop, quoteEnd, 34, downQuote), downQuote)}
        </g>
        <g opacity={newsRise}>
          <path d={line(newsTop, knot, -30)} stroke={tied > 0.5 ? c.yellow : c.blue} strokeWidth={tied > 0.5 ? 6 : 4} />
          <circle cx={knot.x} cy={knot.y} r={13} fill={c.yellow} opacity={tied} />
          {dot(along(newsTop, knot, -30, downNews), downNews)}
          {dot(along(newsTop, knot, -30, checkNews), checkNews)}
        </g>
        <g opacity={ramp(t, T.sure + 1.9, T.sure + 2.1) * (1 - leave)}>
          <path d={line(sureTop, sureEnd, -18)} stroke={c.blue} strokeWidth={4} />
          {loose(sureEnd, 28, ramp(t, T.sure + 2.9, T.sure + 3.2))}
        </g>
        {/* the same source now holds the poster's sentence */}
        <path d={`M${PAPER.x} 730Q${mix(PAPER.x, 800, toPoster / 2)} ${730 + toPoster * 30} ${mix(PAPER.x, 794, toPoster)} ${mix(730, 715, toPoster)}`} stroke={c.yellow} strokeWidth={6} opacity={toPoster > 0 ? 1 - ending : 0} />
        <Cloud x={QUOTE.x - offQuote * 200} opacity={cloudIn * (1 - offQuote)} />
        <Cloud x={NEWS.x - 20 + offNews * 200} opacity={cloudIn * (1 - offNews)} />
      </svg>
      <div style={{ position: "absolute", left: 590, top: 690, fontSize: 38, fontWeight: 600, color: c.red, whiteSpace: "nowrap", opacity: nothing * (1 - ramp(t, T.sure - 0.1, T.sure + 0.2)) }}>Tied to nothing</div>
      <div style={{ position: "absolute", left: 770, width: 400, top: 530, textAlign: "center", fontSize: 38, lineHeight: 1.3, opacity: between(t, SWAP[0] + 0.3, T.sure, 0.3) }}>Each of these<br />sounds likely.</div>
      <div style={{ position: "absolute", left: 830, top: 660, padding: "18px 32px", borderRadius: 24, borderBottomRightRadius: 5, background: c.line, fontSize: 40, whiteSpace: "nowrap", opacity: between(t, T.sure + 0.5, T.source + 0.3, 0.35) }}>Are you sure?</div>

      <Kite {...quote} size={mix(0.75, 1, rise)} opacity={ramp(t, T.kites + 0.5, T.kites + 0.8) * (1 - leave)} texts={LIKELY.map((lines, i) => ({ lines, opacity: show(i) }))} />
      <Kite {...news} size={mix(0.75, 1, newsRise)} opacity={ramp(t, T.kites + 1, T.kites + 1.4)} texts={[{ lines: ["The water", "reached", "Main Street."], opacity: 1 }]} />
      <Kite {...sure} size={0.74} opacity={ramp(t, T.sure + 1.9, T.sure + 2.3) * (1 - leave)} texts={[{ lines: ["Yes, I'm sure.", "The teacher", "said it."], opacity: 1 }]} />
    </>
  );
}

export function Scene({ t, now, ending }: SceneProps) {
  return (
    <>
      <AbsoluteFill style={{ opacity: 1 - ending }}>
        <Poster t={t} />
        <Search t={t} />
      </AbsoluteFill>
      <Kites t={t} now={now} ending={ending} />
    </>
  );
}
