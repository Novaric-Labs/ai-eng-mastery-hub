import { AbsoluteFill, interpolateColors } from "remotion";
import { between, c, fly, Label, mix, ramp, type SceneProps } from "../kit";

// A letter that is really a stencil. Where Dana's request says nothing, gray stock
// phrases slide into the holes, and they fit anybody's letter. Later, Dana's own
// facts slide out of the request, behind the paper, and show in the same holes.

const T = { letter: 2.4, anybody: 7, holes: 9.2, stock: 13.6, unknown: 18.8, again: 24.6, facts: 28.2, blank: 32.4 };
const LETTER = { x: 1000, y: 84, w: 780, h: 730 };
const ROW = { top: 216, step: 100, h: 68 };

const ROWS = [
  { start: "I bring", hole: 176, stock: "a passion for excellence", fact: "nine years in your warehouse" },
  { start: "I have", hole: 176, stock: "always given my best", fact: "trained twelve new people" },
  { start: "I want to", hole: 214, stock: "take on new challenges", fact: "lead your warehouse team" },
  { start: "I'm proud of", hole: 262, stock: "my can-do attitude", fact: "" },
];
const FACTS = ["Nine years in the warehouse", "Trained twelve new people", "Wants to lead the team"];
const OTHERS = ["Robin", "Lee", "Kim"];

/** How far a stock phrase is inside its hole: in, out, in again, and out for good. */
const stockIn = (t: number, i: number) => {
  const gone = i < 3 ? T.facts - 0.5 + i * 0.15 : T.blank + 0.5;
  return 1 - ramp(t, T.holes + 1 + i * 0.25, T.holes + 1.7 + i * 0.25)
    + ramp(t, T.stock + 1.9 + i * 0.3, T.stock + 2.6 + i * 0.3)
    - ramp(t, gone, gone + 0.5);
};
/** Each fact leaves the request and slides behind the paper until it fills its hole. */
const landed = (i: number) => T.facts + 0.9 + i * 0.95;
const factX = (t: number, i: number) => mix(150, LETTER.x + ROWS[i].hole, ramp(t, landed(i) - 0.9, landed(i)));

function Letter({ t, ending }: { t: number; ending: number }) {
  const show = ramp(t, T.letter, T.letter + 0.8);
  // At the end the whole letter gets smaller and moves clear of the title.
  const size = mix(1, 0.72, ending);
  const calm = interpolateColors(t, [T.blank, T.blank + 0.3], [c.yellow, c.blue]);
  const blank = ramp(t, T.blank + 3.2, T.blank + 3.7);
  return (
    <div style={{ position: "absolute", left: mix(LETTER.x, 1238, ending), top: mix(LETTER.y, 170, ending) + (1 - show) * 50, width: LETTER.w, height: LETTER.h, opacity: show, transformOrigin: "0 0", transform: `scale(${size})`, borderRadius: 12, background: c.paper, color: c.bg, fontSize: 34 }}>
      <div style={{ position: "absolute", left: 48, top: 48 }}>Dear hiring team,</div>
      <div style={{ position: "absolute", left: 48, top: 120 }}>Please consider me for the job.</div>
      {ROWS.map((r, i) => {
        const width = LETTER.w - 44 - r.hole;
        const phrase = { position: "absolute", inset: 0, display: "flex", alignItems: "center", paddingLeft: 20, whiteSpace: "nowrap" } as const;
        return (
          <div key={r.start}>
            <div style={{ position: "absolute", left: 48, top: ROW.top + i * ROW.step + 12 }}>{r.start}</div>
            {/* the hole shows the dark wall behind the paper, and the cut edge of the paper on top */}
            <div style={{ position: "absolute", left: r.hole, top: ROW.top + i * ROW.step, width, height: ROW.h, borderRadius: 8, background: c.bg, overflow: "hidden" }}>
              <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 9, background: c.dim }} />
              <div style={{ ...phrase, background: c.paperDim, color: c.text, transform: `translateX(${(1 - stockIn(t, i)) * 101}%)` }}>{r.stock}</div>
              {i < 3 && <div style={{ ...phrase, background: calm, fontWeight: 600, transform: `translateX(${factX(t, i) - LETTER.x - r.hole}px)` }}>{r.fact}</div>}
              {i === 3 && <div style={{ ...phrase, boxSizing: "border-box", border: `3px dashed ${c.yellow}`, borderRadius: 8, color: c.yellow, opacity: blank }}>add an example here</div>}
            </div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 48, top: 636, fontSize: 42, fontWeight: 600 }}>Dana</div>
    </div>
  );
}

/** The same letter with other people's names under it. */
function Anybody({ t }: { t: number }) {
  const out = 1 - ramp(t, T.unknown, T.unknown + 0.5);
  return out > 0 && OTHERS.map((name, i) => {
    const k = ramp(t, T.anybody - 0.3 + i * 0.2, T.anybody + 0.5 + i * 0.2);
    const at = fly({ x: 1100, y: 420 }, { x: 120 + i * 262, y: 400 }, k, 40);
    return k > 0 && (
      <div key={name} style={{ position: "absolute", left: at.x, top: at.y, width: 236, height: 350, borderRadius: 10, background: c.paper, color: c.bg, opacity: out }}>
        {ROWS.map((r, j) => (
          <div key={r.start}>
            <div style={{ position: "absolute", left: 22, top: 46 + j * 52, width: 40, height: 6, borderRadius: 3, background: c.dim }} />
            <div style={{ position: "absolute", left: 76, right: 20, top: 34 + j * 52, height: 32, borderRadius: 5, background: c.bg, overflow: "hidden" }}>
              <div style={{ height: "100%", background: c.paperDim, transform: `translateX(${(1 - stockIn(Math.min(t, T.unknown), j)) * 101}%)` }} />
            </div>
          </div>
        ))}
        <div style={{ position: "absolute", left: 22, top: 270, fontSize: 36, fontWeight: 600 }}>{name}</div>
      </div>
    );
  });
}

/** Dana's request. The facts wait below it, and then become part of it. */
function Request({ t }: { t: number }) {
  const start = ramp(t, T.letter - 0.5, T.letter + 0.5);
  const grown = ramp(t, T.again + 0.5, T.again + 1.5);
  const box = ramp(t, T.again + 0.1, T.again + 1);
  const rule = ramp(t, T.blank + 1.8, T.blank + 2.3);
  const first = "Write a cover letter.";
  const second = " It's for a supervisor job.";
  const factY = (i: number) => mix(450 + i * 104, 295 + i * 100, grown);
  const waiting = between(t, T.unknown + 0.6, T.again + 0.7, 0.4);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1920, transformOrigin: "120px 170px", transform: `translate(${mix(420, 0, start)}px, ${mix(150, 0, start)}px) scale(${mix(1.25, 1, start)})` }}>
      <Label x={120} y={112} opacity={ramp(t, 0.2, 0.7)}>Dana's request</Label>
      <div style={{ position: "absolute", left: 120, top: 164, width: 760, height: mix(112, 504 - (1 - rule) * 70, box), boxSizing: "border-box", borderRadius: 16, background: c.bg2, border: `3px solid ${c.line2}`, opacity: ramp(t, 0.3, 0.8) }} />
      <div style={{ position: "absolute", left: 156, top: mix(192, 181, box), width: 690, fontSize: 42, lineHeight: 1.3, fontWeight: 600 }}>
        {first.slice(0, Math.round(ramp(t, 0.6, 1.9) * first.length))}
        <div style={{ fontWeight: 400, fontSize: 36, marginTop: 2 }}>{second.trim().slice(0, Math.round(ramp(t, T.again + 1.1, T.again + 1.9) * second.length))}</div>
      </div>
      <Label x={120} y={392} opacity={waiting}>What only Dana knows</Label>
      {FACTS.map((fact, i) => {
        const show = ramp(t, T.unknown + [1.4, 3.6, 4.6][i], T.unknown + [1.8, 4, 5][i]);
        const color = interpolateColors(t, [T.again + 0.9, T.again + 1.5, T.blank, T.blank + 0.3], [c.line2, c.yellow, c.yellow, c.blue]);
        return (
          <div key={fact} style={{ position: "absolute", left: mix(120, 150, grown), top: factY(i), width: mix(760, 700, grown), height: 78, boxSizing: "border-box", borderRadius: 10, background: c.bg2, border: `3px solid ${color}`, display: "flex", alignItems: "center", paddingLeft: 28, fontSize: 36, opacity: show }}>{fact}</div>
        );
      })}
      <div style={{ position: "absolute", left: 154, top: 598, fontSize: 36, fontWeight: 600, color: c.yellow, opacity: rule }}>If a fact is missing, leave a blank.</div>
    </div>
  );
}

/** The part of a moving fact that is not yet behind the paper. */
function Flying({ t }: { t: number }) {
  return ROWS.slice(0, 3).map((r, i) => {
    return t > landed(i) - 0.9 && t < landed(i) && (
      <div key={r.fact} style={{ position: "absolute", left: factX(t, i), top: LETTER.y + ROW.top + i * ROW.step, width: LETTER.w - 44 - r.hole, height: ROW.h, borderRadius: 8, background: c.yellow, color: c.onYellow, display: "flex", alignItems: "center", paddingLeft: 20, boxSizing: "border-box", fontSize: 34, fontWeight: 600, whiteSpace: "nowrap" }}>{r.fact}</div>
    );
  });
}

export function Scene({ t, ending }: SceneProps) {
  return (
    <>
      <AbsoluteFill style={{ opacity: 1 - ending }}>
        <Request t={t} />
      </AbsoluteFill>
      {/* both come out from behind the letter, or go behind it */}
      <Anybody t={t} />
      <Flying t={t} />
      <Letter t={t} ending={ending} />
    </>
  );
}
