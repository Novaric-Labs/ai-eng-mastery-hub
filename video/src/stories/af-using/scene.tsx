import { AbsoluteFill } from "remotion";
import { between, c, display, Label, mix, ramp, type Point, type SceneProps } from "../kit";

// A fire truck empties its tank on one flower, and then the barn smokes. The gauge
// carries the story: it becomes an app's limit, then gets a twin for your own time,
// and goes back to the farm, where a watering can leaves it full.

const T = { spray: 1.6, gauge: 4.4, barn: 8.6, nothing: 10.8, limit: 13, time: 19.4, rewind: 23.6, ask: 27, can: 31, ready: 34, end: 38.4 };
const GROUND = 770;
const FLOWER = { x: 300, y: GROUND };
const BARN = { x: 1570, y: GROUND };
const TRUCK = { x: 940, y: GROUND };
const NOZZLE = { x: TRUCK.x + 70, y: GROUND - 262 };
const FARM_DIAL = { x: 940, y: 250, r: 130 };
const APP_DIAL = { x: 500, y: 320, r: 180 };
const TIME_DIAL = { x: 1420, y: 320, r: 180 };

/** How full the truck is (or, in the middle, the app's limit). */
function tank(t: number) {
  if (t < T.limit) return 1 - ramp(t, T.spray + 0.4, T.gauge + 2.2);
  if (t < T.rewind) return ramp(t, T.limit + 0.5, T.limit + 1.2) * (1 - 0.88 * ramp(t, T.limit + 2, T.limit + 4) - 0.12 * ramp(t, T.limit + 4.3, T.limit + 4.9));
  return ramp(t, T.rewind + 1, T.rewind + 2.4) * (1 - 0.45 * ramp(t, T.ready + 1.4, T.ready + 3.8));
}

/* ---- the gauge ---- */
function Gauge({ x, y, r, level, opacity = 1 }: Point & { r: number; level: number; opacity?: number }) {
  const low = level < 0.12;
  const color = low ? c.red : c.yellow;
  const at = (k: number, radius: number) => {
    const a = ((-210 + k * 240) * Math.PI) / 180;
    return { x: x + Math.cos(a) * radius, y: y + Math.sin(a) * radius };
  };
  const arc = (k: number) => {
    const from = at(0, r * 0.8), to = at(k, r * 0.8);
    return `M${from.x} ${from.y}A${r * 0.8} ${r * 0.8} 0 ${k * 240 > 180 ? 1 : 0} 1 ${to.x} ${to.y}`;
  };
  const tip = at(level, r * 0.62);
  return opacity > 0 && (
    <g opacity={opacity}>
      <circle cx={x} cy={y} r={r} fill={c.bg2} stroke={low ? c.red : c.line2} strokeWidth={5} />
      <path d={arc(1)} fill="none" stroke={c.line} strokeWidth={r * 0.1} strokeLinecap="round" />
      {level > 0.01 && <path d={arc(level)} fill="none" stroke={c.blue} strokeWidth={r * 0.1} strokeLinecap="round" />}
      <line x1={x} y1={y} x2={tip.x} y2={tip.y} stroke={color} strokeWidth={r * 0.06} strokeLinecap="round" />
      <circle cx={x} cy={y} r={r * 0.09} fill={color} />
      <text x={x} y={y + r * 0.62} textAnchor="middle" fontSize={Math.max(27, r * 0.19)} fontWeight={600} fill={low ? c.red : c.text}>
        {level > 0.9 ? "Full" : low ? (level > 0.02 ? "Low" : "Empty") : ""}
      </text>
    </g>
  );
}

/* ---- the farm ---- */
function Flower({ x, y, happy, blast, now }: Point & { happy: number; blast: number; now: number }) {
  const lean = mix(38, 0, happy) * (1 - blast) - blast * (46 + Math.sin(now * 30) * 4) + Math.sin(now * 1.4) * 2;
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={4} rx={62} ry={14} fill={c.line2} />
      <path d={`M0 0Q0 -70 ${lean * 0.9} -128`} stroke={c.blue} strokeWidth={9} fill="none" strokeLinecap="round" />
      <path d="M0 -34q34 -34 54 -10q-24 24 -54 10zM0 -50q-34 -30 -52 -6q24 22 52 6z" fill={c.blue} />
      <g transform={`translate(${lean * 0.9} -136) rotate(${lean * 1.6})`}>
        {Array.from({ length: 7 }, (_, i) => <ellipse key={i} cx={0} cy={-32} rx={15} ry={25} fill={c.paper} stroke={c.line2} strokeWidth={2} transform={`rotate(${(i * 360) / 7})`} />)}
        <circle r={17} fill={c.dim} />
      </g>
    </g>
  );
}

function Barn({ smoke, now }: { smoke: number; now: number }) {
  return (
    <g transform={`translate(${BARN.x} ${BARN.y})`}>
      {Array.from({ length: 8 }, (_, i) => {
        const k = (now * 0.28 + i / 8) % 1;
        return <circle key={i} cx={-20 + Math.sin(i * 2.1 + k * 3) * 34 + k * 46} cy={-280 - k * 290} r={20 + k * 42} fill={c.dim} opacity={smoke * Math.sin(k * Math.PI) * 0.6} />;
      })}
      <path d="M-170 0V-190L-120 -280L0 -335L120 -280L170 -190V0z" fill={c.bg3} stroke={c.blue} strokeWidth={5} strokeLinejoin="round" />
      <path d="M-188 -184L-128 -290L0 -350L128 -290L188 -184" fill="none" stroke={c.blue} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
      <rect x={-34} y={-262} width={68} height={62} rx={6} fill={c.bg} stroke={c.blue} strokeWidth={4} />
      {/* a small flame behind the loft window */}
      <path transform={`translate(0 -203) scale(1 ${1 + Math.sin(now * 13) * 0.1})`} d="M-22 0q-8 -24 8 -36q2 12 9 12q-2 -20 10 -28q0 16 12 26q10 12 4 26z" fill={c.red} opacity={smoke} />
      <rect x={-70} y={-140} width={140} height={140} fill={c.bg2} stroke={c.blue} strokeWidth={4} />
      <path d="M-70 -140L70 0M70 -140L-70 0M0 -140V0" stroke={c.blue} strokeWidth={4} />
    </g>
  );
}

/** The cab is on the left. The glass side shows how much water is left. */
function Truck({ x, level, aim, now }: { x: number; level: number; aim: number; now: number }) {
  const roll = ((x - TRUCK.x) / 50) * 57;
  return (
    <g transform={`translate(${x} ${TRUCK.y})`}>
      {/* the water cannon turns from the flower to the barn */}
      <rect x={56} y={-250} width={28} height={50} fill={c.line2} />
      <g transform={`translate(70 -250) rotate(${mix(-148, -32, aim)})`}><rect x={-14} y={-13} width={84} height={26} rx={8} fill={c.dim} /></g>
      <path d="M-300 -50V-150L-262 -226H-130V-50z" fill={c.line} stroke={c.blue} strokeWidth={5} strokeLinejoin="round" />
      <path d="M-278 -142L-248 -204H-180V-142z" fill={c.bg} stroke={c.blue} strokeWidth={4} strokeLinejoin="round" />
      <rect x={-232} y={-246} width={50} height={20} rx={7} fill={c.blue} opacity={0.5 + 0.5 * Math.abs(Math.sin(now * 4))} />
      <text x={-214} y={-106} textAnchor="middle" fontSize={32} fontWeight={600} fill={c.text}>Fire</text>
      <rect x={-130} y={-206} width={430} height={156} rx={10} fill={c.line} stroke={c.blue} strokeWidth={5} />
      <rect x={-100} y={-184} width={370} height={98} rx={10} fill={c.bg} />
      <rect x={-100} y={-184 + 98 * (1 - level)} width={370} height={98 * level} rx={level > 0.1 ? 10 : 0} fill={c.blue} />
      <rect x={-100} y={-184} width={370} height={98} rx={10} fill="none" stroke={c.dim} strokeWidth={4} />
      {[-206, 190].map((wx) => (
        <g key={wx} transform={`translate(${wx} -46) rotate(${roll})`}>
          <circle r={46} fill={c.bg} stroke={c.blue} strokeWidth={6} /><circle r={16} fill={c.blue} />
          <path d="M0 -40V40M-40 0H40" stroke={c.line2} strokeWidth={5} />
        </g>
      ))}
    </g>
  );
}

/** Water through the air. `back` sucks it into the truck again. */
function Jet({ to, bend, now, opacity, back = false }: { to: Point; bend: Point; now: number; opacity: number; back?: boolean }) {
  const side = Math.sign(to.x - NOZZLE.x);
  const d = `M${NOZZLE.x + side * 62} ${NOZZLE.y - 28}Q${bend.x} ${bend.y} ${to.x} ${to.y}`;
  return opacity > 0 && (
    <g opacity={opacity} fill="none" stroke={c.blue} strokeLinecap="round">
      <path d={d} strokeWidth={26} opacity={0.45} />
      <path d={d} strokeWidth={12} strokeDasharray="46 26" strokeDashoffset={(back ? 1 : -1) * now * 620} />
      {[0, 1, 2, 3, 4].map((i) => {
        const k = (now * 2.4 + i / 5) % 1;
        return <circle key={i} cx={to.x + (i - 2) * 38 * k} cy={to.y - Math.sin(k * Math.PI) * 46} r={7} fill={c.blue} stroke="none" opacity={1 - k} />;
      })}
    </g>
  );
}

function WateringCan({ t, now }: { t: number; now: number }) {
  const show = between(t, T.can + 0.1, T.ready + 0.5, 0.5);
  const tilt = between(t, T.can + 0.8, T.ready - 0.1, 0.5) * 32;
  return show > 0 && (
    <g opacity={show}>
      {tilt > 24 && Array.from({ length: 9 }, (_, i) => {
        const k = (now * 1.5 + i / 9) % 1;
        return <circle key={i} cx={338 - (i % 3) * 20 - k * 14} cy={566 + k * 130} r={6} fill={c.blue} opacity={1 - k * 0.5} />;
      })}
      <g transform={`translate(${470} ${mix(540, 520, show)}) rotate(${-tilt})`} stroke={c.yellow} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round">
        <path d="M44 -34Q112 -30 92 22Q82 44 52 44" fill="none" />
        <path d="M-50 30L-112 -38" strokeWidth={16} fill="none" />
        <path d="M-130 -26L-98 -54" strokeWidth={10} />
        <path d="M-50 -44H50L58 62H-58z" fill={c.bg3} />
      </g>
    </g>
  );
}

function Farm({ t, now, ending }: SceneProps) {
  const again = t > T.limit + 1;
  const show = again ? ramp(t, T.rewind + 0.2, T.rewind + 0.8) : ramp(t, -0.4, 0.3) * (1 - ramp(t, T.limit - 0.2, T.limit + 0.3));
  if (!show) return null;
  const drive = ramp(t, 0.1, 1.4);
  const undo = ramp(t, T.rewind + 1, T.rewind + 2.4); // the first try, backwards
  const blast = again ? 1 - ramp(t, T.rewind + 1.6, T.rewind + 2.4) : between(t, T.spray + 0.3, T.gauge + 2.2, 0.4);
  const puddle = again ? 1 - undo : ramp(t, T.spray + 1, T.gauge + 1.6);
  const happy = again ? ramp(t, T.can + 1.3, T.can + 2.6) : ramp(t, T.gauge, T.gauge + 1);
  const smoke = again ? between(t, T.ready + 0.1, T.ready + 3.6, 0.9) : ramp(t, T.barn + 0.2, T.barn + 1.2);
  const aim = again ? ramp(t, T.ready + 0.6, T.ready + 1.3) : ramp(t, T.barn + 1, T.barn + 2);
  const level = tank(t);
  const quiet = 1 - ending;
  const flower = { x: mix(FLOWER.x, 1290, ending), y: GROUND };
  return (
    <g opacity={show}>
      <line x1={mix(120, 1200, ending)} x2={1800} y1={GROUND + 6} y2={GROUND + 6} stroke={c.line2} strokeWidth={5} strokeLinecap="round" />
      <ellipse cx={FLOWER.x + 20} cy={GROUND + 12} rx={170 * puddle} ry={17 * puddle} fill={c.blue} opacity={0.75 * quiet} />
      {/* faded out on the left before it appears beside the barn */}
      <g opacity={Math.abs(1 - 2 * ending)}><Flower {...(ending < 0.5 ? FLOWER : { ...flower, x: 1290 })} happy={happy} blast={blast} now={now} /></g>
      <Barn smoke={smoke} now={now} />
      <g opacity={quiet}>
        <Truck x={mix(1240, TRUCK.x, again ? 1 : drive)} level={level} aim={aim} now={now} />
        {!again && <Jet to={{ x: 330, y: 660 }} bend={{ x: 590, y: 330 }} now={now} opacity={between(t, T.spray, T.gauge + 2.3, 0.3)} />}
        {again && <Jet to={{ x: 330, y: 660 }} bend={{ x: 590, y: 330 }} now={now} back opacity={between(t, T.rewind + 0.8, T.rewind + 2.4, 0.3)} />}
        {again && <Jet to={{ x: 1530, y: 510 }} bend={{ x: 1260, y: 330 }} now={now} opacity={between(t, T.ready + 1.4, T.ready + 3.9, 0.3)} />}
        {/* three last drops are all that comes out for the barn */}
        {!again && [0, 1, 2].map((i) => {
          const k = ramp(t, T.nothing + i * 0.45, T.nothing + 0.7 + i * 0.45);
          return <circle key={i} cx={NOZZLE.x + 66 + k * 26} cy={NOZZLE.y - 26 + k * k * 110} r={9} fill={c.blue} opacity={k > 0 && k < 1 ? 1 : 0} />;
        })}
        <WateringCan t={t} now={now} />
      </g>
    </g>
  );
}

/** The first gauge hangs lower while it is alone, and its jobs stand beside it. */
const alone = (t: number) => 1 - ramp(t, T.time - 0.9, T.time - 0.4);

/* ---- the same gauge, away from the farm ---- */
function Job({ x, top, k, title, note, bad }: { x: number; top: number; k: number; title: string; note: string; bad?: boolean }) {
  return (
    <div style={{ position: "absolute", left: x - 310, width: 620, top: top + (1 - k) * 24, boxSizing: "border-box", padding: "16px 30px", borderRadius: 14, opacity: k, background: c.bg2, border: `2px solid ${bad ? c.red : c.line2}`, fontSize: 36, lineHeight: 1.3 }}>
      <div style={{ fontWeight: 600 }}>{title}</div>
      <div style={{ fontSize: 30, color: bad ? c.red : c.dim }}>{note}</div>
    </div>
  );
}

function Limits({ t }: { t: number }) {
  const out = 1 - ramp(t, T.rewind - 0.3, T.rewind + 0.1);
  const at = (from: number) => ramp(t, from, from + 0.5) * out;
  // the jobs start beside the gauge, then drop down and slide under it to make room for the second one
  const low = alone(t), slide = ramp(t, T.time - 0.4, T.time + 0.2);
  const jobX = mix(1270, APP_DIAL.x, slide);
  const name = (x: number, k: number, text: string, down = 0) => (
    <div style={{ position: "absolute", left: x - 400, width: 800, top: 62 + down, textAlign: "center", fontFamily: display, fontSize: 42, fontWeight: 600, opacity: k }}>{text}</div>
  );
  return (
    <>
      {name(APP_DIAL.x, at(T.limit + 0.9), "The app's limit", low * 110)}
      {name(TIME_DIAL.x, at(T.time + 0.2), "Your time for checking")}
      <Job x={jobX} top={mix(545, 285, low)} k={at(T.limit + 1.7)} title="Fix a few typos" note="Done by the strongest model" />
      <Job x={jobX} top={mix(685, 455, low)} k={at(T.limit + 4.5)} title="Compare three contracts" note="The limit is used up" bad />
      <Job x={TIME_DIAL.x} top={545} k={at(T.time + 0.7)} title="Polish a thank-you note" note="Checked for an hour" />
      <Job x={TIME_DIAL.x} top={685} k={at(T.time + 2.5)} title="Add up the yearly report" note="No time left to check" bad />
    </>
  );
}

/** The two questions, answered for the flower and for the barn. */
function Questions({ t }: { t: number }) {
  const card = (left: number, out: number, easy: string, wrong: string) => {
    const k = ramp(t, T.ask - 0.1, T.ask + 0.4) * (1 - ramp(t, out, out + 0.4));
    const second = ramp(t, T.ask + 1.5, T.ask + 2);
    const answer = (from: number) => ({ fontSize: 42, fontWeight: 600, color: c.yellow, opacity: ramp(t, from, from + 0.4) });
    return (
      <div style={{ position: "absolute", left, top: 76, width: 480, height: 300, boxSizing: "border-box", padding: "24px 32px", borderRadius: 18, background: c.bg2, border: `2px solid ${c.line2}`, opacity: k, lineHeight: 1.35 }}>
        <div style={{ fontSize: 31, color: c.dim }}>How hard is the job?</div>
        <div style={answer(T.ask + 0.7)}>{easy}</div>
        <div style={{ marginTop: 22, fontSize: 31, color: c.dim, opacity: second }}>What if it goes wrong?</div>
        <div style={answer(T.ask + 2.3)}>{wrong}</div>
      </div>
    );
  };
  return (
    <>
      {card(120, T.ready - 0.3, "Easy", "Just water it again")}
      {card(1320, T.ready - 0.5, "Hard", "The barn is gone")}
    </>
  );
}

export function Scene({ t, now, ending }: SceneProps) {
  // the gauge travels from the truck to the app, back again, and to its last place
  const app = ramp(t, T.limit - 0.1, T.limit + 0.8) * (1 - ramp(t, T.rewind, T.rewind + 0.8));
  const x = mix(mix(FARM_DIAL.x, APP_DIAL.x, app), 1290, ending);
  const y = mix(mix(FARM_DIAL.y, APP_DIAL.y + alone(t) * 110, app), 300, ending);
  const r = mix(FARM_DIAL.r, APP_DIAL.r, app);
  const spent = 1 - 0.9 * ramp(t, T.time + 0.9, T.time + 2.3) - 0.1 * ramp(t, T.time + 2.4, T.time + 2.9);
  const label = ramp(t, 1, 1.5) * (1 - ramp(t, T.limit - 0.4, T.limit - 0.1)) + ramp(t, T.rewind + 0.9, T.rewind + 1.3);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Farm t={t} now={now} ending={ending} />
        <Gauge x={x} y={y} r={r} level={tank(t)} opacity={ramp(t, 0.8, 1.3)} />
        <Gauge {...TIME_DIAL} level={spent} opacity={between(t, T.time + 0.1, T.rewind + 0.1, 0.5)} />
      </svg>
      <AbsoluteFill style={{ opacity: 1 - ending }}>
        <div style={{ position: "absolute", left: 740, width: 400, top: 66, textAlign: "center", color: c.dim, fontSize: 30, opacity: label }}>Water in the truck</div>
        <div style={{ position: "absolute", left: 120, top: 110, display: "flex", alignItems: "center", gap: 20, fontFamily: display, fontSize: 52, fontWeight: 600, opacity: between(t, T.rewind + 0.3, T.ask - 0.2, 0.4) }}>
          <svg width={64} height={44}><path d="M30 2V42L2 22zM62 2V42L34 22z" fill={c.text} /></svg>Rewind
        </div>
        <Limits t={t} />
        <Questions t={t} />
      </AbsoluteFill>
    </>
  );
}
