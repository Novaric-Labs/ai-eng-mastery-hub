import { AbsoluteFill } from "remotion";
import { between, Bubble, c, Dots, display, fly, Label, mix, ramp, Wrong, type SceneProps } from "../kit";

// Three recommended books stand on a library shelf and look equally solid, until
// someone reaches for the third. Then an answer is checked against a real page,
// one sentence at a time, and the sentence that isn't there is taken out.

const T = { reply: 4.5, reach: 8, never: 11.1, likely: 13, sure: 19, check: 24, match: 30, nowhere: 34.2, stop: 35.5 };
const SHELF_Y = 600;
const BOOK = { w: 250, h: 350 };
const BOOKS = [
  { title: "Winter at Gull Rock", x: 960, reach: T.reach + 0.1, fill: c.line2 },
  { title: "The Island Lamp", x: 1290, reach: T.reach + 1.4, fill: c.paperDim },
  { title: "The Keeper's Long Night", x: 1620, reach: T.never - 0.5, fill: c.line2 },
];

const Tick = ({ x, y, k, color = c.blue }: { x: number; y: number; k: number; color?: string }) => (
  <path d={`M${x - 13} ${y}l9 10l18 -21`} fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" opacity={k} />
);
const Cross = ({ x, y, k }: { x: number; y: number; k: number }) => (
  <path d={`M${x - 11} ${y - 11}l22 22M${x + 11} ${y - 11}l-22 22`} stroke={c.red} strokeWidth={5} strokeLinecap="round" opacity={k} />
);

/** A book seen from the front, standing on (x, y). `solid` 0 leaves only a dashed outline. */
function Cover({ x, y, scale = 1, opacity = 1, solid = 1, fill }: { x: number; y: number; scale?: number; opacity?: number; solid?: number; fill: string }) {
  const { w, h } = BOOK;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
      <g opacity={solid}>
        <rect x={-w / 2} y={-h} width={w} height={h} rx={8} fill={fill} />
        <rect x={-w / 2} y={-h} width={22} height={h} rx={8} fill={c.bg} opacity={0.35} />
        {/* a small lighthouse */}
        <g fill={c.text} transform="translate(12 -40)">
          <path d="M-20 0L-12 -74H12L20 0Z" />
          <rect x={-9} y={-98} width={18} height={18} />
          <path d="M-15 -101L0 -116L15 -101Z" />
        </g>
      </g>
      <rect x={-w / 2} y={-h} width={w} height={h} rx={8} fill="none" stroke={c.red} strokeWidth={4} strokeDasharray="14 11" opacity={1 - solid} />
    </g>
  );
}

/** The librarian's hand, reaching up from below. (x, y) is the tip of the fingers. */
function Hand({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} fill={c.paper}>
      {[-36, -14, 8, 30].map((fx, i) => <rect key={fx} x={fx - 9} y={[14, 2, 0, 10][i]} width={18} height={80} rx={9} />)}
      <rect x={-45} y={58} width={84} height={72} rx={22} />
      <rect x={-9} y={-2} width={19} height={64} rx={9} transform="translate(-46 92) rotate(-38) translate(0 -46)" />
      <rect x={-38} y={124} width={70} height={260} rx={10} fill={c.blue} />
    </g>
  );
}

/** How far the third book still looks real. */
const solidity = (t: number) => 1 - ramp(t, T.never, T.never + 0.5) + 0.55 * between(t, T.sure + 2.2, T.check - 0.2, 0.5);

function Shelf({ t }: { t: number }) {
  const gone = ramp(t, T.check, T.check + 0.6);
  if (gone === 1) return null;
  const taken = ramp(t, T.check - 0.1, T.check + 0.9);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: 1 - gone }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <clipPath id="above-board"><rect x={800} y={0} width={1000} height={800} /></clipPath>
        {/* ordinary books on the upper shelf make room for the three that were recommended */}
        {Array.from({ length: 16 }, (_, i) => {
          const h = 250 + ((i * 53) % 90);
          return <rect key={i} x={816 + i * 61} y={SHELF_Y - h} width={51} height={h} rx={5} fill={[c.line, c.bg3, c.bg2][i % 3]} stroke={c.line2} strokeWidth={2} opacity={ramp(t, 0.1 + i * 0.07, 0.6 + i * 0.07) * (1 - ramp(t, T.reply, T.reply + 0.5))} />;
        })}
        {/* the lower shelf is full of ordinary books */}
        {Array.from({ length: 21 }, (_, i) => {
          const h = 108 + ((i * 37) % 40);
          return <rect key={i} x={812 + i * 46.5} y={800 - h} width={38} height={h} rx={4} fill={[c.bg3, c.line, c.bg2][i % 3]} stroke={c.line2} strokeWidth={2} opacity={ramp(t, 0.1 + i * 0.05, 0.6 + i * 0.05)} />;
        })}
        {[SHELF_Y, 800].map((y) => <rect key={y} x={800} y={y} width={1000} height={14} rx={4} fill={c.line2} />)}
        {BOOKS.map((b, i) => {
          const k = ramp(t, T.reply + 0.7 + i * 0.5, T.reply + 1.7 + i * 0.5);
          const at = fly({ x: 560, y: 520 }, { x: b.x, y: SHELF_Y }, k, 120);
          const lift = i < 2 ? between(t, b.reach + 0.5, b.reach + 1.4, 0.4) * 34 : 0;
          return <Cover key={b.title} x={at.x} y={at.y - lift - (i ? 0 : taken * 30)} scale={mix(0.25, 1, k)} opacity={Math.min(1, k * 3)} solid={i < 2 ? 1 : solidity(t)} fill={b.fill} />;
        })}
        {BOOKS.map((b, i) => {
          const end = i < 2 ? b.reach + 1.4 : T.likely;
          const k = between(t, b.reach, end, 0.45);
          // On the third book, the hand closes on nothing and goes straight through.
          const through = i < 2 ? 0 : ramp(t, T.never, T.never + 0.6) * 50;
          return k > 0 && <g key={b.title} clipPath="url(#above-board)"><Hand x={b.x} y={mix(800, 520, k) - through} /></g>;
        })}
        <Tick x={BOOKS[0].x - 88} y={168} k={ramp(t, BOOKS[0].reach + 0.7, BOOKS[0].reach + 1)} />
        <Tick x={BOOKS[1].x - 88} y={168} k={ramp(t, BOOKS[1].reach + 0.7, BOOKS[1].reach + 1)} />
        <Cross x={BOOKS[2].x - 100} y={168} k={ramp(t, T.never + 0.2, T.never + 0.5)} />
      </svg>
      {BOOKS.map((b, i) => {
        const k = ramp(t, T.reply + 1.5 + i * 0.5, T.reply + 1.8 + i * 0.5);
        const lift = i < 2 ? between(t, b.reach + 0.5, b.reach + 1.4, 0.4) * 34 : 0;
        const found = i < 2 ? ramp(t, b.reach + 0.7, b.reach + 1) : ramp(t, T.never + 0.2, T.never + 0.5);
        return (
          <div key={b.title}>
            <div style={{ position: "absolute", left: b.x - 92, width: 205, top: 274 - lift, textAlign: "center", fontFamily: display, fontSize: 31, lineHeight: 1.15, fontWeight: 600, textWrap: "balance", opacity: k } as React.CSSProperties}>{b.title}</div>
            <div style={{ position: "absolute", left: b.x - (i < 2 ? 60 : 74), top: 150, fontSize: 28, whiteSpace: "nowrap", color: i < 2 ? c.text : c.red, opacity: found }}>{i < 2 ? "On the shelf" : "Never written"}</div>
          </div>
        );
      })}
    </div>
  );
}

function Chat({ t, now }: { t: number; now: number }) {
  const first = between(t, 0.2, T.likely, 0.4);
  const second = between(t, T.sure, T.check, 0.4);
  const box = { position: "absolute", left: 120, top: 236, width: 560 } as const;
  return (
    <>
      <div style={{ ...box, opacity: first }}>
        <Label x={0} y={-50}>Library assistant</Label>
        <Bubble y={10} mine opacity={ramp(t, 0.5, 1)}>Can you suggest some books about lighthouse keepers?</Bubble>
        <Bubble y={170} opacity={between(t, 2, T.reply + 0.1, 0.3)}><Dots now={now} /></Bubble>
        <Bubble y={170} opacity={ramp(t, T.reply + 0.1, T.reply + 0.5)}>
          Of course! I recommend:
          {BOOKS.map((b, i) => <div key={b.title} style={{ marginTop: 14, fontWeight: 600, opacity: ramp(t, T.reply + 0.4 + i * 0.5, T.reply + 0.8 + i * 0.5) }}>{b.title}</div>)}
        </Bubble>
      </div>
      <div style={{ ...box, opacity: second }}>
        <Label x={0} y={-50}>Library assistant</Label>
        <Bubble y={10} mine opacity={ramp(t, T.sure + 0.3, T.sure + 0.7)}>Are you sure that “The Keeper's Long Night” exists?</Bubble>
        <Bubble y={170} opacity={between(t, T.sure + 1.1, T.sure + 2.1, 0.25)}><Dots now={now} /></Bubble>
        <Bubble y={170} opacity={ramp(t, T.sure + 2.1, T.sure + 2.5)}><Wrong k={ramp(t, T.sure + 2.9, T.sure + 3.5)}>Yes, I'm sure.</Wrong> It's a much-loved classic.</Bubble>
      </div>
    </>
  );
}

/** The model picks one likely word after another, and the result is a believable title. */
function Likely({ t }: { t: number }) {
  const show = between(t, T.likely + 0.1, T.sure, 0.4);
  const steps = [
    [["Keeper's", 0.9], ["Lighthouse", 0.6], ["Last", 0.3]],
    [["Long", 0.85], ["Last", 0.55], ["Lonely", 0.35]],
    [["Night", 0.95], ["Watch", 0.5], ["Winter", 0.4]],
  ] as [string, number][][];
  const start = (i: number) => T.likely + 0.4 + i * 1.2;
  return show > 0 && (
    <div style={{ position: "absolute", left: 120, top: 186, width: 600, opacity: show }}>
      <Label x={0} y={0}>How the model wrote the third title</Label>
      <div style={{ position: "absolute", top: 54, fontFamily: display, fontSize: 50, fontWeight: 600, whiteSpace: "nowrap" }}>
        The{steps.map((s, i) => <span key={i} style={{ opacity: ramp(t, start(i) + 0.6, start(i) + 0.85) }}> {s[0][0]}</span>)}
      </div>
      <div style={{ position: "absolute", top: 160 }}><Label x={0} y={0}>Likely next words</Label></div>
      {steps.map((words, i) => (
        <div key={i} style={{ position: "absolute", top: 212, opacity: i < 2 ? between(t, start(i), start(i + 1), 0.15) : ramp(t, start(i), start(i) + 0.15) }}>
          {words.map(([word, size], n) => (
            <div key={word} style={{ display: "flex", alignItems: "center", height: 62, fontSize: 34, color: n ? c.dim : c.yellow }}>
              <span style={{ width: 200 }}>{word}</span>
              <span style={{ width: 340 * size * ramp(t, start(i), start(i) + 0.5), height: 16, borderRadius: 8, background: n ? c.line2 : c.yellow }} />
            </div>
          ))}
        </div>
      ))}
      <svg width={60} height={160} style={{ position: "absolute", left: 0, top: 440 }}>
        <Tick x={22} y={24} k={ramp(t, T.likely + 4, T.likely + 4.3)} />
        <Cross x={22} y={88} k={ramp(t, T.likely + 4.7, T.likely + 5)} />
      </svg>
      <div style={{ position: "absolute", left: 60, top: 440, fontSize: 36, opacity: ramp(t, T.likely + 4, T.likely + 4.3) }}>It sounds likely</div>
      <div style={{ position: "absolute", left: 60, top: 504, fontSize: 36, color: c.red, opacity: ramp(t, T.likely + 4.7, T.likely + 5) }}>It isn't real</div>
    </div>
  );
}

const CLAIMS = [
  { text: "It was first published in 1962.", y: 275, line: 318, at: T.match + 0.2 },
  { text: "It's about two keepers on a northern island.", y: 445, line: 432, at: T.match + 1.5 },
  { text: "It won a national book prize.", y: 615, line: 0, at: T.match + 2.9 },
];

/** Every sentence of an answer looks for its place on the real page. */
function Check({ t }: { t: number }) {
  const page = ramp(t, T.check + 0.7, T.check + 1.3);
  const out = ramp(t, T.stop + 0.1, T.stop + 0.8);
  const lost = ramp(t, T.nowhere, T.nowhere + 0.3);
  const scan = ramp(t, CLAIMS[2].at, T.nowhere - 0.1);
  const line = (y: number, text: string, claim?: number) => {
    const found = claim === undefined ? 0 : ramp(t, CLAIMS[claim].at + 0.6, CLAIMS[claim].at + 0.9);
    // Yellow for the match being made now, pale blue for the one already made.
    const next = claim === undefined ? 0 : ramp(t, CLAIMS[claim + 1].at - 0.2, CLAIMS[claim + 1].at + 0.1);
    return (
      <div style={{ position: "absolute", left: 30, top: y - 24, width: 640, padding: "4px 12px", borderRadius: 8, fontSize: 34, lineHeight: 1.3, boxSizing: "border-box" }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: 8, background: c.yellow, opacity: found * (1 - next) }} />
        <div style={{ position: "absolute", inset: 0, borderRadius: 8, background: c.blue, opacity: found * next }} />
        <span style={{ position: "relative" }}>{text}</span>
      </div>
    );
  };
  return page > 0 && (
    <>
      <div style={{ position: "absolute", left: 1100, top: 130 + (1 - page) * 30, width: 700, height: 680, opacity: page, borderRadius: 12, background: c.paper, color: c.bg }}>
        <div style={{ position: "absolute", left: 42, top: 30, fontSize: 27, color: c.paperDim }}>Library catalog</div>
        <div style={{ position: "absolute", left: 42, top: 68, fontFamily: display, fontSize: 46, fontWeight: 600 }}>Winter at Gull Rock</div>
        {/* looking for the last sentence, all the way down the page */}
        <div style={{ position: "absolute", left: 30, right: 30, top: mix(160, 590, scan), height: 50, borderRadius: 8, background: c.red, opacity: 0.6 * between(t, CLAIMS[2].at, T.nowhere + 0.2, 0.25) }} />
        {line(CLAIMS[0].line - 130, "First published in 1962.", 0)}
        {line(CLAIMS[1].line - 130, "Two keepers are cut off by storms on a small northern island.", 1)}
        {line(454, "224 pages, with maps and photographs.")}
        {line(546, "Shelved with books about the sea.")}
      </div>
      <div style={{ opacity: page }}>
        <Label x={120} y={150} opacity={1 - ramp(t, T.stop, T.stop + 0.4)}>The assistant's answer about this book</Label>
        <Label x={120} y={150} opacity={ramp(t, T.stop + 0.7, T.stop + 1.1)}>What the reader sees</Label>
      </div>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {CLAIMS.slice(0, 2).map((claim, i) => {
          const k = ramp(t, claim.at, claim.at + 0.7);
          const next = ramp(t, CLAIMS[i + 1].at - 0.2, CLAIMS[i + 1].at + 0.1);
          return k > 0 && <line key={i} x1={860} y1={claim.y} x2={mix(860, 1130, k)} y2={mix(claim.y, claim.line, k)} stroke={next > 0.5 ? c.blue : c.yellow} strokeWidth={4} />;
        })}
        <line x1={860} y1={CLAIMS[2].y} x2={mix(860, 1085, ramp(t, CLAIMS[2].at, CLAIMS[2].at + 0.4))} y2={mix(CLAIMS[2].y, mix(315, 745, scan), ramp(t, CLAIMS[2].at, CLAIMS[2].at + 0.4))} stroke={c.red} strokeWidth={4} strokeDasharray="12 10" opacity={ramp(t, CLAIMS[2].at, CLAIMS[2].at + 0.1) * (1 - lost)} />
      </svg>
      {CLAIMS.map((claim, i) => {
        const show = ramp(t, T.check + 1.5 + i * 1.1, T.check + 2 + i * 1.1);
        const bad = i === 2;
        return (
          <div key={claim.text} style={{ position: "absolute", left: 120 + (bad ? out * 60 : 0), top: claim.y - 65 + (1 - show) * 20, width: 740, height: 130, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 20, padding: "0 30px", borderRadius: 14, background: c.bg2, border: `3px solid ${bad && lost > 0.5 ? c.red : c.line2}`, fontSize: 35, lineHeight: 1.25, opacity: show * (bad ? 1 - out : 1) }}>
            <span style={{ flex: 1 }}>{claim.text}</span>
            <svg width={44} height={44}>{bad ? <Cross x={22} y={22} k={lost} /> : <Tick x={20} y={22} k={ramp(t, claim.at + 0.7, claim.at + 1)} />}</svg>
          </div>
        );
      })}
      <Label x={120} y={700} opacity={lost * (1 - out)}><span style={{ color: c.red }}>Not on the page</span></Label>
      <div style={{ position: "absolute", left: 120, top: 550, width: 740, height: 130, boxSizing: "border-box", display: "flex", alignItems: "center", padding: "0 30px", borderRadius: 14, border: `3px solid ${c.line2}`, fontSize: 35, color: c.dim, opacity: ramp(t, T.stop + 1, T.stop + 1.5) }}>I couldn't confirm any prizes.</div>
    </>
  );
}

/** The shelf again, quietly: two books and a gap that only looked like one. */
const LastShelf = ({ ending }: { ending: number }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }} opacity={ramp(ending, 0.5, 1)}>
    {BOOKS.map((b, i) => <Cover key={b.title} x={1300 + i * 200} y={640} scale={0.68} solid={i < 2 ? 1 : 0} opacity={i < 2 ? 0.75 : 1} fill={b.fill} />)}
    <rect x={1200} y={640} width={600} height={12} rx={4} fill={c.line2} />
  </svg>
);

export function Scene({ t, now, ending }: SceneProps) {
  return (
    <>
      <AbsoluteFill style={{ opacity: 1 - ramp(ending, 0, 0.6) }}>
        <Shelf t={t} />
        <Chat t={t} now={now} />
        <Likely t={t} />
        <Check t={t} />
      </AbsoluteFill>
      <LastShelf ending={ending} />
    </>
  );
}
