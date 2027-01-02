import { type ReactNode } from "react";
import { AbsoluteFill, interpolateColors } from "remotion";
import { between, c, display, fly, Label, mix, ramp, type Point, type SceneProps } from "../kit";

// The model is an engine. It fails in a cart that can't see, steer or stop, and
// then the very same engine is lifted across into a proper car: the harness.

const T = { first: 3.2, second: 6.2, same: 8, engine: 12, crash: 18, lift: 19.3, parts: 23.8, harness: 27.4, catch: 35.4 };
const GROUND = 770;
/** Where the engine sits, measured from the middle of the cart and of the car. */
const IN_CART = { x: 10, y: -112 };
const IN_CAR = { x: 215, y: -112 };
const CAR = { x: 1000, y: GROUND };
const WALL = 1600;
/** The cart is drawn larger than the car, so that it fills the picture on its own. */
const BIG = 1.5;

/* ---- the test ---- */
const TASKS = 39;
const COLUMNS = [
  { x: 180, where: "In the researchers' own software", solved: 20, score: "51%", at: T.first + 0.2, done: T.first + 1.7 },
  { x: 1030, where: "In another program", solved: 37, score: "95%", at: T.first + 2, done: T.second },
];

/** The same test, taken by the same model inside two different programs. */
function Tests({ t }: { t: number }) {
  const out = 1 - ramp(t, T.engine - 0.3, T.engine + 0.2);
  return out > 0 && (
    <AbsoluteFill style={{ opacity: out }}>
      {COLUMNS.map((col, i) => {
        const show = ramp(t, 0.2 + i * 0.5, 0.8 + i * 0.5);
        const filled = ramp(t, col.at, col.done) * col.solved;
        const changed = ramp(t, T.same + 1.5 + i * 0.3, T.same + 2 + i * 0.3);
        return (
          <div key={col.x} style={{ position: "absolute", left: col.x, top: 90, width: 710, opacity: show, transform: `translateY(${(1 - show) * 24}px)` }}>
            <div style={{ height: 420, boxSizing: "border-box", borderRadius: 12, background: c.paper, color: c.bg, padding: "30px 40px" }}>
              <div style={{ fontSize: 30, color: c.paperDim }}>Test: repeat published research</div>
              <div style={{ marginTop: 26, display: "grid", gridTemplateColumns: "repeat(13, 36px)", gap: 11 }}>
                {Array.from({ length: TASKS }, (_, n) => (
                  <span key={n} style={{ height: 36, boxSizing: "border-box", borderRadius: 6, border: `3px solid ${n < filled ? c.line2 : "#c3cde6"}`, background: n < filled ? c.line2 : "transparent" }} />
                ))}
              </div>
              <div style={{ marginTop: 22, fontFamily: display, fontSize: 112, lineHeight: 1, fontWeight: 600, opacity: ramp(t, col.done, col.done + 0.35) }}>{col.score}</div>
            </div>
            {/* the software, with the model inside it */}
            <div style={{ marginTop: 30, height: 250, boxSizing: "border-box", borderRadius: 18, background: c.bg2, border: `4px ${i ? "solid" : "dashed"} ${interpolateColors(changed, [0, 1], [c.line2, c.blue])}`, padding: "24px 36px" }}>
              <div style={{ fontSize: 32, color: changed > 0.5 ? c.text : c.dim }}>{col.where}</div>
              <div style={{ marginTop: 26, display: "inline-block", padding: "26px 44px", borderRadius: 12, background: c.yellow, color: c.onYellow, fontSize: 40, fontWeight: 600, transform: `scale(${1 + 0.08 * between(t, T.same + 0.2, T.same + 1.3, 0.4)})` }}>GPT-5.4</div>
              <span style={{ marginLeft: 30, fontSize: 32, color: c.yellow, opacity: ramp(t, T.same + 0.4, T.same + 0.8) }}>The same model</span>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
}

/* ---- the machines, drawn from the ground up at 0, 0 ---- */
function Wheel({ x, r, turn, flat = 0 }: { x: number; r: number; turn: number; flat?: number }) {
  return (
    <g transform={`translate(${x} ${-r}) rotate(${turn})`}>
      <ellipse rx={r} ry={r - flat} fill={c.bg} stroke={c.blue} strokeWidth={9} />
      {[0, 60, 120].map((a) => <line key={a} x1={-r + 14} x2={r - 14} stroke={c.line2} strokeWidth={5} transform={`rotate(${a})`} />)}
      <circle r={r * 0.2} fill={c.blue} />
    </g>
  );
}

/** The bottom middle of the engine is at 0, 0. */
function Engine({ x, y, now, rot = 0, name = 1, size = 1 }: Point & { now: number; rot?: number; name?: number; size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${size})`}>
      {[-62, -20, 22].map((cx) => <rect key={cx} x={cx} y={-152} width={34} height={30} rx={5} fill={c.yellow} stroke={c.bg} strokeWidth={3} />)}
      <rect x={-85} y={-126} width={165} height={126} rx={12} fill={c.yellow} />
      <g transform={`translate(92 -60) scale(${Math.cos(now * 9)} 1)`}><rect x={-7} y={-42} width={14} height={84} rx={7} fill={c.yellow} stroke={c.bg} strokeWidth={3} /></g>
      <text x={-3} y={-50} textAnchor="middle" fontSize={38} fontWeight={700} fill={c.onYellow} opacity={name}>Model</text>
    </g>
  );
}

function Cart({ x, turn, rot, opacity }: { x: number; turn: number; rot: number; opacity: number }) {
  return (
    <g transform={`translate(${x} ${GROUND}) rotate(${rot}) scale(${BIG})`} opacity={opacity}>
      <path d="M-210 -100L-290 -215M-312 -215H-268" stroke={c.blue} strokeWidth={9} strokeLinecap="round" fill="none" />
      <rect x={-215} y={-112} width={430} height={24} rx={4} fill={c.bg3} stroke={c.blue} strokeWidth={5} />
      <Wheel x={-130} r={48} turn={turn} flat={6} />
      <Wheel x={130} r={48} turn={turn + 40} flat={6} />
    </g>
  );
}

function Car({ turn, color, lit, opacity = 1 }: { turn: number; color: string; lit: number[]; opacity?: number }) {
  const part = (k: number) => interpolateColors(k, [0, 1], [c.blue, c.yellow]);
  const [glass, brakes, spare] = lit;
  return (
    <g opacity={opacity} strokeLinejoin="round" strokeLinecap="round">
      {/* spare wheel on the back */}
      <g transform="translate(-562 -232)">
        <circle r={74} fill={c.bg} stroke={part(spare)} strokeWidth={11} />
        <circle r={26} fill="none" stroke={part(spare)} strokeWidth={6} />
      </g>
      <path d="M-490 -232H-470" stroke={c.blue} strokeWidth={14} />
      {/* body, with an open engine bay */}
      <path d="M-470 -84V-290H-400L-340 -440H0L100 -300H480Q520 -300 520 -260V-84Z" fill={c.bg3} stroke={color} strokeWidth={8} />
      <path d="M106 -284H326V-98H106Z" fill={c.bg} stroke={c.line2} strokeWidth={4} />
      <path d="M-365 -300L-318 -412H-190V-300Z" fill={c.bg} stroke={c.line2} strokeWidth={4} />
      <path d="M-165 -300V-412H-22L58 -300Z" fill={c.bg} stroke={c.line2} strokeWidth={4} />
      <path d="M0 -440L100 -300" stroke={part(glass)} strokeWidth={16} />
      {/* steering wheel, mirror, door and lamp */}
      <path d="M-28 -300L-52 -340M-78 -326L-28 -356" stroke={c.blue} strokeWidth={8} />
      <path d="M72 -322H112V-350H84Z" fill={c.blue} stroke={c.blue} strokeWidth={4} />
      <path d="M-178 -300V-100M-150 -262H-112" stroke={c.line2} strokeWidth={6} />
      <rect x={494} y={-262} width={26} height={54} rx={10} fill={c.text} />
      {[-300, 412].map((x) => (
        <g key={x}>
          <circle cx={x} cy={-84} r={100} fill={c.bg} />
          <Wheel x={x} r={84} turn={turn} />
          {/* brake disc and the shoe that grips it */}
          <circle cx={x} cy={-84} r={46} fill={c.bg2} stroke={part(brakes)} strokeWidth={8} />
          <path d={`M${x + 24} -123A46 46 0 0 1 ${x + 45} -74`} stroke={part(brakes)} strokeWidth={22} fill="none" />
        </g>
      ))}
    </g>
  );
}

/* ---- what the parts stand for ---- */
function Part({ x, y, k, name, job, jobK }: Point & { k: number; name: string; job: string; jobK: number }) {
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: k, whiteSpace: "nowrap" }}>
      <div style={{ fontSize: 36, fontWeight: 600, color: c.text, opacity: jobK }}>{job}</div>
      <div style={{ marginTop: 2, fontSize: 32, color: c.dim }}>{name}</div>
    </div>
  );
}

const Missing = ({ x, k, children }: { x: number; k: number; children: ReactNode }) => (
  <div style={{ position: "absolute", left: x, top: 150, opacity: k, display: "flex", alignItems: "center", gap: 16, fontSize: 42, whiteSpace: "nowrap", transform: `translateY(${(1 - k) * 16}px)` }}>
    <svg width={34} height={34} viewBox="0 0 34 34" stroke={c.red} strokeWidth={6} strokeLinecap="round"><path d="M5 5L29 29M29 5L5 29" /></svg>
    {children}
  </div>
);

/** Two models, each tested in two harnesses. The gap can be wide or narrow. */
function Gaps({ t }: { t: number }) {
  const show = ramp(t, T.catch + 0.3, T.catch + 0.8);
  const x = (score: number) => 640 + (score - 40) * 17;
  const rows = [{ name: "GPT-5.4", from: 51, to: 95, y: 150 }, { name: "Another model", from: 82, to: 90, y: 255 }];
  return show > 0 && (
    <div style={{ opacity: show }}>
      <Label x={250} y={62}>Scores in two different harnesses</Label>
      {rows.map(({ name, from, to, y }, i) => {
        const k = ramp(t, T.catch + 0.7 + i * 0.9, T.catch + 1.6 + i * 0.9);
        const score = (value: number, left: number, o: number) => <div style={{ position: "absolute", left, top: y - 23, width: 90, textAlign: "center", fontSize: 34, fontWeight: 600, opacity: o }}>{value}%</div>;
        return (
          <div key={name}>
            <div style={{ position: "absolute", left: 250, top: y - 25, fontSize: 36 }}>{name}</div>
            <div style={{ position: "absolute", left: x(from), top: y - 9, height: 18, borderRadius: 9, width: (x(to) - x(from)) * k, background: i ? c.blue : c.line2 }} />
            {score(from, x(from) - 104, ramp(k, 0, 0.3))}
            {score(to, x(to) + 14, ramp(k, 0.7, 1))}
          </div>
        );
      })}
    </div>
  );
}

/** Cart, crane and car share one road. */
function Road({ t, now, ending }: SceneProps) {
  const show = ramp(t, T.engine + 0.1, T.engine + 0.7);
  if (!show) return null;
  // The cart rattles along until it meets a wall.
  const drive = Math.min(1, Math.max(0, (t - T.engine) / (T.crash - T.engine)));
  const hit = ramp(t, T.crash, T.crash + 0.15) * (1 - ramp(t, T.crash + 0.3, T.crash + 0.9));
  const rolling = t < T.crash ? 1 : 0;
  const cartX = mix(590, WALL - 326, drive * drive * 0.5 + drive * 0.5) - 46 * ramp(t, T.crash + 0.1, T.crash + 0.8);
  const rattle = rolling * Math.sin(t * 31) * 1.7 + hit * 9;
  const cartOut = 1 - ramp(t, T.lift + 1.2, T.lift + 1.8);

  // The crane lifts the engine, waits for the car, and lowers it in.
  const grab = ramp(t, T.lift - 0.3, T.lift + 0.4);
  const up = ramp(t, T.lift + 0.5, T.lift + 1.5);
  const across = ramp(t, T.lift + 1.3, T.lift + 2.7);
  const down = ramp(t, T.lift + 2.7, T.lift + 3.6);
  const away = ramp(t, T.lift + 3.7, T.lift + 4.3);
  const start = { x: cartX + IN_CART.x * BIG, y: GROUND + IN_CART.y * BIG - Math.abs(rolling * Math.sin(t * 27) * 7) };
  const seat = { x: CAR.x + IN_CAR.x, y: CAR.y + IN_CAR.y };
  const engine = { x: mix(start.x, seat.x, across), y: mix(mix(start.y, 310, up), seat.y, down) };
  const size = mix(BIG, 1, across);
  const hookY = mix(-60, engine.y - 168 * size, grab) * (1 - away) - 60 * away;

  // The car rolls in, then drives on the spot while the road moves under it.
  const enter = ramp(t, T.lift + 1.4, T.lift + 2.6);
  const driving = Math.max(0, t - T.parts);
  const turn = driving * 150 + enter * 260;
  const lit = [0.3, 1.1, 2.1].map((d, i) => between(t, T.parts + d, T.parts + 3.4, 0.3) + between(t, T.harness + [2.7, 4.1, 5.5][i], T.harness + [4, 5.4, 7.8][i], 0.3));
  const named = between(t, T.harness + 0.3, T.harness + 2.6, 0.4);
  const park = { x: mix(CAR.x, 1517, ending), y: mix(CAR.y, 650, ending), s: mix(1, 0.5, ending) };
  const bounce = driving && Math.sin(now * 6) * 1.5;
  const inCar = down === 1;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: show }}>
      <g opacity={1 - ending}>
        <line x1={120} x2={1800} y1={GROUND + 4} y2={GROUND + 4} stroke={c.line2} strokeWidth={6} />
        {Array.from({ length: 9 }, (_, i) => {
          const x = 120 + ((((i * 190 - driving * 220) % 1710) + 1710) % 1710);
          return <line key={i} x1={x} x2={Math.min(1800, x + 80)} y1={GROUND + 42} y2={GROUND + 42} stroke={c.line} strokeWidth={6} opacity={between(x, 110, 1810, 60)} />;
        })}
      </g>
      <g opacity={cartOut}>
        {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={WALL + (i % 2) * 14} y={GROUND - 84 * (i + 1)} width={150} height={76} rx={5} fill={c.bg3} stroke={hit > 0.1 ? c.red : c.line2} strokeWidth={4} />)}
        <Cart x={cartX} turn={(cartX - 300) * 1.2} rot={rattle} opacity={1} />
      </g>
      {/* bolts shaken loose by the crash */}
      {[0, 1, 2].map((i) => {
        const k = ramp(t, T.crash + 0.05, T.crash + 1.1);
        const at = fly({ x: cartX + 250, y: GROUND - 180 }, { x: cartX - 400 - i * 70, y: GROUND - 8 }, k, 170 + i * 50);
        return <circle key={i} {...{ cx: at.x, cy: at.y }} r={9} fill={c.blue} opacity={k > 0 ? cartOut : 0} />;
      })}
      <g transform={`translate(${park.x + (1 - enter) * -260} ${park.y + bounce}) scale(${park.s})`} opacity={enter}>
        <Car turn={turn} color={interpolateColors(named, [0, 1], [c.blue, c.yellow])} lit={lit} />
        {inCar && <Engine {...IN_CAR} now={now} name={1 - ending} />}
      </g>
      {!inCar && <Engine {...engine} size={size} now={now} rot={rattle * (1 - up)} />}
      {grab > 0 && away < 1 && (
        <g stroke={c.text} strokeWidth={6} fill="none" strokeLinecap="round">
          <line x1={engine.x} x2={engine.x} y1={-10} y2={hookY - 34} />
          <path d={`M${engine.x} ${hookY - 34}V${hookY - 14}M${engine.x - 62 * size} ${hookY + 16}L${engine.x} ${hookY - 14}L${engine.x + 58 * size} ${hookY + 16}`} />
        </g>
      )}
    </svg>
  );
}

export function Scene(props: SceneProps) {
  const { t, ending } = props;
  const gone = 1 - ramp(t, T.lift - 0.1, T.lift + 0.4);
  const labels = 1 - ramp(t, T.catch - 0.3, T.catch);
  const leader = (d: string, k: number) => <path d={d} stroke={c.dim} strokeWidth={4} fill="none" strokeLinecap="round" opacity={k * labels} />;
  const [glass, brakes, spare] = [0.3, 1.1, 2.1].map((d) => ramp(t, T.parts + d, T.parts + d + 0.4));
  const job = (d: number) => ramp(t, T.harness + d, T.harness + d + 0.4);
  return (
    <>
      <Tests t={t} />
      <Road {...props} />
      <AbsoluteFill style={{ opacity: 1 - ending }}>
        <Missing x={250} k={ramp(t, T.engine + 4, T.engine + 4.3) * gone}>No windshield</Missing>
        <Missing x={780} k={ramp(t, T.engine + 4.6, T.engine + 4.9) * gone}>No steering</Missing>
        <Missing x={1260} k={ramp(t, T.engine + 5.2, T.engine + 5.5) * gone}>No brakes</Missing>
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          {leader("M1140 262L1066 386", glass)}
          {leader("M1560 590L1478 650", brakes)}
          {leader("M220 308L376 486", spare)}
        </svg>
        <AbsoluteFill style={{ opacity: labels }}>
          <Part x={1110} y={160} k={glass} name="Windshield" job="What the model sees" jobK={job(2.7)} />
          <Part x={1545} y={490} k={brakes} name="Brakes" job="What it may do" jobK={job(4.1)} />
          <Part x={150} y={205} k={spare} name="Spare wheel" job="How it recovers from a crash" jobK={job(5.5)} />
          <div style={{ position: "absolute", left: 150, top: 62, fontFamily: display, fontSize: 76, fontWeight: 600, opacity: ramp(t, T.harness + 0.5, T.harness + 1) }}>The harness</div>
        </AbsoluteFill>
        <Gaps t={t} />
      </AbsoluteFill>
    </>
  );
}
