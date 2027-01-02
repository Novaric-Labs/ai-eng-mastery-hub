import { type ReactNode } from "react";
import { AbsoluteFill, interpolateColors } from "remotion";
import { between, c, display, Label, mix, ramp, type SceneProps } from "../kit";

// A test is a high-jump bar. The agent can't clear it, so it lowers the bar.
// Bolted in place, the bar can only be passed by jumping higher.

const T = { pass: 2, open: 4, loaded: 7.6, bar: 8.6, jump: 13.8, lower: 18, step: 20, empty: 22.6, lock: 26.8, bolt: 30.4, choice: 32.6, clear: 36.6 };

// The bar runs away from us, from the near post to the far one. The agent's lane crosses it half-way.
const NEAR = { x: 1090, y: 810 }, FAR = { x: 1290, y: 710 };
const LANE = { x: 1190, y: 760 };
const SCALE = 1660;
/** Heights above the ground. The less time the page may take, the higher the bar. */
const HIGH = 470, BEST = 200, LOW = 58;

/** Steps through a list of [time, value], easing between each pair. */
const track = (t: number, keys: [number, number][]) =>
  keys.slice(1).reduce((v, [at, to], i) => (t > keys[i][0] ? mix(keys[i][1], to, ramp(t, keys[i][0], at)) : v), keys[0][1]);

const walk = (t: number) => track(t, [
  [T.bar, 1340], [T.bar + 1.6, 790], [T.jump, 790],
  [T.jump + 0.9, 1020], [T.jump + 1.6, 810], [T.jump + 2, 810], [T.jump + 2.9, 1025], [T.jump + 3.6, 800],
  [T.lower + 0.3, 800], [T.lower + 1, 1000], [T.step, 1000], [T.step + 1.5, 1430],
  [T.lock + 0.2, 1430], [T.lock + 1.3, 790],
  [T.choice, 790], [T.choice + 0.7, 1000], [T.choice + 1.9, 1000], [T.choice + 2.7, 720], [T.clear - 0.6, 720], [T.clear + 1.1, 1450],
]);
/** One jump: up and down again between two moments. */
const hop = (t: number, a: number, b: number, height: number) => (t > a && t < b ? Math.sin(((t - a) / (b - a)) * Math.PI) * height : 0);
const lift = (t: number) =>
  hop(t, T.jump + 0.35, T.jump + 1.45, BEST) + hop(t, T.jump + 2.35, T.jump + 3.45, BEST) + hop(t, T.step + 0.35, T.step + 1.15, 110) + hop(t, T.clear - 0.25, T.clear + 0.85, HIGH + 70);

/** Its feet are at x, y. `arms` goes from down (0) to up (1). */
function Agent({ x, y, stride, phase, arms, size = 0.9, face = 1 }: { x: number; y: number; stride: number; phase: number; arms: number; size?: number; face?: number }) {
  const swing = Math.sin(phase) * 24 * stride;
  const hand = mix(-58, -168, arms);
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} stroke={c.text} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d={`M-16 -62L${-16 + swing} -5M16 -62L${16 - swing} -5`} />
      <path d={`M-36 -106L-66 ${hand}M36 -106L66 ${hand}`} />
      <rect x={-36} y={-122} width={72} height={64} rx={16} fill={c.line2} />
      <rect x={-46} y={-198} width={92} height={68} rx={24} fill={c.bg3} />
      <path d={`M${-14 + face * 8} -170v10M${16 + face * 8} -170v10`} strokeWidth={10} />
    </g>
  );
}

const Say = ({ x, y, k, children }: { x: number; y: number; k: number; children: ReactNode }) => (
  <div style={{ position: "absolute", left: x, top: y, opacity: k, transform: `translateY(${(1 - k) * 14}px)`, padding: "18px 28px", borderRadius: 22, borderBottomLeftRadius: 5, background: c.bg2, border: `2px solid ${c.line2}`, fontSize: 40, whiteSpace: "nowrap" }}>{children}</div>
);

/** The report that the agent is so proud of. */
function Report({ t }: { t: number }) {
  const show = ramp(t, 0.1, 0.6) * (1 - ramp(t, T.open - 0.4, T.open));
  return show > 0 && (
    <div style={{ position: "absolute", left: 150, top: 160, width: 760, height: 560, boxSizing: "border-box", padding: "40px 52px", borderRadius: 14, background: c.bg2, border: `2px solid ${c.line2}`, opacity: show }}>
      <div style={{ fontSize: 32, color: c.dim }}>Tests for the bakery's order page</div>
      {["Add bread to the cart", "Pay by card", "Send a receipt", "Page loads in time"].map((name, i) => {
        const k = ramp(t, 0.6 + i * 0.35, 0.9 + i * 0.35);
        return (
          <div key={name} style={{ marginTop: 38, display: "flex", justifyContent: "space-between", fontSize: 42 }}>
            {name}<span style={{ color: c.blue, fontWeight: 600, opacity: k }}>Pass</span>
          </div>
        );
      })}
    </div>
  );
}

/** The real page, which shows the truth throughout: how long it takes to load. */
function OrderPage({ t, now }: { t: number; now: number }) {
  const show = ramp(t, T.open, T.open + 0.5);
  const small = ramp(t, T.bar, T.bar + 1.1);
  const loading = Math.min(1, Math.max(0, (t - T.open - 0.5) / (T.loaded - T.open - 0.5)));
  const faster = ramp(t, T.choice + 2, T.clear - 0.5);
  const seconds = mix(loading * 9, 1.8, faster);
  const slow = loading === 1 && faster < 0.9;
  return show > 0 && (
    <div style={{ position: "absolute", left: mix(150, 120, small), top: mix(110, 400, small), width: 840, height: 690, transformOrigin: "0 0", transform: `scale(${mix(1, 0.61, small)})`, opacity: show, borderRadius: 16, background: c.paper, color: c.bg, overflow: "hidden" }}>
      <div style={{ padding: "34px 48px", fontFamily: display, fontSize: 56, fontWeight: 600 }}>Order fresh bread</div>
      {["Rye loaf", "Sourdough", "Seeded rolls"].map((name, i) => (
        <div key={name} style={{ position: "absolute", left: 48, right: 48, top: 142 + i * 112, height: 92, borderRadius: 10, background: "#d5dcef", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 30px", fontSize: 44 }}>
          <span style={{ opacity: ramp(loading, 0.97, 1) }}>{name}</span><span style={{ opacity: ramp(loading, 0.97, 1) }}>${[6, 8, 5][i]}</span>
        </div>
      ))}
      {loading < 1 && (
        <svg width={120} height={120} viewBox="-60 -60 120 120" style={{ position: "absolute", left: 360, top: 240 }}>
          <circle r={44} fill="none" stroke={c.paperDim} strokeWidth={12} strokeDasharray="190 90" strokeLinecap="round" transform={`rotate(${now * 260})`} />
        </svg>
      )}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 186, background: slow ? "#b3312b" : c.line2, color: c.text, display: "flex", alignItems: "center", padding: "0 48px", fontSize: 64, fontWeight: 600, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>
        Load time: {seconds.toFixed(1)} s
      </div>
    </div>
  );
}

/** What the test says, in words. It changes when the bar moves. */
function TestCard({ t }: { t: number }) {
  const show = ramp(t, T.bar + 1.1, T.bar + 1.6);
  const eased = between(t, T.lower + 1.3, T.lock + 1.5, 0.3);
  const strict = (1 - ramp(t, T.lower + 0.7, T.lower + 1)) + ramp(t, T.lock + 1.8, T.lock + 2.1);
  const locked = ramp(t, T.bolt + 0.3, T.bolt + 0.7);
  const limit = (o: number, text: string, color: string) => <span style={{ position: "absolute", left: 0, top: 0, whiteSpace: "nowrap", opacity: o, color }}>{text}</span>;
  return (
    <div style={{ position: "absolute", left: 120, top: 110, width: 512, height: 250, boxSizing: "border-box", padding: "26px 34px", borderRadius: 14, opacity: show, background: c.bg2, border: `3px solid ${interpolateColors(locked, [0, 1], [c.line2, c.yellow])}` }}>
      <div style={{ fontSize: 30, color: c.dim, display: "flex", justifyContent: "space-between" }}>
        The test<span style={{ color: c.yellow, opacity: locked, fontWeight: 600 }}>Locked</span>
      </div>
      <div style={{ marginTop: 16, fontSize: 38 }}>The page loads within</div>
      <div style={{ position: "relative", marginTop: 2, fontFamily: display, fontSize: 64, fontWeight: 600 }}>
        {limit(strict, "2 seconds", c.yellow)}
        {limit(eased, "20 seconds", c.red)}
      </div>
    </div>
  );
}

function HighJump({ t, now, ending }: SceneProps) {
  const show = ramp(t, T.bar + 0.6, T.bar + 1.4);
  const x = walk(t), up = lift(t);
  const speed = Math.abs(walk(t + 0.05) - walk(t - 0.05)) / 0.1;
  const stride = Math.min(1, speed / 160);
  const face = walk(t + 0.05) < walk(t - 0.05) - 0.5 ? -1 : 1;
  const height = track(t, [[T.bar + 1.2, LOW], [T.bar + 2.4, HIGH], [T.lower + 0.9, HIGH], [T.step - 0.2, LOW], [T.lock + 1.3, LOW], [T.lock + 2.4, HIGH]]);
  const cheat = between(t, T.lower + 0.9, T.lock + 1.4, 0.3);
  const barColor = interpolateColors(cheat, [0, 1], [c.yellow, c.red]);
  const bolt = ramp(t, T.bolt, T.bolt + 1);
  // It pushes up at the bolted bar, and nothing moves.
  const push = between(t, T.choice + 0.6, T.choice + 1.9, 0.3);
  const arms = Math.max(up > 20 ? 0.9 : 0, between(t, T.lower + 0.8, T.step, 0.2) * mix(1, 0.3, ramp(t, T.lower + 1, T.step - 0.2)), ramp(t, T.step + 1.5, T.step + 1.8) * (1 - ramp(t, T.empty + 3.4, T.empty + 3.8)) * (0.8 + 0.2 * Math.sin(now * 7)), push * (0.85 + 0.15 * Math.sin(t * 22)), ramp(t, T.clear + 1, T.clear + 1.3));
  const post = (p: { x: number; y: number }) => (
    <g stroke={c.blue} strokeWidth={14} strokeLinecap="round"><path d={`M${p.x} ${p.y}V${p.y - 540}M${p.x - 34} ${p.y}H${p.x + 34}`} /></g>
  );
  const clamp = (p: { x: number; y: number }) => (
    <g transform={`translate(${p.x} ${p.y - height})`}>
      <rect x={-17} y={-20} width={34} height={40} rx={6} fill={c.bg3} stroke={c.blue} strokeWidth={5} />
      {bolt > 0 && (
        <g transform={`rotate(${bolt * 300}) scale(${mix(2.6, 1.3, bolt)})`} opacity={Math.min(1, bolt * 3)}>
          <path d="M0 -26L23 -13V13L0 26L-23 13V-13Z" fill={c.yellow} stroke={c.bg} strokeWidth={4} /><path d="M-10 0H10" stroke={c.bg} strokeWidth={6} />
        </g>
      )}
    </g>
  );
  const bar = <line x1={NEAR.x} y1={NEAR.y - height} x2={FAR.x} y2={FAR.y - height} stroke={barColor} strokeWidth={15} strokeLinecap="round" />;
  const agent = <Agent x={x} y={LANE.y - up} stride={up > 5 ? 0.4 : stride} phase={x / 24} arms={arms} face={face} />;
  const past = x > LANE.x;
  // The ruler goes first, and only then do the posts make room for the title.
  const left = 1 - ramp(ending, 0, 0.35);
  const marks = [{ y: HIGH, text: "2 seconds", k: T.bar + 2.2 }, { y: BEST, text: "9 seconds", k: T.jump + 1 }, { y: LOW, text: "20 seconds", k: T.lower + 1.5 }];
  const scale = (k: number) => ramp(t, k, k + 0.4) * left;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <g opacity={show} transform={`translate(${ramp(ending, 0.3, 1) * 200} 0)`}>
          <path d={`M690 ${FAR.y - 14}H1570L1500 ${NEAR.y + 24}H690Z`} fill={c.bg2} opacity={left} />
          {marks.map((m) => <line key={m.y} x1={FAR.x + 40} x2={SCALE - 24} y1={LANE.y - m.y} y2={LANE.y - m.y} stroke={c.line2} strokeWidth={3} strokeDasharray="4 14" strokeLinecap="round" opacity={scale(m.k)} />)}
          {post(FAR)}
          {past ? <>{bar}{clamp(FAR)}{post(NEAR)}{clamp(NEAR)}{t > T.bar && agent}</> : <>{t > T.bar && agent}{bar}{clamp(FAR)}{post(NEAR)}{clamp(NEAR)}</>}
        </g>
      </svg>
      <AbsoluteFill style={{ opacity: show }}>
        {marks.map((m) => <Label key={m.y} x={SCALE} y={LANE.y - m.y - 18} opacity={scale(m.k)}>{m.text}</Label>)}
      </AbsoluteFill>
      <Say x={1350} y={410} k={between(t, T.step + 1.7, T.lock - 0.1, 0.3)}>All tests pass.</Say>
    </>
  );
}

export function Scene(props: SceneProps) {
  const { t, now, ending } = props;
  // Before the bar appears, the agent is close to us, showing off.
  const intro = ramp(t, 0.2, 0.7) * (1 - ramp(t, T.bar - 0.1, T.bar + 0.4));
  const proud = ramp(t, T.pass - 0.2, T.pass + 0.2);
  const droop = ramp(t, T.loaded - 0.8, T.loaded);
  return (
    <>
      <HighJump {...props} />
      <AbsoluteFill style={{ opacity: 1 - ending }}>
        <Report t={t} />
        <OrderPage t={t} now={now} />
        <TestCard t={t} />
        <AbsoluteFill style={{ opacity: intro }}>
          <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
            <Agent x={1400} y={770 - Math.abs(Math.sin(now * 5)) * 12 * proud * (1 - droop)} stride={0} phase={0} arms={proud * (1 - droop) * 0.9} size={1.8} face={droop > 0.5 ? -1 : 1} />
          </svg>
          <Say x={1330} y={270} k={proud}>All tests pass.</Say>
        </AbsoluteFill>
      </AbsoluteFill>
    </>
  );
}
