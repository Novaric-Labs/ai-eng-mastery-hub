import { AbsoluteFill } from "remotion";
import { between, Bubble, c, fly, Label, mix, ramp, Wrong, type SceneProps } from "../kit";

// A control-room wall on which every light says OK, above whatever is really
// happening: wrong answers going out, unhappy visitors, and at last a check of
// the answers themselves, which gets a light of its own.

const T = { three: 4.8, wall: 6.2, angry: 13, asked: 16.6, light: 21.6, red: 28.2, average: 34.2 };
const LIGHTS = [
  ["Running", "Is it running?"], ["Speed", "Is it fast?"], ["Errors", "Is it stable?"], ["Network", "Is it connected?"],
  ["Memory", "Enough memory?"], ["Storage", "Enough space?"], ["Sign-in", "Can staff sign in?"], ["Backups", "Is it backed up?"],
];
const STRIP = { y: 560, h: 280 };

/** The wrong answer, and the rule it breaks. */
function Question({ t }: { t: number }) {
  const gone = 1 - ramp(t, T.wall - 0.3, T.wall + 0.1);
  return gone > 0 && (
    <div style={{ opacity: gone }}>
      <div style={{ position: "absolute", left: 120, top: 230, width: 590, transformOrigin: "0 0", transform: "scale(1.3)" }}>
        <Label x={0} y={-56} opacity={ramp(t, 0.1, 0.5)}>The library's assistant</Label>
        <Bubble y={0} mine opacity={ramp(t, 0.2, 0.7)}>How long can I keep this book?</Bubble>
        <Bubble y={170} opacity={ramp(t, 1.8, 2.2)}>You can keep it for <Wrong k={ramp(t, T.three + 0.3, T.three + 0.8)}>six weeks</Wrong>.</Bubble>
      </div>
      <div style={{ position: "absolute", left: 1080, top: 230, width: 720, height: 400, boxSizing: "border-box", padding: "40px 48px", borderRadius: 14, background: c.paper, color: c.bg, opacity: ramp(t, 0.8, 1.3) }}>
        <div style={{ fontSize: 30, color: c.paperDim }}>Library rules</div>
        <div style={{ marginTop: 20, fontSize: 38 }}>Library cards are free.</div>
        <div style={{ marginTop: 20, fontSize: 38 }}>You can keep a book for</div>
        <div style={{ marginTop: 16, display: "inline-block", padding: "6px 20px", borderRadius: 8, background: c.yellow, fontSize: 56, fontWeight: 600, opacity: ramp(t, T.three, T.three + 0.3) }}>three weeks</div>
      </div>
    </div>
  );
}

/** The eight old lights. They move together to make room for the new one. */
function Wall({ t, now }: { t: number; now: number }) {
  const narrow = ramp(t, T.light, T.light + 0.9);
  const w = mix(405, 230, narrow);
  return (
    <>
      {LIGHTS.map(([name, question], i) => {
        const show = ramp(t, T.wall + 0.2 + i * 0.12, T.wall + 0.6 + i * 0.12);
        const swap = T.asked + 1 + i * 0.2;
        const text = (words: string, k: number) => <div style={{ position: "absolute", left: 0, right: 0, top: 132, textAlign: "center", fontSize: 26, color: c.dim, whiteSpace: "nowrap", opacity: k }}>{words}</div>;
        return show > 0 && (
          <div key={name} style={{ position: "absolute", left: 120 + (i % 4) * (w + 20), top: 110 + Math.floor(i / 4) * 210, width: w, height: 190, boxSizing: "border-box", borderRadius: 14, background: c.bg2, border: `2px solid ${c.line}`, opacity: show }}>
            <div style={{ position: "absolute", left: "50%", top: 22, marginLeft: -48, width: 96, height: 96, borderRadius: 48, background: c.blue, color: c.onYellow, fontSize: 36, fontWeight: 700, lineHeight: "96px", textAlign: "center", opacity: 0.9 + 0.1 * Math.sin(now * 2 + i) }}>OK</div>
            {text(name, 1 - ramp(t, swap, swap + 0.25))}
            {text(question, ramp(t, swap + 0.3, swap + 0.6))}
          </div>
        );
      })}
    </>
  );
}

/* ---- the strip under the wall ---- */
const SAYS = ["Yes, it's free", "Open until 8", "Six weeks", "Six weeks", "On floor two", "Ask at the desk", "Six weeks"];
const PICKED = [1, 3, 6, 8, 10];
const SPEED = 250;
/** When answer `i` passes the place where some are picked. */
const passes = (i: number) => T.light + 1.1 + i * 0.95;
const says = (i: number) => SAYS[((i % 7) + 7) % 7];
const CARD = { position: "absolute", width: 216, height: 92, boxSizing: "border-box", borderRadius: 16, fontSize: 28, lineHeight: "88px", textAlign: "center", whiteSpace: "nowrap" } as const;

/** Real answers on their way to visitors. */
function Answers({ t }: { t: number }) {
  const show = between(t, T.wall + 1, T.angry, 0.4) + between(t, T.light + 0.7, T.average, 0.4);
  const width = t < T.asked ? 1680 : 980;
  return show > 0 && (
    <div style={{ opacity: show }}>
      <Label x={120} y={STRIP.y}>{t < T.asked ? "Answers going out to visitors" : "Real answers, a few picked at random"}</Label>
      <div style={{ position: "absolute", left: 120, top: 630, width, height: 150, overflow: "hidden", borderRadius: 14, background: c.bg2 }}>
        {Array.from({ length: 40 }, (_, n) => n - 24).map((i) => {
          const x = 700 + (t - passes(i)) * SPEED;
          const picked = PICKED.includes(i) && t > passes(i);
          return x > -220 && x < width && !picked && <div key={i} style={{ ...CARD, left: x, top: 29, background: c.line, border: `2px solid ${t < T.asked && says(i) === "Six weeks" ? c.red : c.line2}` }}>{says(i)}</div>;
        })}
      </div>
    </div>
  );
}

/** A second model compares the picked answers with the library's rules. */
function Grader({ t }: { t: number }) {
  const show = between(t, T.light + 1, T.average, 0.4);
  return show > 0 && (
    <div style={{ opacity: show }}>
      <Label x={1160} y={STRIP.y}>A second model grades them</Label>
      <div style={{ position: "absolute", left: 1160, top: 630, width: 640, height: 150, boxSizing: "border-box", borderRadius: 14, background: c.bg2, border: `2px solid ${c.line2}` }} />
      {PICKED.map((i, n) => {
        const at = passes(i);
        const k = ramp(t, at, at + 0.8);
        const next = PICKED[n + 1] === undefined ? 99 : passes(PICKED[n + 1]) - 0.1;
        const out = 1 - ramp(t, next, next + 0.3);
        const p = fly({ x: 820, y: 659 }, { x: 1190, y: 659 }, k, 40);
        const wrong = says(i) === "Six weeks";
        return k > 0 && out > 0 && (
          <div key={i} style={{ opacity: out }}>
            <div style={{ ...CARD, left: p.x, top: p.y, background: c.yellow, color: c.onYellow, fontWeight: 600, border: `2px solid ${c.yellow}` }}>{says(i)}</div>
            <div style={{ position: "absolute", left: 1450, top: 682, fontSize: 34, fontWeight: 600, color: wrong ? c.red : c.blue, opacity: ramp(t, at + 0.9, at + 1.15) }}>{wrong ? "Wrong" : "Right"}</div>
          </div>
        );
      })}
    </div>
  );
}

function Visitors({ t, now }: { t: number; now: number }) {
  const show = between(t, T.angry + 0.1, T.light + 0.5, 0.4);
  return show > 0 && (
    <div style={{ opacity: show }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <rect x={120} y={STRIP.y} width={1680} height={STRIP.h} rx={14} fill={c.bg2} stroke={c.line2} strokeWidth={2} />
        {[0, 1, 2, 3, 4].map((i) => {
          const k = ramp(t, T.angry + 0.3 + i * 0.25, T.angry + 1.1 + i * 0.25);
          return (
            <g key={i} transform={`translate(${790 + i * 215 + (1 - k) * 60} ${740 + Math.sin(now * 5 + i * 2) * 3}) scale(2.7)`} opacity={k}>
              <path d="M-28 36C-28 8 -15 -2 0 -2C15 -2 28 8 28 36Z" fill={c.line2} />
              <circle cy={-22} r={17} fill={c.blue} />
              {/* a frown, and the late book */}
              <path d="M-7 -12Q0 -18 7 -12M-10 -30L-3 -27M10 -30L3 -27" stroke={c.bg} strokeWidth={2.4} fill="none" strokeLinecap="round" />
              <rect x={-13} y={10} width={26} height={20} rx={2} fill={c.paper} /><line y1={10} y2={30} stroke={c.paperDim} strokeWidth={2} />
            </g>
          );
        })}
      </svg>
      <div style={{ position: "absolute", left: 170, top: 620, width: 480 }}>
        <Bubble y={0} opacity={ramp(t, T.angry + 1.1, T.angry + 1.5)}>You told me six weeks, and now my book is late!</Bubble>
      </div>
    </div>
  );
}

/** Share of right answers on each day, and the average of the last seven. */
const DAYS = [93, 94, 92, 93, 84, 93, 94, 93, 94, 93, 92, 93, 71, 70, 72, 71, 70, 72, 71];
const AVERAGE = DAYS.map((_, i) => Array.from({ length: 7 }, (_, n) => DAYS[i - n] ?? 93).reduce((a, b) => a + b) / 7);
const RINGS = AVERAGE.findIndex((a) => a < 90);
const day = (i: number) => 155 + i * 50.5;
const score = (v: number) => 590 + (97 - v) * 8.4;

function Average({ t }: { t: number }) {
  const show = ramp(t, T.average + 0.1, T.average + 0.5);
  const drawn = ramp(t, T.average + 0.4, T.average + 4.2) * (DAYS.length - 1);
  const ring = ramp(t, T.average + 3.1, T.average + 3.5);
  const last = Math.floor(drawn);
  const points = AVERAGE.slice(0, last + 1).map((a, i) => `${day(i)},${score(a)}`);
  if (last < DAYS.length - 1) points.push(`${day(drawn)},${score(mix(AVERAGE[last], AVERAGE[last + 1], drawn - last))}`);
  const key = (y: number, mark: React.ReactNode, words: string) => (
    <g transform={`translate(1200 ${y})`}>{mark}<text x={90} y={10} fontSize={29} fill={c.text}>{words}</text></g>
  );
  return show > 0 && (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: show }}>
      <rect x={120} y={STRIP.y} width={980} height={STRIP.h} rx={14} fill={c.bg2} />
      <line x1={120} x2={1100} y1={score(90)} y2={score(90)} stroke={c.dim} strokeWidth={3} strokeDasharray="10 10" />
      {DAYS.map((v, i) => i <= drawn && <circle key={i} cx={day(i)} cy={score(v)} r={7} fill={c.dim} />)}
      <polyline points={points.join(" ")} fill="none" stroke={c.blue} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />
      <text x={day(4) + 20} y={score(84) + 9} fontSize={26} fill={c.dim} opacity={ramp(t, T.average + 1.8, T.average + 2.1)}>One bad day, no alarm</text>
      <circle cx={day(RINGS)} cy={score(AVERAGE[RINGS])} r={mix(40, 20, ring)} fill="none" stroke={c.yellow} strokeWidth={5} opacity={ring} />
      <text x={day(RINGS) - 75} y={score(76)} textAnchor="end" fontSize={30} fontWeight={600} fill={c.yellow} opacity={ring}>The alarm sounds here</text>
      {key(620, <circle cx={35} r={8} fill={c.dim} />, "Right answers on one day")}
      {key(700, <line x2={70} stroke={c.blue} strokeWidth={6} strokeLinecap="round" />, "Average over seven days")}
      {key(780, <line x2={70} stroke={c.dim} strokeWidth={3} strokeDasharray="10 10" />, "Target: 90%")}
    </svg>
  );
}

/** The light that asks about the answers. It's what stays at the end. */
function NewLight({ t, now, ending }: SceneProps) {
  const show = ramp(t, T.light + 0.6, T.light + 1.2);
  const red = ramp(t, T.red + 0.3, T.red + 0.6);
  const color = red > 0.5 ? c.red : c.yellow;
  const away = ramp(ending, 0.25, 1);
  return show > 0 && (
    <div style={{ position: "absolute", left: mix(1160, 1200, away), top: mix(110, 280, away) + (1 - show) * 30, width: mix(640, 600, away), height: 400, boxSizing: "border-box", borderRadius: 18, background: c.bg2, border: `4px solid ${color}`, opacity: show, textAlign: "center" }}>
      <div style={{ position: "absolute", left: "50%", top: 28, marginLeft: -100, width: 200, height: 200, boxSizing: "border-box", borderRadius: 100, border: `5px solid ${color}`, background: red > 0.5 ? c.red : c.bg3, color: red > 0.5 ? c.onYellow : c.yellow, fontSize: 68, fontWeight: 700, lineHeight: "190px", transform: `scale(${1 + 0.025 * Math.sin(now * 3)})` }}>
        {red > 0.5 ? "71%" : "?"}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 252, fontSize: 42, fontWeight: 600 }}>Was the answer right?</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 322, fontSize: 30, color: c.dim, opacity: ramp(t, T.red + 2.4, T.red + 2.9) }}>Target: 90%</div>
    </div>
  );
}

export function Scene({ t, now, ending }: SceneProps) {
  return (
    <>
      <AbsoluteFill style={{ opacity: 1 - ramp(ending, 0, 0.25) }}>
        <Question t={t} />
        <Wall t={t} now={now} />
        <Answers t={t} />
        <Visitors t={t} now={now} />
        <Grader t={t} />
        <Average t={t} />
      </AbsoluteFill>
      <NewLight t={t} now={now} ending={ending} />
    </>
  );
}
