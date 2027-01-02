import { AbsoluteFill } from "remotion";
import { between, Bubble, c, display, fly, Label, Meter, mix, Page, ramp, type SceneProps } from "../kit";

// A sorting machine with a row of lights, one for each thing it can do. At first it
// rereads a page before every message. A small part clipped on top makes the page
// unnecessary, but another light goes dark, so every light has to be tested.

const T = { cost: 6.2, first: 10.2, train: 16.2, free: 21.5, look: 24.5, dark: 26.4, weaker: 27.7, test: 32.7, mixIn: 35.2, back: 37.6 };
const BELT = 650;
const BOX = { x: 640, y: 240, w: 600, h: 430 };
const PART = { x: 1090, y: 196 };
const BINS = ["Delivery", "Returns", "Billing"];
const SKILLS = [
  { name: "Sort messages", before: 83, now: 91, after: 90 },
  { name: "Follow instructions", before: 92, now: 79, after: 91 },
  { name: "Answer in Spanish", before: 94, now: 93, after: 94 },
  { name: "Refuse unsafe requests", before: 98, now: 97, after: 98 },
];
const rowY = (i: number) => 306 + i * 84;

/** When each message goes into the machine: slowly with the page, quickly without it. */
const SLOW = [1.6, 3.4, 5.2, 7, 8.6, 10.2, 11.8, 13.4, 15];
const SENT = [...SLOW, ...Array.from({ length: 42 }, (_, i) => T.free + 0.2 + i * 0.5)];

/** Messages wait in line, pass through the machine and land in a bin. */
function Messages({ t }: { t: number }) {
  return (
    <>
      {SENT.map((s, i) => {
        const waiting = SENT.slice(Math.max(0, i - 7), i).reduce((n, sent) => n + 1 - ramp(t, sent, sent + 0.45), 0);
        const x0 = 575 - waiting * 108;
        const through = ramp(t, s, s + 0.9);
        const out = ramp(t, s + 0.9, s + 1.5);
        if (x0 < 160 || out === 1) return null;
        const at = out > 0 ? fly({ x: 1275, y: BELT - 30 }, { x: 1400 + (i % 3) * 165, y: 730 }, out, 52) : { x: mix(x0, 1275, through), y: BELT - 30 };
        return (
          <g key={i} transform={`translate(${at.x} ${at.y})`} opacity={Math.min(1, (x0 - 160) / 60) * (1 - ramp(out, 0.85, 1))}>
            <rect x={-40} y={-27} width={80} height={54} rx={6} fill={c.bg3} stroke={c.dim} strokeWidth={3} />
            <path d="M-38 -24L0 6L38 -24" fill="none" stroke={c.dim} strokeWidth={3} strokeLinejoin="round" />
          </g>
        );
      })}
    </>
  );
}

function Line({ t }: { t: number }) {
  return (
    <>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Messages t={t} />
        <rect x={120} y={BELT} width={1190} height={12} rx={6} fill={c.line2} />
        {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={150 + i * 102} cy={BELT + 28} r={13} fill="none" stroke={c.line2} strokeWidth={4} />)}
        {BINS.map((b, i) => <path key={b} d={`M${1326 + i * 165} 690L${1338 + i * 165} 790H${1456 + i * 165}L${1468 + i * 165} 690Z`} fill={c.bg2} stroke={c.line2} strokeWidth={4} strokeLinejoin="round" />)}
      </svg>
      {BINS.map((b, i) => <div key={b} style={{ position: "absolute", left: 1320 + i * 165, width: 160, top: 802, textAlign: "center", fontSize: 27, color: c.dim }}>{b}</div>)}
    </>
  );
}

/** The page of examples, read from top to bottom before every message. */
function Examples({ t }: { t: number }) {
  const show = ramp(t, 0.1, 0.6) * (1 - ramp(t, T.free - 0.9, T.free - 0.4));
  const next = SLOW.find((s) => t < s + 0.1) ?? 0;
  const row = next ? ramp(t, next - 0.85, next - 0.7) + ramp(t, next - 0.5, next - 0.35) : 0;
  const rows = [["“Where's my parcel?”", "Delivery"], ["“I'd like to send it back.”", "Returns"], ["“You charged me twice.”", "Billing"]];
  return (
    <>
      <div style={{ position: "absolute", left: 120, top: 180, width: 440, height: 380, borderRadius: 12, background: c.paper, color: c.bg, opacity: show }}>
        <div style={{ position: "absolute", left: 14, right: 14, top: 76 + row * 98, height: 88, borderRadius: 8, background: c.yellow, opacity: next ? between(t, next - 1.2, next + 0.1, 0.15) : 0 }} />
        <div style={{ position: "absolute", left: 30, top: 22, fontFamily: display, fontSize: 36, fontWeight: 600 }}>Examples</div>
        {rows.map(([q, a], i) => (
          <div key={a} style={{ position: "absolute", left: 30, top: 82 + i * 98, fontSize: 30, lineHeight: 1.25 }}>{q}<div style={{ fontWeight: 600 }}>{a}</div></div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 120, top: 180, width: 440, height: 380, boxSizing: "border-box", borderRadius: 12, border: `3px dashed ${c.line2}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 34, color: c.dim, opacity: between(t, T.free, T.weaker, 0.4) }}>No page needed</div>
    </>
  );
}

/** What the page costs, and what to try before training anything. */
function Cost({ t }: { t: number }) {
  const show = ramp(t, 0.3, 0.8) * (1 - ramp(t, T.train - 0.3, T.train));
  const big = Math.max(0, Math.min(1, (t - T.cost) / 3));
  const count = SLOW.filter((s) => t > s).length;
  const shown = big > 0 ? Math.round(mix(count, 500000, big * big)) : count;
  const prompt = ramp(t, T.first + 0.8, T.first + 1.5);
  const cache = ramp(t, T.first + 2, T.first + 2.8);
  const tried = (k: number, text: string) => (
    <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 30, opacity: k }}>
      <svg width={32} height={32}><path d="M4 16l8 9L28 6" fill="none" stroke={c.blue} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" /></svg>{text}
    </div>
  );
  return show > 0 && (
    <div style={{ position: "absolute", left: 1330, top: 180, width: 470, opacity: show }}>
      <div style={{ fontSize: 28, color: c.dim }}>Times the page was read today</div>
      <div style={{ fontFamily: display, fontSize: 84, lineHeight: 1.15, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>{shown.toLocaleString("en-US")}</div>
      <div style={{ marginTop: 20, opacity: ramp(t, T.cost + 0.6, T.cost + 1.1) }}><Meter k={Math.max(0.02, big) - prompt * 0.15 - cache * 0.4} label="Cost of the examples" color={c.red} /></div>
      <div style={{ marginTop: 18, display: "grid", gap: 10 }}>
        {tried(prompt, "Better prompt")}
        {tried(cache, "Caching")}
      </div>
      <div style={{ marginTop: 14, fontSize: 30, color: c.red, opacity: ramp(t, T.first + 3.6, T.first + 4) }}>Still a big bill</div>
    </div>
  );
}

/** The small part: trained on the side, then clipped on top of the machine. */
function Part({ t, x, y }: { t: number; x: number; y: number }) {
  const show = ramp(t, T.train + 0.2, T.train + 0.7);
  const lit = t < T.look || t > T.mixIn + 0.6;
  return (
    <g transform={`translate(${x} ${y})`} opacity={show}>
      <path d="M-46 32V54M0 32V54M46 32V54" stroke={c.dim} strokeWidth={12} />
      <rect x={-78} y={-34} width={156} height={70} rx={12} fill={lit ? c.yellow : c.bg3} stroke={lit ? c.yellow : c.blue} strokeWidth={4} />
      {[-40, 0, 40].map((cx) => <circle key={cx} cx={cx} cy={1} r={9} fill={lit ? c.onYellow : c.blue} />)}
    </g>
  );
}

/** `last` is the quiet copy beside the title. */
function Machine({ t, last }: { t: number; last?: boolean }) {
  const dark = ramp(t, T.dark - 0.1, T.dark + 0.15) * (1 - ramp(t, T.back, T.back + 0.4));
  const clip = ramp(t, T.train + 3.2, T.train + 4.3);
  const at = fly({ x: 1565, y: 380 }, PART, clip, 60);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transform: `translateX(${last ? 560 : 0}px)` }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {clip === 1 && <Part t={t} {...at} />}
        <rect x={BOX.x} y={BOX.y} width={BOX.w} height={BOX.h} rx={20} fill={c.bg2} stroke={c.blue} strokeWidth={4} />
        {SKILLS.map((s, i) => {
          const out = i === 1 ? dark : 0;
          const working = i === 0 && t > T.free && t < T.look ? c.yellow : c.blue;
          // The test visits one light at a time.
          const visit = between(t, T.test + 0.2 + i * 0.5, T.test + 0.8 + i * 0.5, 0.15);
          return (
            <g key={s.name}>
              <circle cx={706} cy={rowY(i)} r={20} fill={working} opacity={1 - out} />
              <circle cx={706} cy={rowY(i)} r={20} fill="none" stroke={c.red} strokeWidth={4} opacity={out} />
              <circle cx={706} cy={rowY(i)} r={32} fill="none" stroke={c.yellow} strokeWidth={5} opacity={visit} />
            </g>
          );
        })}
        {clip < 1 && <Part t={t} {...at} />}
      </svg>
      {SKILLS.map((s, i) => <div key={s.name} style={{ position: "absolute", left: 758, top: rowY(i) - 25, fontSize: 36, whiteSpace: "nowrap", color: i === 1 && dark > 0.5 ? c.red : c.text }}>{s.name}</div>)}
      <Label x={BOX.x} y={186} opacity={last ? 0 : 1}>The model</Label>
      <Label x={1188} y={176} opacity={ramp(t, T.train + 4.3, T.train + 4.7) * (last ? 0 : 1)}>Small add-on</Label>
    </div>
  );
}

/** Pages on their way from the examples into the part. */
function Training({ t }: { t: number }) {
  const first = between(t, T.train + 0.3, T.train + 3.4, 0.4);
  const again = ramp(t, T.mixIn, T.mixIn + 0.4);
  const stream = (start: number, n: number, from: { x: number; y: number }, to: { x: number; y: number }) => Array.from({ length: n }, (_, i) => {
    const k = ramp(t, start + i * 0.3, start + 1 + i * 0.3);
    return k > 0 && k < 1 && <Page key={`${start}-${i}`} {...fly(from, to, k, 130)} scale={1.3} opacity={Math.min(1, k * 6, (1 - k) * 6)} color={c.bg} fill={c.paper} />;
  });
  return (
    <>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {stream(T.train + 0.7, 6, { x: 540, y: 250 }, { x: 1565, y: 360 })}
        {stream(T.mixIn + 0.4, 5, { x: 500, y: 300 }, { x: PART.x, y: PART.y - 20 })}
      </svg>
      <div style={{ position: "absolute", left: 1330, width: 470, top: 450, textAlign: "center", fontSize: 30, color: c.dim, opacity: first }}>A small part, trained on<br />the same examples</div>
      <div style={{ position: "absolute", left: 120, top: 180, width: 440, height: 380, opacity: again, borderRadius: 12, background: c.paper, color: c.bg }}>
        <div style={{ position: "absolute", left: 30, top: 22, fontFamily: display, fontSize: 36, fontWeight: 600 }}>General examples</div>
        {["“Answer in two sentences.”", "“Explain it to a child.”", "“Make this more polite.”"].map((q, i) => <div key={q} style={{ position: "absolute", left: 30, top: 106 + i * 82, fontSize: 30 }}>{q}</div>)}
      </div>
    </>
  );
}

/** The skill that was lost, as a customer would notice it. */
function Forgot({ t }: { t: number }) {
  const show = between(t, T.weaker + 0.1, T.mixIn - 0.1, 0.4);
  return show > 0 && (
    <div style={{ position: "absolute", left: 120, top: 180, width: 460, opacity: show }}>
      <Bubble y={0} mine opacity={1}>Two sentences, please.</Bubble>
      <Bubble y={108} opacity={ramp(t, T.weaker + 0.9, T.weaker + 1.3)}>
        <svg width={370} height={164} style={{ display: "block" }}>
          {Array.from({ length: 7 }, (_, i) => {
            const k = ramp(t, T.weaker + 1.2 + i * 0.25, T.weaker + 1.5 + i * 0.25);
            return <line key={i} x1={4} x2={4 + k * [360, 340, 362, 200, 350, 362, 180][i]} y1={10 + i * 24} y2={10 + i * 24} stroke={c.dim} strokeWidth={7} strokeLinecap="round" opacity={k ? 1 : 0} />;
          })}
        </svg>
      </Bubble>
      <div style={{ position: "absolute", left: 0, top: 330, fontSize: 30, color: c.red, opacity: ramp(t, T.weaker + 2.9, T.weaker + 3.3) }}>Far too long</div>
    </div>
  );
}

/** Right of the machine: messages sorted, and then a score beside every light. */
function Results({ t }: { t: number }) {
  const sorted = between(t, T.free + 0.1, T.test, 0.4);
  const table = ramp(t, T.test + 0.1, T.test + 0.5);
  const again = ramp(t, T.back, T.back + 0.3);
  const cell = { position: "absolute", width: 150, textAlign: "center", fontSize: 38, fontVariantNumeric: "tabular-nums" } as const;
  return (
    <>
      <div style={{ position: "absolute", left: 1330, top: 290, width: 470, opacity: sorted }}>
        <div style={{ fontSize: 28, color: c.dim }}>Messages sorted today</div>
        <div style={{ fontFamily: display, fontSize: 84, lineHeight: 1.15, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>{Math.round(Math.max(0, t - T.free) * 5790).toLocaleString("en-US")}</div>
      </div>
      <div style={{ opacity: table }}>
        <div style={{ ...cell, left: 1370, top: 232, fontSize: 28, color: c.dim }}>Before</div>
        <div style={{ ...cell, left: 1580, top: 232, fontSize: 28, color: c.dim }}>Now</div>
        {SKILLS.map((s, i) => {
          const k = ramp(t, T.test + 0.4 + i * 0.5, T.test + 0.7 + i * 0.5);
          return (
            <div key={s.name} style={{ opacity: k }}>
              <div style={{ ...cell, left: 1370, top: rowY(i) - 26, color: c.dim }}>{s.before}%</div>
              <div style={{ ...cell, left: 1580, top: rowY(i) - 26, fontWeight: 600, color: i === 1 && again < 0.5 ? c.red : c.text }}>{again < 0.5 ? s.now : s.after}%</div>
            </div>
          );
        })}
      </div>
    </>
  );
}

export function Scene({ t, ending }: SceneProps) {
  return (
    <>
      <AbsoluteFill style={{ opacity: 1 - ramp(ending, 0, 0.5) }}>
        <Line t={t} />
        <Examples t={t} />
        <Cost t={t} />
        <Forgot t={t} />
        <Results t={t} />
        <Machine t={t} />
        <Training t={t} />
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: ramp(ending, 0.5, 1) }}><Machine t={t} last /></AbsoluteFill>
    </>
  );
}
