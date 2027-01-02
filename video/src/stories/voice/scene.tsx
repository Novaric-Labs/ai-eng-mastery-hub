import { AbsoluteFill } from "remotion";
import { between, c, fly, mix, ramp, Star, type SceneProps } from "../kit";

// A phone call goes quiet while a stopwatch runs. The wait is then drawn as a
// relay race: distance is time, and each runner is one part of the agent. First
// they wait for each other, and then they overlap.

const T = { silent: 5.8, hello: 9.5, hang: 12, race: 13.5, run: 17, still: 23, overlap: 27.5, early: 34.5, again: 37, end: 40 };

/* ---- the phone call ---- */
const WIRE = 690;

/** Someone's voice on the line: a wave that travels along the wire. */
function Wire({ now, talk, from, broken }: { now: number; talk: number; from: "caller" | "agent"; broken: number }) {
  const dir = from === "caller" ? -1 : 1;
  const points = Array.from({ length: 146 }, (_, i) => {
    const x = 375 + i * 8;
    const edge = Math.min(1, (x - 375) / 120, (1535 - x) / 120);
    const y = WIRE + Math.sin(x / 19 + dir * now * 11) * (0.5 + 0.5 * Math.sin(x / 83 + dir * now * 5)) * 42 * talk * edge;
    return `${x} ${y.toFixed(1)}`;
  });
  const gap = broken * 130;
  return (
    <g fill="none" strokeWidth={6} strokeLinecap="round" stroke={broken > 0.5 ? c.red : c.line2}>
      {broken === 0
        ? <path d={`M${points.join("L")}`} stroke={talk > 0.05 ? c.blue : c.line2} />
        : <><line x1={375} x2={955 - gap} y1={WIRE} y2={WIRE} /><line x1={955 + gap} x2={1535} y1={WIRE} y2={WIRE} /></>}
    </g>
  );
}

/** A stopwatch whose hand goes round once in four seconds. */
function Watch({ seconds, color, opacity }: { seconds: number; color: string; opacity: number }) {
  const r = 170, a = (seconds / 4) * Math.PI * 2;
  const tip = { x: Math.sin(a) * r, y: -Math.cos(a) * r };
  return (
    <g transform="translate(960 350)" opacity={opacity}>
      <rect x={-20} y={-r - 52} width={40} height={34} rx={8} fill={c.line2} />
      <circle r={r + 16} fill={c.bg2} stroke={c.line2} strokeWidth={8} />
      {seconds > 0.01 && <path d={`M0 0 L0 ${-r} A${r} ${r} 0 ${seconds > 2 ? 1 : 0} 1 ${tip.x} ${tip.y}Z`} fill={color} opacity={0.35} />}
      {Array.from({ length: 16 }, (_, i) => <line key={i} y1={-r} y2={-r + (i % 4 ? 12 : 26)} stroke={c.dim} strokeWidth={i % 4 ? 3 : 6} transform={`rotate(${i * 22.5})`} />)}
      <line x2={tip.x * 0.9} y2={tip.y * 0.9} stroke={color} strokeWidth={10} strokeLinecap="round" />
      <circle r={13} fill={color} />
    </g>
  );
}

const Speech = ({ right, opacity, dashed, children }: { right?: boolean; opacity: number; dashed?: boolean; children: React.ReactNode }) => (
  <div style={{ position: "absolute", [right ? "right" : "left"]: 120, bottom: 510, width: "max-content", maxWidth: 480, boxSizing: "border-box", padding: "24px 30px", borderRadius: 26, [right ? "borderBottomRightRadius" : "borderBottomLeftRadius"]: 6, fontSize: 40, lineHeight: 1.3, background: dashed ? "none" : c.line, border: `3px ${dashed ? "dashed" : "solid"} ${dashed ? c.line2 : c.line}`, textWrap: "balance", opacity } as React.CSSProperties}>{children}</div>
);

function Call({ t, now }: { t: number; now: number }) {
  const second = t >= T.again;
  const show = second ? ramp(t, T.again + 0.1, T.again + 0.5) : ramp(t, 0.1, 0.6) * (1 - ramp(t, T.race - 0.1, T.race + 0.2));
  if (!show) return null;
  const broken = second ? 0 : ramp(t, T.hang, T.hang + 0.4);
  const seconds = second ? ramp(t, T.again - 0.6, T.again + 0.8) : 3 * Math.min(1, Math.max(0, (t - T.silent) / 3));
  const reply = ramp(t, T.again + 0.8, T.again + 1.1);
  const talk = second ? reply : between(t, 0.6, 3.9, 0.4) + between(t, T.hello + 0.1, T.hang - 0.3, 0.3);
  const color = second ? c.yellow : c.red;
  const counted = second ? (seconds > 0.97 ? "About 1 second" : "") : seconds >= 1 ? `${Math.floor(seconds + 0.001)} ${seconds < 2 ? "second" : "seconds"} of silence` : "";
  return (
    <AbsoluteFill style={{ opacity: show }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Wire now={now} talk={talk} from={second ? "agent" : "caller"} broken={broken} />
        <Watch seconds={seconds} color={color} opacity={1} />
        {/* the caller */}
        <g transform={`translate(265 ${WIRE})`} stroke={c.blue} strokeWidth={6} fill={c.bg3} opacity={1 - broken * 0.5}>
          <circle r={92} fill={c.bg2} />
          <path d="M-52 62 q4 -56 52 -56 q48 0 52 56" />
          <circle cy={-28} r={32} />
        </g>
        {/* the agent */}
        <g transform={`translate(1645 ${WIRE})`} stroke={c.blue} strokeWidth={6}>
          <rect x={-92} y={-92} width={184} height={184} rx={40} fill={c.bg2} />
          {[-48, -24, 0, 24, 48].map((x, i) => {
            const h = second ? 12 + reply * (18 + 26 * Math.abs(Math.sin(now * 7 + i * 1.3))) : 8;
            return <line key={x} x1={x} x2={x} y1={-h} y2={h} strokeWidth={10} strokeLinecap="round" />;
          })}
        </g>
      </svg>
      <div style={{ position: "absolute", left: 165, width: 200, top: 796, textAlign: "center", fontSize: 30, color: c.dim }}>Caller</div>
      <div style={{ position: "absolute", left: 1545, width: 200, top: 796, textAlign: "center", fontSize: 30, color: c.dim }}>Voice agent</div>
      <div style={{ position: "absolute", left: 660, width: 600, top: 560, textAlign: "center", fontSize: 38, fontWeight: 600, color }}>{counted}</div>
      <div style={{ position: "absolute", left: 855, width: 200, top: WIRE - 24, textAlign: "center", fontSize: 36, color: c.red, opacity: ramp(t, T.hang + 0.3, T.hang + 0.6) * (second ? 0 : 1) }}>Call ended</div>
      <Speech opacity={second ? 1 : ramp(t, 0.5, 1) * (1 - ramp(t, T.hello - 0.5, T.hello - 0.2))}>When will my taxi get here?</Speech>
      {!second && <Speech opacity={ramp(t, T.hello + 0.1, T.hello + 0.4)}>Hello? Are you there?</Speech>}
      {!second && <Speech right dashed opacity={ramp(t, 4.3, 4.8)}><span style={{ color: c.dim, fontSize: 30 }}>Ready, but not spoken</span><br />In four minutes.</Speech>}
      {second && <Speech right opacity={reply}><b style={{ color: c.yellow }}>In four minutes.</b></Speech>}
    </AbsoluteFill>
  );
}

/* ---- the relay ---- */
const ZERO = 700;
const at = (seconds: number) => ZERO + seconds * 330;
const LANES = [300, 480, 660]; // the ground that each runner runs on
const NAMES = ["Speech to text", "Write the answer", "Say it aloud"];
// When each runner starts and stops, in seconds after the caller stops speaking.
const APART = [[0, 0.8], [0.8, 2.2], [2.2, 3]];
const TOGETHER = [[-0.7, 0.2], [0.2, 1.6], [0.7, 2.4]];
const FIRST = 0.65; // the first sentence is written

/** A runner by the feet. `step` moves the legs, and `go` is 0 while standing. */
function Runner({ x, y, step, go, color = c.blue, opacity = 1 }: { x: number; y: number; step: number; go: number; color?: string; opacity?: number }) {
  const swing = Math.sin(step) * go, lift = Math.cos(step) * go;
  const leg = (s: number, l: number) => {
    const knee = { x: s * 24 + go * 7, y: -25 - Math.max(0, l) * 8 };
    return `M0 -50 L${knee.x} ${knee.y} L${s * 34 - go * (7 + Math.max(0, l) * 16)} ${-Math.max(0, l) * 20}`;
  };
  const arm = (s: number) => `M${go * 9} -84 L${go * 4 - s * 20} ${-64} L${go * 18 - s * 30 + 4} ${-64 - go * 12 + (1 - go) * 14}`;
  return (
    <g transform={`translate(${x} ${y - 4})`} stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={opacity}>
      <path d={leg(swing + (1 - go) * 0.25, lift)} />
      <path d={leg(-swing - (1 - go) * 0.25, -lift)} />
      <path d={`M0 -50 L${go * 10} -88`} strokeWidth={12} />
      <path d={arm(swing + (1 - go) * 0.3)} /><path d={arm(-swing - (1 - go) * 0.3)} />
      <circle cx={go * 15} cy={-108} r={12} fill={color} strokeWidth={4} />
    </g>
  );
}

function Race({ t, now }: { t: number; now: number }) {
  const show = ramp(t, T.race + 0.2, T.race + 0.6) * (1 - ramp(t, T.again - 0.3, T.again + 0.1));
  if (!show) return null;
  // The first race stops at each handover. The second runs without a break.
  const linear = (a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
  const clock1 = 0.8 * linear(T.run + 0.2, T.run + 2.1) + 1.4 * linear(T.run + 2.2, T.run + 3.9) + 0.8 * linear(T.run + 4, T.run + 5.7);
  const clock2 = -0.7 + 1.7 * linear(T.overlap + 2.7, T.early + 0.4) + 0.6 * linear(T.early + 0.4, T.again);
  const change = ramp(t, T.overlap + 0.4, T.overlap + 1.8); // the legs slide over each other
  const second = t > T.overlap + 0.4;
  const clock = second ? clock2 : clock1;
  const waiting = ramp(t, T.still + 0.2, T.still + 1.6);
  const waitOut = 1 - ramp(t, T.overlap, T.overlap + 0.4);
  const heard1 = ramp(t, T.run + 5.6, T.run + 5.9) * waitOut;
  const heard2 = ramp(t, T.early + 0.3, T.early + 0.6);
  const baton = ramp(clock2, FIRST, FIRST + 0.1);
  const first = ramp(t, T.overlap + 1.9, T.overlap + 2.3);
  const finish = (x: number, k: number, color: string, text: string) => k > 0 && (
    <div style={{ opacity: k }}>
      <div style={{ position: "absolute", left: x - 3, top: 176, width: 6, height: 592, borderRadius: 3, background: color }} />
      <div style={{ position: "absolute", left: Math.min(x - 150, 1500), width: 300, top: 126, textAlign: "center", fontSize: 30, fontWeight: 600, color }}>{text}</div>
    </div>
  );
  return (
    <AbsoluteFill style={{ opacity: show }}>
      {NAMES.map((n, i) => (
        <div key={n} style={{ position: "absolute", left: 120, top: LANES[i] - 64, fontSize: 36, fontWeight: 600, opacity: ramp(t, T.race + 0.3 + i * 0.6, T.race + 0.7 + i * 0.6) }}>{n}</div>
      ))}
      <div style={{ position: "absolute", left: ZERO - 2, top: 176, width: 4, height: 592, background: c.line2 }} />
      <div style={{ position: "absolute", left: ZERO - 200, width: 400, top: 128, textAlign: "center", fontSize: 28, color: c.dim }}>The caller stops speaking</div>
      {[1, 2, 3].map((s) => <div key={s} style={{ position: "absolute", left: at(s) - 100, width: 200, top: 786, textAlign: "center", fontSize: 28, color: c.dim }}>{s} {s === 1 ? "second" : "seconds"}</div>)}
      {finish(at(3), heard1, c.red, "The caller hears it")}
      {finish(at(1), heard2, c.yellow, "The caller hears it")}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <line x1={460} x2={1800} y1={770} y2={770} stroke={c.line} strokeWidth={4} />
        {[1, 2, 3].map((s) => <line key={s} x1={at(s)} x2={at(s)} y1={760} y2={780} stroke={c.line2} strokeWidth={4} />)}
        {LANES.map((y, i) => {
          const from = mix(APART[i][0], TOGETHER[i][0], change), to = mix(APART[i][1], TOGETHER[i][1], change);
          const here = second ? Math.min(to, Math.max(from, change < 1 ? from : clock)) : Math.min(to, Math.max(from, clock));
          const going = (!second || change === 1) && here > from && here < to && (second ? clock2 < 1.6 : true);
          const voice = second && i === 2;
          const k = ramp(t, T.race + 0.3 + i * 0.6, T.race + 0.7 + i * 0.6);
          return (
            <g key={y} opacity={k}>
              {/* the time spent standing still */}
              {i > 0 && <line x1={at(0) + 8} x2={mix(at(0) + 8, at(APART[i][0]) - 8, waiting)} y1={y + 13} y2={y + 13} stroke={c.red} strokeWidth={6} strokeDasharray="16 14" opacity={waiting > 0 ? waitOut : 0} />}
              <rect x={at(from)} y={y} width={at(to) - at(from)} height={26} rx={6} fill={c.bg3} stroke={c.line2} strokeWidth={3} />
              {here > from && <rect x={at(from)} y={y} width={at(here) - at(from)} height={26} rx={6} fill={c.line2} />}
              {voice && clock2 > 1 && <rect x={at(1)} y={y} width={at(here) - at(1)} height={26} rx={6} fill={c.yellow} />}
              <Runner x={at(here)} y={y} step={at(here) / 17} go={going ? 1 : 0} />
            </g>
          );
        })}
        {/* the first sentence, which is passed on early */}
        <rect x={at(0.2)} y={LANES[1]} width={at(FIRST) - at(0.2)} height={26} rx={6} fill={c.yellow} opacity={first * (1 - heard2)} />
        {baton > 0 && baton < 1 && <Star {...fly({ x: at(FIRST) + 20, y: LANES[1] + 20 }, { x: at(0.72), y: LANES[2] - 50 }, baton, 0)} scale={2.4} />}
      </svg>
      {[1, 2].map((i) => <div key={i} style={{ position: "absolute", left: at(0) + 20, top: LANES[i] - 44, fontSize: 30, color: c.red, opacity: ramp(t, T.still + 0.8 + i * 0.3, T.still + 1.2 + i * 0.3) * waitOut }}>Waiting</div>)}
      <div style={{ position: "absolute", left: at(0.2) - 24, top: LANES[1] + 32, fontSize: 26, color: c.yellow, whiteSpace: "nowrap", opacity: first * (1 - ramp(t, T.early, T.early + 0.3)) }}>First sentence</div>
      <div style={{ position: "absolute", left: at(0.95), top: LANES[1] + 32, fontSize: 26, color: c.dim, whiteSpace: "nowrap", opacity: first * (1 - ramp(t, T.early, T.early + 0.3)) }}>The rest</div>
    </AbsoluteFill>
  );
}

/** What stays beside the title: three runners who overlap. */
function Last({ now, ending }: { now: number; ending: number }) {
  return ending > 0 && (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: ending }}>
      {[[1210, 1430], [1340, 1610], [1470, 1790]].map(([a, b], i) => (
        <g key={a}>
          <rect x={a} y={LANES[i]} width={b - a} height={26} rx={6} fill={i === 2 ? c.yellow : c.line2} />
          <Runner x={b - 50} y={LANES[i]} step={now * 7 + i * 1.4} go={1} opacity={i === 2 ? 1 : 0.6} />
        </g>
      ))}
    </svg>
  );
}

export function Scene({ t, now, ending }: SceneProps) {
  return (
    <>
      <AbsoluteFill style={{ opacity: 1 - ramp(ending, 0, 0.5) }}>
        <Call t={t} now={now} />
        <Race t={t} now={now} />
      </AbsoluteFill>
      <Last now={now} ending={ramp(ending, 0.5, 1)} />
    </>
  );
}
