import { AbsoluteFill } from "remotion";
import { between, Bubble, c, Dots, Label, mix, ramp, Wrong, type SceneProps } from "../kit";

// A confident answer sends a visitor to a locked door. Then we watch the sentence
// being built: tiles for the next piece wait under an empty slot, each with a bar
// for how likely it is, and one of them goes in.

const T = { answer: 4.9, drive: 7.4, locked: 10.6, build: 12.4, nine: 19.4, france: 23.9, guess: 29.5, facts: 35.5 };
const GAP = 14;
const TILE = 96;

/** About as wide as the word, so that tiles sit together like a sentence. */
const wide = (text: string) => 48 + [...text].reduce((w, ch) => w + ("iltrfj ".includes(ch) ? 16 : "mwMW".includes(ch) ? 37 : 25), 0);
/** The left edge of each tile in a row that starts at `x`. */
const lefts = (words: string[], x: number) => words.map((_, i) => words.slice(0, i).reduce((sum, w) => sum + wide(w) + GAP, x));

type Look = "plain" | "chosen" | "wrong";
function Tile({ x, y, text, opacity = 1, look = "plain" }: { x: number; y: number; text: string; opacity?: number; look?: Look }) {
  const chosen = look === "chosen";
  return opacity > 0 && (
    <div style={{ position: "absolute", left: x, top: y, width: wide(text), height: TILE, boxSizing: "border-box", display: "grid", placeItems: "center", borderRadius: 14, fontSize: 44, opacity, fontWeight: chosen ? 600 : 400, background: chosen ? c.yellow : c.bg3, color: chosen ? c.onYellow : c.text, border: `3px solid ${chosen ? c.yellow : look === "wrong" ? c.red : c.line2}` }}>{text}</div>
  );
}

/** How likely a piece is, drawn as a bar. */
const Bar = ({ x, y, width, color, opacity = 1 }: { x: number; y: number; width: number; color: string; opacity?: number }) => (
  <div style={{ position: "absolute", left: x, top: y, width, height: 26, borderRadius: 13, background: color, opacity }} />
);

/* ---- the trip to the museum ---- */
function Chat({ t, now }: { t: number; now: number }) {
  return (
    <div style={{ position: "absolute", left: 120, top: 190, width: 600 }}>
      <Label x={0} y={-50} opacity={ramp(t, 0.2, 0.7)}>Visitor assistant</Label>
      <Bubble y={10} mine opacity={ramp(t, 0.6, 1.1)}>When does the village museum open?</Bubble>
      <Bubble y={170} opacity={between(t, 2, T.answer, 0.25)}><Dots now={now} /></Bubble>
      <Bubble y={170} opacity={ramp(t, T.answer, T.answer + 0.35)}>It opens <Wrong k={ramp(t, T.locked + 0.5, T.locked + 1)}>at nine every day</Wrong>.</Bubble>
    </div>
  );
}

function Museum({ t }: { t: number }) {
  const show = ramp(t, 0.2, 1);
  const locked = ramp(t, T.locked, T.locked + 0.35);
  const way = ramp(t, T.drive + 0.2, T.locked - 0.1);
  const car = mix(190, 960, way);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }} fill="none" stroke={c.blue} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" opacity={show}>
        <line x1={120} x2={1800} y1={790} y2={790} stroke={c.line2} />
        <g fill={c.bg2}>
          <path d="M1060 330L1430 170L1800 330Z" />
          <rect x={1090} y={330} width={680} height={80} />
          {[1120, 1230, 1590, 1700].map((x) => <rect key={x} x={x} y={410} width={40} height={340} />)}
          <rect x={1060} y={750} width={740} height={40} />
          <rect x={1300} y={470} width={260} height={280} fill={c.bg3} />
        </g>
        <circle cx={1430} cy={268} r={26} />
        {/* the lock drops onto the door */}
        <g transform={`translate(1430 ${668 - (1 - locked) * 40})`} opacity={locked} stroke={c.red} strokeWidth={7}>
          <path d="M-20 0v-20a20 20 0 0 1 40 0v20" />
          <rect x={-32} y={0} width={64} height={50} rx={8} fill={c.red} />
        </g>
        {/* the visitor's car */}
        <g transform={`translate(${car} ${742 + Math.sin(way * 60) * 1.5})`} opacity={ramp(t, 1.4, 1.9)}>
          <path d="M-76 30v-32q0-8 10-10l26-4l22-26h46l24 28l20 6q8 2 8 10v28z" fill={c.bg3} />
          {[-42, 42].map((x) => <circle key={x} cx={x} cy={32} r={15} fill={c.bg} />)}
        </g>
      </svg>
      <div style={{ position: "absolute", left: 1090, width: 680, top: 347, textAlign: "center", fontSize: 34, opacity: show }}>Village museum</div>
      <div style={{ position: "absolute", left: car - 130, width: 260, top: 625, textAlign: "center", fontSize: 30, color: c.dim, opacity: between(t, T.drive + 0.3, T.locked + 0.1, 0.4) }}>Two-hour drive</div>
      <div style={{ position: "absolute", left: 1318, width: 224, top: 494, padding: "14px 0", textAlign: "center", borderRadius: 8, background: c.paper, color: c.bg, fontSize: 28, lineHeight: 1.3, opacity: locked }}>
        <b>Open Saturdays</b><br />11 to 4
      </div>
    </>
  );
}

/* ---- the sentence is built ---- */
// Each step has its winner first, then two others. `bars` are their shares.
const STEPS = [
  { at: 12.9, length: 2.2, words: ["It", "The", "Our"], bars: [0.7, 0.4, 0.12] },
  { at: 15.1, length: 1.9, words: ["opens", "is", "has"], bars: [0.85, 0.25, 0.1] },
  { at: 17, length: 2.2, words: ["at", "on", "from"], bars: [0.8, 0.3, 0.2] },
  { at: T.nine, length: 2.7, words: ["nine", "ten", "noon"], bars: [0.6, 0.45, 0.15] },
  { at: 22.1, length: 0.8, words: ["every", "on", "and"], bars: [0.6, 0.3, 0.15] },
  { at: 22.9, length: 0.8, words: ["day", "week", "hour"], bars: [0.8, 0.3, 0.2] },
];
const ANSWER = STEPS.map((s) => s.words[0]);
const ROW = { x: 330, y: 200 };
const PIECES = 372;
const ZOOM = 1.27;
const SPOTS = lefts(ANSWER, ROW.x);

function Build({ t }: { t: number }) {
  const show = between(t, T.build + 0.45, T.france, 0.3);
  return show > 0 && (
    <div style={{ position: "absolute", width: 1920, height: 1080, opacity: show, transformOrigin: "120px 120px", transform: `scale(${ZOOM})` }}>
      <Label x={ROW.x} y={136}>When does the village museum open?</Label>
      <Label x={120} y={ROW.y + 30}>The answer</Label>
      <Label x={120} y={PIECES + 14}>Likely next</Label>
      <Label x={120} y={PIECES + 48}>pieces</Label>
      {STEPS.map((s, i) => {
        const k = (t - s.at) / s.length;
        if (k < 0) return null;
        const into = ramp(k, 0.68, 0.95);
        const others = ramp(k, 0, 0.15) * (1 - ramp(k, 0.68, 0.85));
        return s.words.map((w, j) => {
          const y = PIECES + j * 108;
          const bar = SPOTS[i] + Math.max(...s.words.map(wide)) + 24;
          const room = Math.min(600, 1440 - bar);
          const picked = j === 0 && k > 0.5;
          return (
            <div key={w + i}>
              {others > 0 && <Bar x={bar} y={y + 35} width={Math.max(26, s.bars[j] * room * ramp(k, 0.1, 0.45))} color={picked ? c.yellow : c.line2} opacity={others} />}
              <Tile x={SPOTS[i]} y={j ? y : mix(y, ROW.y, into)} text={w} opacity={j ? others : ramp(k, 0, 0.15)} look={picked && (i === 3 || k < 1) ? "chosen" : "plain"} />
            </div>
          );
        });
      })}
      {/* the empty slot that the next piece goes into */}
      {STEPS.map((s, i) => {
        const k = (t - s.at) / s.length;
        return k >= 0 && k < 0.9 && (
          <div key={i} style={{ position: "absolute", left: SPOTS[i], top: ROW.y, width: wide(ANSWER[i]), height: TILE, boxSizing: "border-box", borderRadius: 14, border: `3px dashed ${c.blue}`, opacity: ramp(k, 0, 0.15) * (1 - ramp(k, 0.68, 0.85)) }} />
        );
      })}
    </div>
  );
}

/* ---- likely and true, or only likely ---- */
// The museum's sentence waits below, dimmed, until it's compared with the first one.
function Compare({ t }: { t: number }) {
  const gone = 1 - ramp(t, T.facts, T.facts + 0.4);
  const row = (y: number, seen: number, from: number, ask: string, words: string[], bars: [string, number][], good: boolean, verdict: string) => {
    const lit = ramp(t, from, from + 0.5);
    const show = ramp(t, seen, seen + 0.4) * mix(0.4, 1, lit) * gone;
    const spots = lefts(words, 0);
    const last = words.length - 1;
    const look = (i: number): Look => (i < last || lit < 0.5 ? "plain" : good ? "chosen" : "wrong");
    return show > 0 && (
      <div style={{ opacity: show }}>
        <Label x={120} y={y}>{ask}</Label>
        <div style={{ position: "absolute", left: 120, top: y + 54, transformOrigin: "0 0", transform: "scale(1.4)" }}>
          {words.map((w, i) => <Tile key={w} x={spots[i]} y={0} text={w} opacity={ramp(t, seen + i * 0.2, seen + 0.4 + i * 0.2)} look={look(i)} />)}
        </div>
        <div style={{ position: "absolute", left: 120, top: y + 210, fontSize: 38, color: good ? c.yellow : c.red, opacity: ramp(t, from + 2.3, from + 2.8) }}>{verdict}</div>
        {bars.map(([w, share], i) => (
          <div key={w} style={{ opacity: ramp(t, from + 0.8 + i * 0.15, from + 1.2 + i * 0.15) }}>
            <div style={{ position: "absolute", left: 1080, width: 120, top: y + 56 + i * 64, textAlign: "right", fontSize: 34, color: i ? c.dim : c.text }}>{w}</div>
            <Bar x={1224} y={y + 66 + i * 64} width={Math.max(12, share * 576 * ramp(t, from + 0.9 + i * 0.15, from + 1.8 + i * 0.15))} color={i ? c.line2 : good ? c.yellow : c.red} />
          </div>
        ))}
      </div>
    );
  };
  return (
    <>
      {row(130, T.france + 0.1, T.france + 0.1, "What is the capital of France?", ["It", "is", "Paris"], [["Paris", 1], ["Lyon", 0.03], ["Nice", 0.03]], true, "Likely, and true")}
      {row(500, T.france + 0.1, T.guess, "When does the village museum open?", ["It", "opens", "at", "nine"], [["nine", 0.6], ["ten", 0.45], ["noon", 0.15]], false, "Only a guess, but it sounds just as sure")}
    </>
  );
}

/* ---- the same question, with the facts ---- */
function Checked({ t }: { t: number }) {
  const show = ramp(t, T.facts + 0.6, T.facts + 1);
  const words = ["It", "opens", "on", "Saturdays", "at", "eleven"];
  const spots = lefts(words, 720);
  const fact = (i: number) => i === 3 || i === 5;
  const tick = ramp(t, T.facts + 4.2, T.facts + 4.8);
  return show > 0 && (
    <div style={{ opacity: show, position: "absolute", top: 50, width: 1920, height: 1080 }}>
      <Label x={120} y={250}>You hand over the museum's notice</Label>
      <div style={{ position: "absolute", left: 120, top: 310 + (1 - show) * 40, width: 460, boxSizing: "border-box", padding: "34px 40px", borderRadius: 12, background: c.paper, color: c.bg }}>
        <div style={{ fontSize: 28, color: c.paperDim }}>Village museum</div>
        <div style={{ marginTop: 10, fontSize: 48, fontWeight: 600, lineHeight: 1.3 }}>Open Saturdays<br />11 to 4</div>
      </div>
      <Label x={720} y={250} opacity={ramp(t, T.facts + 1.3, T.facts + 1.7)}>When does the village museum open?</Label>
      {words.map((w, i) => <Tile key={w} x={spots[i]} y={330} text={w} opacity={ramp(t, T.facts + 1.5 + i * 0.3, T.facts + 1.9 + i * 0.3)} look={fact(i) ? "chosen" : "plain"} />)}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }} fill="none" stroke={c.yellow} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round">
        <path d="M728 514l20 22l40-48" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - tick} opacity={tick > 0 ? 1 : 0} />
      </svg>
      <div style={{ position: "absolute", left: 816, top: 484, fontSize: 40, opacity: tick }}>You checked it against the notice</div>
    </div>
  );
}

/** What stays beside the title: a sentence, an empty slot and the pieces that could fill it. */
function Quiet({ now, ending }: { now: number; ending: number }) {
  const spots = lefts(["It", "opens", "at", "nine"], 1240);
  return ending > 0 && (
    <div style={{ opacity: ending * 0.7 }}>
      {["It", "opens", "at"].map((w, i) => <Tile key={w} x={spots[i]} y={310} text={w} />)}
      <div style={{ position: "absolute", left: spots[3], top: 310, width: wide("nine"), height: TILE, boxSizing: "border-box", borderRadius: 14, border: `3px dashed ${c.blue}`, opacity: 0.7 + 0.3 * Math.sin(now * 2) }} />
      {(["nine", "ten", "noon"] as const).map((w, i) => (
        <div key={w}>
          <Tile x={1240} y={470 + i * 112} text={w} />
          <Bar x={1430} y={505 + i * 112} width={[330, 240, 80][i] * (1 + 0.03 * Math.sin(now * 1.5 + i * 2))} color={c.line2} />
        </div>
      ))}
    </div>
  );
}

export function Scene({ t, now, ending }: SceneProps) {
  return (
    <>
      {t < T.build + 0.5 && (
        <AbsoluteFill style={{ opacity: 1 - ramp(t, T.build, T.build + 0.4) }}>
          <Chat t={t} now={now} />
          <Museum t={t} />
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{ opacity: 1 - ramp(ending, 0, 0.5) }}>
        <Build t={t} />
        <Compare t={t} />
        <Checked t={t} />
      </AbsoluteFill>
      <Quiet now={now} ending={ramp(ending, 0.5, 1)} />
    </>
  );
}
