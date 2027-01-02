import { AbsoluteFill } from "remotion";
import { between, Bubble, c, Dots, fly, mix, ramp, Wrong, type SceneProps } from "../kit";

// The assistant stays on the right. On the left, a supplier's sheet rides a
// conveyor belt through three machines towards it, and the line that warns
// about dogs falls through a gap in the second one.

const T = { wrong: 5.8, stronger: 7.5, sheet: 13, belt: 18, go: 19.3, drop: 25.2, on: 27, fix: 33.5, right: 37.5, end: 41 };
const BELT = 620;
const FLOOR = 800;
const PANEL = { x: 1340, y: 110, w: 460, h: 710 };
const SHEET = { w: 236, h: 290 };
const MACHINES = [{ name: "Collect", x: 435 }, { name: "Read", x: 835 }, { name: "Clean", x: 1235 }];
const READ = MACHINES[1].x;

/** The supplier's sheet, by the middle of its bottom edge. Without the warning, an empty space is left. */
function Sheet({ x, y = BELT, scale = 1, warning, lit = 0, opacity = 1 }: { x: number; y?: number; scale?: number; warning: boolean; lit?: number; opacity?: number }) {
  return (
    <div style={{ position: "absolute", left: x - SHEET.w / 2, top: y - SHEET.h, width: SHEET.w, height: SHEET.h, boxSizing: "border-box", padding: "18px 16px", borderRadius: 8, background: c.paper, color: c.bg, fontSize: 25, lineHeight: 1.25, opacity, transform: `scale(${scale})`, transformOrigin: "50% 100%" }}>
      <div style={{ fontWeight: 700, fontSize: 27 }}>Garden hedge</div>
      <div style={{ marginTop: 10 }}>Evergreen. Grows to 3 meters.</div>
      <div style={{ position: "absolute", left: 10, right: 10, bottom: 18, height: 78, boxSizing: "border-box", padding: "7px 6px", borderRadius: 6, fontWeight: 700, background: warning ? `rgba(255, 208, 90, ${lit})` : "none", border: warning ? "3px solid transparent" : `3px dashed ${c.red}` }}>
        {warning && <>Harmful to dogs if eaten.</>}
      </div>
    </div>
  );
}

/** Where a sheet is on the belt. */
function firstTrip(t: number) {
  return 235 + 400 * ramp(t, T.go, T.go + 3) + 400 * ramp(t, T.drop - 1, T.drop + 0.8) + 450 * ramp(t, T.on + 0.4, T.on + 3);
}
const secondTrip = (t: number) => 235 + 1250 * ramp(t, T.fix + 0.6, T.right - 0.1);

function Dog({ now }: { now: number }) {
  return (
    <g stroke={c.blue} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" fill={c.bg3}>
      <path d="M0 -118 q-38 -20 -44 -62" fill="none" transform={`rotate(${Math.sin(now * 9) * 12} 0 -118)`} />
      <path d="M0 -140 h170 q16 0 16 18 v118 h-32 v-62 h-112 v62 h-34 v-118 q0 -18 -8 -18z" />
      <path d="M150 -130 l12 -84 q4 -26 32 -26 h44 q8 30 52 34 q14 2 12 20 q-4 30 -40 30 h-42 l-18 42z" />
      <path d="M176 -238 q-34 8 -30 62 q22 6 34 -18z" fill={c.line2} />
      <circle cx={226} cy={-212} r={4} fill={c.blue} />
      <circle cx={298} cy={-196} r={6} fill={c.blue} />
    </g>
  );
}

/** The customer's garden: a dog walks up to the hedge. */
function Garden({ t, now }: { t: number; now: number }) {
  const show = ramp(t, 0.1, 0.7) * (1 - ramp(t, T.sheet - 0.4, T.sheet));
  const walk = ramp(t, 0.6, 3.4) * 0.6 + ramp(t, T.stronger + 0.6, T.stronger + 3.6) * 0.4;
  const danger = ramp(t, T.wrong, T.wrong + 0.5);
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: show }}>
      <line x1={120} x2={1240} y1={760} y2={760} stroke={c.line2} strokeWidth={5} strokeLinecap="round" />
      <g transform={`translate(0 ${-Math.abs(Math.sin(walk * 22)) * 7})`}>
        <g transform={`translate(${mix(190, 400, walk)} 757) scale(1.15)`}><Dog now={now} /></g>
      </g>
      {/* the hedge */}
      <g transform={`rotate(${Math.sin(now * 1.3) * 0.5} 1000 757)`}>
        <path d="M800 757 V400 q0 -60 54 -62 q26 -52 84 -34 q50 -42 104 0 q62 -14 84 36 q52 8 52 64 V757z" fill={c.bg3} stroke={danger > 0.5 ? c.red : c.line2} strokeWidth={6} strokeLinejoin="round" />
        {Array.from({ length: 25 }, (_, i) => {
          const x = 838 + (i % 5) * 66 + (Math.floor(i / 5) % 2) * 28, y = 410 + Math.floor(i / 5) * 64;
          return <path key={i} d={`M${x} ${y} q14 -24 30 0 q-16 18 -30 0z`} fill={c.line2} />;
        })}
      </g>
    </svg>
  );
}

function Belt({ t, x1, x2, gap }: { t: number; x1: number; x2: number; gap?: number }) {
  // The marks on the belt move with the sheet.
  const shift = (t < T.fix ? firstTrip(t) : secondTrip(t)) % 50;
  const count = Math.floor((x2 - x1) / 50);
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      {[x1 + 60, x2 - 60].map((x) => <line key={x} x1={x} x2={x} y1={BELT + 30} y2={FLOOR} stroke={c.line} strokeWidth={12} />)}
      <line x1={x1} x2={x2} y1={FLOOR + 3} y2={FLOOR + 3} stroke={c.line} strokeWidth={5} strokeLinecap="round" />
      <rect x={x1} y={BELT} width={x2 - x1} height={32} rx={16} fill={c.bg3} stroke={c.line2} strokeWidth={4} />
      {Array.from({ length: count }, (_, i) => {
        const x = x1 + 8 + i * 50 + shift;
        return x < x2 - 22 && <line key={i} x1={x} x2={x + 10} y1={BELT + 25} y2={BELT + 7} stroke={c.line2} strokeWidth={4} />;
      })}
      {/* the gap under the second machine, which closes when it is fixed */}
      {gap !== undefined && gap > 0 && (
        <g>
          <rect x={READ - 48 * gap} y={BELT - 4} width={96 * gap} height={40} fill={c.bg} />
          {[-1, 1].map((s) => <line key={s} x1={READ + s * 48 * gap} x2={READ + s * 48 * gap} y1={BELT - 4} y2={BELT + 36} stroke={c.red} strokeWidth={6} strokeLinecap="round" />)}
        </g>
      )}
    </svg>
  );
}

function Machine({ x, name, now, working, fine }: { x: number; name: string; now: number; working: boolean; fine: number }) {
  const shake = working ? Math.sin(now * 40) * 1.5 : 0;
  return (
    <div style={{ position: "absolute", left: x - 65, top: 270 + shake, width: 130, height: BELT - 276, boxSizing: "border-box", borderRadius: "16px 16px 6px 6px", background: c.line, border: `4px solid ${c.line2}`, textAlign: "center", paddingTop: 30, fontSize: 30, fontWeight: 600 }}>
      {name}
      <svg width={80} height={80} viewBox="-40 -40 80 80" style={{ display: "block", margin: "26px auto 0" }}>
        <g transform={`rotate(${working ? now * 120 : 0})`} stroke={c.blue} strokeWidth={6} fill="none">
          <circle r={19} />
          {Array.from({ length: 8 }, (_, i) => <line key={i} y1={-21} y2={-32} transform={`rotate(${i * 45})`} strokeLinecap="round" />)}
        </g>
      </svg>
      <div style={{ marginTop: 26, fontSize: 25, lineHeight: 1.2, fontWeight: 400, color: c.blue, opacity: fine }}>No<br />errors</div>
    </div>
  );
}

function Line({ t, now }: { t: number; now: number }) {
  const show = ramp(t, T.belt + 0.4, T.belt + 1);
  if (!show) return null;
  const again = t >= T.fix + 0.3;
  const x = again ? secondTrip(t) : firstTrip(t);
  const moving = [[T.go, T.go + 3], [T.drop - 1, T.drop + 0.8], [T.on + 0.4, T.on + 3], [T.fix + 0.6, T.right]].some(([a, b]) => t > a && t < b);
  const gap = 1 - ramp(t, T.fix, T.fix + 0.6);
  const fall = ramp(t, T.drop, T.drop + 0.8);
  const lift = ramp(t, T.fix, T.fix + 0.6);
  // The lost line is small enough for the gap at first, and grows as it falls.
  const strip = { x: READ, y: mix(mix(BELT + 16, FLOOR - 26, fall * fall), BELT + 16, lift) };
  const held = ramp(t, T.belt, T.belt + 1); // the big sheet comes down onto the belt
  const fresh = ramp(t, T.fix + 0.3, T.fix + 0.6);
  return (
    <>
      <div style={{ opacity: show }}><Belt t={t} x1={120} x2={1380} gap={gap} /></div>
      {/* the same sheet before and after the second machine, which hides the join */}
      <AbsoluteFill style={{ clipPath: `inset(0 ${1920 - READ}px 0 0)` }}>
        {held === 1 && <Sheet x={x} warning lit={1} opacity={again ? fresh : 1} />}
      </AbsoluteFill>
      <AbsoluteFill style={{ clipPath: `inset(0 0 0 ${READ}px)` }}><Sheet x={x} warning={again} lit={1} /></AbsoluteFill>
      {/* the lost line */}
      {t > T.drop && lift < 1 && (
        <div style={{ position: "absolute", left: strip.x - 165, top: strip.y - 24, width: 330, height: 48, lineHeight: "48px", textAlign: "center", borderRadius: 6, background: c.yellow, color: c.onYellow, fontSize: 26, fontWeight: 700, transform: `rotate(${Math.sin(fall * Math.PI) * 16 * (1 - lift)}deg) scale(${mix(0.27, 1, fall * fall) * (1 - lift * 0.73)})` }}>Harmful to dogs if eaten.</div>
      )}
      {MACHINES.map((m, i) => (
        <div key={m.name} style={{ opacity: show }}>
          <Machine {...m} now={now} working={moving && Math.abs(x - m.x) < 200} fine={ramp(t, T.on + 0.3 + i * 0.4, T.on + 0.7 + i * 0.4) * (1 - ramp(t, T.fix, T.fix + 0.4))} />
        </div>
      ))}
    </>
  );
}

/** The sheet as the supplier sent it, held up large before it goes onto the belt. */
function Held({ t }: { t: number }) {
  const show = ramp(t, T.sheet, T.sheet + 0.6);
  const down = ramp(t, T.belt, T.belt + 1);
  if (!show || down === 1) return null;
  const at = fly({ x: 680, y: 800 }, { x: 235, y: BELT }, down, 40);
  return (
    <>
      <div style={{ position: "absolute", left: 120, top: 130, width: 240, fontSize: 32, lineHeight: 1.35, color: c.dim, opacity: show * (1 - ramp(t, T.belt, T.belt + 0.3)) }}>What the supplier sent</div>
      <Sheet {...at} y={at.y + (1 - show) * 30} scale={mix(2.25, 1, down)} opacity={show} warning lit={ramp(t, T.sheet + 1, T.sheet + 1.6)} />
    </>
  );
}

function Assistant({ t, now }: { t: number; now: number }) {
  const first = ramp(t, 4.6, 4.9) * (1 - ramp(t, T.stronger, T.stronger + 0.3));
  const second = ramp(t, T.stronger + 2.4, T.stronger + 2.8) * (1 - ramp(t, T.right - 0.4, T.right - 0.1));
  const good = ramp(t, T.right + 0.9, T.right + 1.3);
  const typing = between(t, 2.6, 4.6, 0.3) + between(t, T.stronger + 1, T.stronger + 2.4, 0.3) + between(t, T.right, T.right + 0.9, 0.25);
  const strong = ramp(t, T.stronger + 0.6, T.stronger + 1) * (1 - ramp(t, T.right - 0.4, T.right - 0.1));
  const old = (1 - ramp(t, T.stronger, T.stronger + 0.3)) + ramp(t, T.right + 0.1, T.right + 0.5);
  const given = ramp(t, T.on + 2.8, T.on + 3.4) * (1 - ramp(t, T.fix, T.fix + 0.4));
  const givenAll = ramp(t, T.right - 0.1, T.right + 0.4);
  const model = (k: number, name: string) => <div style={{ position: "absolute", left: 28, top: 24, fontSize: 32, fontWeight: 600, opacity: k }}>{name}</div>;
  const received = (k: number, warning: boolean) => k > 0 && (
    <div style={{ position: "absolute", left: 28, right: 28, top: 474, opacity: k }}>
      <div style={{ fontSize: 26, color: c.dim }}>What the model was given</div>
      <div style={{ marginTop: 12, padding: "16px 20px", borderRadius: 8, background: c.paper, color: c.bg, fontSize: 27, lineHeight: 1.35 }}>
        Garden hedge. Evergreen. Grows to 3 meters.
        {warning && <div style={{ marginTop: 6, fontWeight: 700 }}><span style={{ background: c.yellow, borderRadius: 5, padding: "2px 6px", marginLeft: -6 }}>Harmful to dogs if eaten.</span></div>}
      </div>
    </div>
  );
  return (
    <div style={{ position: "absolute", left: PANEL.x, top: PANEL.y, width: PANEL.w, height: PANEL.h, boxSizing: "border-box", borderRadius: 22, background: c.bg, border: `3px solid ${c.line2}`, opacity: ramp(t, 0.1, 0.7) }}>
      {model(Math.min(1, old), "Your assistant")}
      {model(strong, "A stronger model")}
      <div style={{ position: "absolute", left: 0, right: 0, top: 84, height: 2, background: c.line }} />
      <div style={{ position: "absolute", left: 28, right: 28, top: 108 }}>
        <Bubble y={0} mine opacity={ramp(t, 1, 1.5)}>Is this hedge safe for my dog?</Bubble>
        <Bubble y={156} opacity={Math.min(1, typing)}><Dots now={now} /></Bubble>
        <Bubble y={156} opacity={first}>Yes, it <Wrong k={ramp(t, T.wrong, T.wrong + 0.5)}>should be fine</Wrong>.</Bubble>
        <Bubble y={156} opacity={second}>It's a popular hedge and <Wrong k={ramp(t, T.stronger + 3.4, T.stronger + 3.9)}>should be safe</Wrong>.</Bubble>
        <Bubble y={156} opacity={good}><b style={{ color: c.yellow }}>No.</b> It can harm dogs if they eat it.</Bubble>
      </div>
      {received(given, false)}
      {received(givenAll, true)}
    </div>
  );
}

/** What stays beside the title: the sheet leaving the repaired machine with its warning. */
function Last({ t, now, ending }: SceneProps) {
  return ending > 0 && (
    <div style={{ opacity: ending }}>
      <div style={{ opacity: 0.7 }}><Belt t={t} x1={1210} x2={1790} /></div>
      <div style={{ opacity: 0.7 }}><Machine x={1320} name="Read" now={now} working={false} fine={0} /></div>
      <Sheet x={mix(1500, 1590, ramp(t, T.end, T.end + 2))} warning lit={1} />
    </div>
  );
}

export function Scene({ t, now, ending }: SceneProps) {
  // The left side is gone before the last picture arrives.
  const leave = 1 - ramp(ending, 0, 0.5);
  return (
    <>
      <AbsoluteFill style={{ opacity: leave }}>
        <Garden t={t} now={now} />
        <Line t={t} now={now} />
        <Held t={t} />
        <Assistant t={t} now={now} />
      </AbsoluteFill>
      <Last t={t} now={now} ending={ramp(ending, 0.5, 1)} />
    </>
  );
}
