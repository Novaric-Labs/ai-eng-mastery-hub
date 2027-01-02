import { AbsoluteFill } from "remotion";
import { between, Bubble, c, display, Label, mix, Page, ramp, Wrong, type Point, type SceneProps } from "../kit";

// An agent works in a loop on the left and files its reports in a rack on the
// right. It says it's finished, but the rack has gaps. A counter that looks at
// the rack, not at the message, finds them.

const T = { loop: 4.6, says: 10.2, look: 12.8, three: 14.4, opinion: 16.8, count: 21.6, nine: 25.8, names: 27.8, send: 30.6, work: 32, recount: 36.8, twelve: 38.3, end: 40.8 };
const PUPILS = ["Ana", "Ben", "Chloe", "Dev", "Ella", "Farid", "Grace", "Hugo", "Joel", "Lena", "Omar", "Priya"];
const MISSING = [0, 8, 11];
const RACK = { x: 1200, y: 104, w: 600, h: 736 };
const ROW = 180;
const slot = (i: number): Point => ({ x: RACK.x + 110 + (i % 3) * 190, y: RACK.y + 92 + Math.floor(i / 3) * ROW });
const LOOP = { x: 430, y: 460, r: 190 };
const STEPS = [
  { name: "Pick a step", a: -90, label: { left: 320, width: 220, top: 200, textAlign: "center" } },
  { name: "Do it", a: 30, label: { left: 612, width: 80, top: 575 } },
  { name: "Read the result", a: 150, label: { left: 117, width: 120, top: 536, textAlign: "right" } },
] as const;
const onLoop = (a: number): Point => ({ x: LOOP.x + LOOP.r * Math.cos((a * Math.PI) / 180), y: LOOP.y + LOOP.r * Math.sin((a * Math.PI) / 180) });

/** When each report is filed: nine in the first run, and the three missing ones in the second. */
const filed = PUPILS.map((_, i) => {
  const late = MISSING.indexOf(i);
  return late >= 0 ? T.work + 2 + late * 1.1 : T.loop + 0.9 + (i - MISSING.filter((m) => m < i).length) * 0.4;
});

/** From the loop to a slot, along the gaps between the rows, so that no name is covered. */
const route = (i: number, k: number): Point => {
  const to = slot(i);
  const start = onLoop(30);
  const lane = to.y - 70;
  const stops = [start, { x: 700, y: start.y }, { x: 760, y: 680 }, { x: 1150, y: 680 }, { x: 1150, y: lane }, { x: to.x, y: lane }, to];
  const legs = stops.slice(1).map((p, n) => Math.hypot(p.x - stops[n].x, p.y - stops[n].y));
  let left = k * legs.reduce((a, b) => a + b, 0);
  for (let n = 0; n < legs.length; n++) {
    if (left <= legs[n]) return { x: mix(stops[n].x, stops[n + 1].x, left / legs[n]), y: mix(stops[n].y, stops[n + 1].y, left / legs[n]) };
    left -= legs[n];
  }
  return to;
};

/** The slot being counted, from 0 to 12. The last count runs beside the title. */
const counting = (t: number) => 12 * (
  t < T.recount ? ramp(t, T.count + 0.7, T.nine - 0.1)
  : t < T.end + 1 ? ramp(t, T.recount + 0.2, T.twelve)
  : ramp(t, T.end + 1.4, T.end + 4.6));

function Agent({ t, now }: { t: number; now: number }) {
  const show = ramp(t, 0.2, 0.8);
  // The loop turns only while the agent is working.
  const turns = ramp(t, T.loop, T.says - 0.3) * 4 + ramp(t, T.work + 0.5, T.recount) * 3;
  const working = between(t, T.loop, T.says, 0.4) + between(t, T.work + 0.3, T.recount + 0.2, 0.4);
  const angle = -90 + turns * 360;
  const marker = onLoop(angle);
  return (
    <div style={{ opacity: show }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <circle cx={LOOP.x} cy={LOOP.y} r={LOOP.r} fill="none" stroke={c.line2} strokeWidth={4} />
        <circle cx={LOOP.x} cy={LOOP.y} r={92 + Math.sin(now * 2) * 2} fill={c.bg3} stroke={c.blue} strokeWidth={3} />
        {STEPS.map(({ name, a }) => {
          const p = onLoop(a);
          return <circle key={name} cx={p.x} cy={p.y} r={15} fill={c.bg} stroke={c.blue} strokeWidth={4} />;
        })}
        <circle cx={marker.x} cy={marker.y} r={17} fill={c.yellow} opacity={working} />
      </svg>
      <div style={{ position: "absolute", left: LOOP.x - 90, width: 180, top: LOOP.y - 27, textAlign: "center", fontFamily: display, fontSize: 40, lineHeight: "54px", fontWeight: 600 }}>Agent</div>
      {STEPS.map(({ name, label }) => (
        <div key={name} style={{ position: "absolute", ...label, fontSize: 28, lineHeight: 1.25, color: c.dim }}>{name}</div>
      ))}
    </div>
  );
}

/** The job on paper. It goes to the agent when the work begins. */
function Job({ t }: { t: number }) {
  const show = ramp(t, 0.7, 1.3);
  const go = ramp(t, T.loop - 0.9, T.loop);
  return go < 1 && (
    <div style={{ position: "absolute", left: mix(700, 530, go), top: mix(300, 440, go) + (1 - show) * 30, width: 420, boxSizing: "border-box", padding: "30px 36px 36px", borderRadius: 12, background: c.paper, color: c.bg, opacity: show * (1 - ramp(t, T.loop - 0.35, T.loop)), transformOrigin: "0 0", transform: `scale(${mix(1, 0.12, go)})` }}>
      <div style={{ fontSize: 28, color: c.paperDim }}>Today's job</div>
      <div style={{ marginTop: 8, fontSize: 42, lineHeight: 1.25, fontWeight: 600 }}>Write twelve <span style={{ whiteSpace: "nowrap" }}>end-of-year</span> reports</div>
    </div>
  );
}

function Claim({ t }: { t: number }) {
  const show = ramp(t, T.says, T.says + 0.35) * (1 - ramp(t, T.count - 0.1, T.count + 0.3));
  const note = ramp(t, T.opinion + 1.6, T.opinion + 2);
  const nobody = ramp(t, T.opinion + 3, T.opinion + 3.4);
  return show > 0 && (
    <div style={{ position: "absolute", left: 690, top: 210, width: 450, opacity: show }}>
      <Bubble y={0} opacity={1}>
        <span style={{ fontSize: 42, fontWeight: 600 }}>“All <Wrong k={ramp(t, T.three + 0.5, T.three + 1)}>twelve</Wrong> reports are complete!”</span>
      </Bubble>
      <div style={{ position: "absolute", left: 6, top: 214, width: 440, fontSize: 32, opacity: note }}>This is the agent's opinion.</div>
      <div style={{ position: "absolute", left: 6, top: 274, width: 440, fontSize: 32, color: c.red, opacity: nobody }}>Checked by: nobody</div>
    </div>
  );
}

/** Plain code: it looks at the files and nothing else. */
function Counter({ t }: { t: number }) {
  const show = ramp(t, T.count + 0.3, T.count + 0.7);
  const at = counting(t);
  // Between the two counts, the first result stays up.
  const seen = t < T.recount ? T.nine : t;
  const found = PUPILS.filter((_, i) => i < Math.floor(at + 0.001) && seen > filed[i]).length;
  const hot = between(t, T.nine, T.names, 0.3) + ramp(t, T.twelve, T.twelve + 0.3);
  return show > 0 && (
    <div style={{ position: "absolute", left: 700, top: 120 + (1 - show) * 24, width: 430, height: 236, boxSizing: "border-box", borderRadius: 16, border: `3px solid ${hot > 0.5 ? c.yellow : c.blue}`, background: c.bg2, opacity: show }}>
      <div style={{ position: "absolute", left: 34, top: 24, fontSize: 28, color: c.dim }}>Files in the folder</div>
      <div style={{ position: "absolute", left: 32, top: 72, fontFamily: display, fontSize: 94, lineHeight: "130px", fontWeight: 600, whiteSpace: "nowrap", color: hot > 0.5 ? c.yellow : c.text }}>{found} of 12</div>
    </div>
  );
}

/** The names that are missing, written down and then handed to the agent. */
function List({ t }: { t: number }) {
  const show = ramp(t, T.names - 0.6, T.names);
  const go = ramp(t, T.send, T.send + 1.2);
  return show > 0 && go < 1 && (
    <div style={{ position: "absolute", left: mix(700, 530, go), top: mix(390, 410, go) + (1 - show) * 24, width: 430, boxSizing: "border-box", padding: "26px 34px 30px", borderRadius: 12, background: c.paper, color: c.bg, opacity: show * (1 - ramp(t, T.send + 0.8, T.send + 1.2)), transformOrigin: "0 0", transform: `scale(${mix(1, 0.12, go)})` }}>
      <div style={{ fontSize: 30, color: c.paperDim }}>These reports are missing</div>
      {MISSING.map((m, i) => (
        <div key={m} style={{ marginTop: 10, fontSize: 42, lineHeight: 1.25, fontWeight: 600, opacity: ramp(t, T.names + 0.5 + i * 0.5, T.names + 0.8 + i * 0.5) }}>{PUPILS[m]}</div>
      ))}
    </div>
  );
}

function Rack({ t, ending }: { t: number; ending: number }) {
  const show = ramp(t, 1.4, 2.2);
  const at = counting(t);
  const gaps = between(t, T.three, T.count + 0.3, 0.3);
  const named = between(t, T.names, T.work + 1, 0.3);
  const scanning = between(t, T.count + 0.6, T.nine + 0.2, 0.2) + between(t, T.recount + 0.1, T.twelve + 0.2, 0.2) + between(t, T.end + 1.2, T.end + 4.8, 0.3);
  const focus = Math.min(11, Math.floor(at));
  return (
    <div style={{ opacity: show }}>
      <Label x={RACK.x} y={54} opacity={1 - ending}>Reports folder</Label>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <rect x={RACK.x} y={RACK.y} width={RACK.w} height={RACK.h} rx={18} fill={c.bg2} stroke={c.line2} strokeWidth={3} />
        {PUPILS.map((name, i) => {
          const p = slot(i);
          const k = ramp(t, filed[i] - 1.1, filed[i]);
          const gap = MISSING.includes(i) ? gaps : 0;
          const ask = MISSING.includes(i) ? named : 0;
          const edge = ask > 0.5 ? c.yellow : gap > 0.5 ? c.red : c.line2;
          const grow = ramp(k, 0.9, 1);
          const travel = route(i, k);
          return (
            <g key={name}>
              <rect x={p.x - 74} y={p.y - 50} width={148} height={100} rx={10} fill={c.bg} stroke={edge} strokeWidth={Math.max(gap, ask) > 0.5 ? 5 : 2} strokeDasharray={k === 1 ? undefined : "9 8"} />
              {k > 0 && <Page {...travel} scale={mix(0.7, 1.75, grow)} color={c.paperDim} fill={c.paper} />}
            </g>
          );
        })}
        {scanning > 0 && <rect x={slot(focus).x - 81} y={slot(focus).y - 57} width={162} height={114} rx={14} fill="none" stroke={c.yellow} strokeWidth={6} opacity={scanning} />}
      </svg>
      {PUPILS.map((name, i) => {
        const p = slot(i);
        const lit = MISSING.includes(i) ? (named > 0.5 ? c.yellow : gaps > 0.5 ? c.red : c.dim) : c.dim;
        return <div key={name} style={{ position: "absolute", left: p.x - 80, width: 160, top: p.y + 61, textAlign: "center", fontSize: 26, lineHeight: "32px", color: lit, opacity: 1 - ending * 0.3 }}>{name}</div>;
      })}
    </div>
  );
}

export function Scene({ t, now, ending }: SceneProps) {
  return (
    <>
      <AbsoluteFill style={{ opacity: 1 - ending }}>
        <Agent t={t} now={now} />
        <Claim t={t} />
        <Counter t={t} />
        <List t={t} />
        <Job t={t} />
      </AbsoluteFill>
      <Rack t={t} ending={ending} />
    </>
  );
}
