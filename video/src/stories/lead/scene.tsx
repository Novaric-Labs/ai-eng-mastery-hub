import { AbsoluteFill } from "remotion";
import { between, Bubble, c, display, mix, Page, ramp, type SceneProps } from "../kit";

// A long argument on the left and a quick signature on the right. Each turns out
// to stand in front of a door: one swings both ways, and the other has no handle
// on the inside.

const T = { sign: 4.8, clause: 8.5, doors: 12.2, swing: 16.2, second: 22, inside: 24, today: 29.8, stop: 32.8 };
const FLOOR = 780;
const DOOR = { w: 250, h: 460 };
const LEFT = 520;
const RIGHT = 1400;

/** A simple person standing on (x, y). */
function Person({ x, y = FLOOR, scale = 1, opacity = 1, color = c.blue, lean = 0 }: { x: number; y?: number; scale?: number; opacity?: number; color?: string; lean?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale}) rotate(${lean})`} opacity={opacity} fill={color}>
      <circle cx={0} cy={-172} r={31} />
      <path d="M-50 0V-80A50 50 0 0 1 50 -80V0Z" />
    </g>
  );
}

/**
 * A door standing on (x, y). `open` is an angle in degrees: above 0 it swings away
 * from us, and below 0 toward us. `children` stand in the doorway, behind the door.
 */
function Door({ x, y = FLOOR, scale = 1, open = 0, handle, missing = 0, flip = 1, grow = 1, children }: {
  x: number; y?: number; scale?: number; open?: number; handle?: string; missing?: number; flip?: number; grow?: number; children?: React.ReactNode;
}) {
  const { w, h } = DOOR;
  const a = (open * Math.PI) / 180;
  const edge = w * Math.cos(a) - w / 2;
  const d = Math.sin(a) * 30; // the far edge looks shorter when it swings away
  const hx = mix(-w / 2, edge, 0.86);
  return (
    <g transform={`translate(${x} ${y}) scale(${scale * flip} ${scale * grow})`}>
      <rect x={-w / 2 - 16} y={-h - 16} width={w + 32} height={h + 16} rx={6} fill={c.line2} />
      <rect x={-w / 2} y={-h} width={w} height={h} fill={c.bg} />
      {children}
      <path d={`M${-w / 2} ${-h}L${edge} ${-h + d}V${-d * 0.4}L${-w / 2} 0Z`} fill={c.line} stroke={c.blue} strokeWidth={3} strokeLinejoin="round" />
      {handle && <rect x={hx - 7} y={-h / 2 - 32} width={14} height={64} rx={7} fill={handle} />}
      <circle cx={hx} cy={-h / 2} r={30} fill="none" stroke={c.red} strokeWidth={4} strokeDasharray="9 7" opacity={missing} />
    </g>
  );
}

/** Three weeks of meetings about something that is easy to change. */
function Argument({ t, now }: { t: number; now: number }) {
  const moved = ramp(t, T.sign - 0.5, T.sign + 0.5);
  const show = ramp(t, 0.1, 0.6) * (1 - ramp(t, T.doors, T.doors + 0.5));
  const day = Math.round(mix(1, 21, Math.min(1, Math.max(0, (t - 0.6) / 10.5))));
  const says = ["“Model A is faster!”", "“Model B is cheaper!”", "“Let's meet again.”"];
  const turn = Math.floor(t / 1.3) % 3;
  const spoken = between(t % 1.3, 0, 1.3, 0.2);
  return show > 0 && (
    <div style={{ position: "absolute", left: mix(960, LEFT, moved) - 400, top: 0, width: 800, height: 850, opacity: show, transformOrigin: "50% 780px", transform: `scale(${mix(1.15, 1, moved)})` }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 200, textAlign: "center", fontSize: 30, color: c.dim }}>Choosing an AI model</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 240, textAlign: "center", fontFamily: display, fontSize: 84, fontWeight: 600 }}>Day {day}</div>
      <div style={{ position: "absolute", left: 200 + turn * 200 - 190, width: 380, top: 466, textAlign: "center", fontSize: 34, opacity: spoken }}>{says[turn]}</div>
      <svg width={800} height={850} style={{ position: "absolute", inset: 0 }}>
        {[200, 400, 600].map((x, i) => <Person key={x} x={x} y={FLOOR - (turn === i ? Math.abs(Math.sin(now * 9)) * 10 : 0)} color={turn === i ? c.blue : c.line2} />)}
      </svg>
    </div>
  );
}

/** The contract, signed while nobody is looking. */
function Contract({ t }: { t: number }) {
  const show = ramp(t, T.sign, T.sign + 0.6) * (1 - ramp(t, T.doors, T.doors + 0.5));
  const bad = ramp(t, T.clause + 0.4, T.clause + 1);
  const signed = ramp(t, T.sign + 1.5, T.sign + 2.7);
  return show > 0 && (
    <div style={{ position: "absolute", inset: 0, opacity: show }}>
      <div style={{ position: "absolute", left: 1290, top: 200, width: 510, textAlign: "center", fontSize: 30, color: c.dim }}>Signing with a supplier</div>
      <div style={{ position: "absolute", left: 1290, top: 240, width: 510, textAlign: "center", fontFamily: display, fontSize: 84, fontWeight: 600 }}>5 minutes</div>
      <div style={{ position: "absolute", left: 1290, top: 380, width: 510, height: 400, boxSizing: "border-box", borderRadius: 12, background: c.paper, color: c.bg, padding: "28px 34px", fontSize: 32, lineHeight: 1.3 }}>
        <div style={{ fontFamily: display, fontSize: 38, fontWeight: 600 }}>Supplier contract</div>
        <div style={{ marginTop: 12 }}>You get a 20% discount.</div>
        <div style={{ margin: "10px -14px 0", padding: "6px 14px", borderRadius: 8, background: `rgba(255, 133, 128, ${bad * 0.75})`, fontWeight: bad > 0.5 ? 600 : 400 }}>The supplier may train its AI on patients' messages.</div>
        <svg width={440} height={80} style={{ position: "absolute", left: 34, bottom: 20 }} fill="none" strokeLinecap="round">
          <line x1={0} x2={440} y1={66} y2={66} stroke={c.paperDim} strokeWidth={2} />
          <path d="M20 52C50 -10 62 20 52 54C80 20 92 26 96 48C112 22 128 30 132 50C170 12 180 24 176 50C210 34 240 30 290 44" stroke={c.bg} strokeWidth={5} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - signed} opacity={signed > 0 ? 1 : 0} />
        </svg>
      </div>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}><Person x={1190} /></svg>
    </div>
  );
}

function Doors({ t }: { t: number }) {
  const grow = ramp(t, T.doors + 0.5, T.doors + 1.5);
  if (!grow) return null;
  const people = ramp(t, T.doors + 1.4, T.doors + 1.9);

  // The first door: in, back out again, and later in for good.
  const inFirst = ramp(t, T.swing + 0.5, T.swing + 1.7) - ramp(t, T.swing + 3.5, T.swing + 4.7) + ramp(t, T.today + 0.3, T.today + 1.5);
  const openFirst = 74 * between(t, T.swing + 0.1, T.swing + 2.2, 0.6) - 74 * between(t, T.swing + 3, T.swing + 5.2, 0.6) + 74 * between(t, T.today, T.today + 2, 0.6);

  // The second door: in, and then we see it from the other side.
  const inSecond = ramp(t, T.second - 0.6, T.second + 0.5) * (1 - ramp(t, T.today - 0.1, T.today));
  const openSecond = 74 * between(t, T.second - 0.9, T.second + 1, 0.5);
  const turned = ramp(t, T.second + 1.1, T.second + 1.8) - ramp(t, T.today - 0.5, T.today + 0.2);
  const inside = turned > 0.5;
  const flip = Math.max(0.02, Math.abs(Math.cos(turned * Math.PI)));
  const push = Math.max(0, Math.sin((t - T.inside - 1) * 3.2)) * between(t, T.inside + 1, T.today - 0.6, 0.3);

  const walker = (x: number, k: number) => <Person x={x + mix(0, 40, k)} y={mix(FLOOR, FLOOR - 14, k)} scale={mix(1, 0.84, k)} opacity={people} />;
  const inDoor = (k: number) => k > 0.5 && <g transform={`translate(0 ${-FLOOR})`}><Person x={mix(0, 40, k)} y={mix(FLOOR, FLOOR - 14, k)} scale={mix(1, 0.84, k)} opacity={people} /></g>;
  const contract = (x: number, k: number) => <Page x={x + mix(62, 92, k)} y={FLOOR - mix(70, 73, k)} scale={mix(1.5, 1.26, k)} color={c.bg} fill={c.paper} opacity={people} />;
  const label = (x: number, top: number, opacity: number, text: string, color: string = c.dim) => (
    <div style={{ position: "absolute", left: x - 300, width: 600, top, textAlign: "center", fontSize: 30, color, opacity }}>{text}</div>
  );
  const named = ramp(t, T.doors + 1.5, T.doors + 2);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Door x={LEFT} grow={grow} open={openFirst} handle={(t > T.swing && t < T.second - 0.8) || (t > T.today && t < T.stop) ? c.yellow : c.blue}>
          {inDoor(inFirst)}
        </Door>
        {inFirst <= 0.5 && walker(LEFT, inFirst)}
        <Door x={RIGHT} grow={grow} flip={flip} open={openSecond} handle={inside ? undefined : c.blue} missing={inside ? ramp(t, T.inside - 0.1, T.inside + 0.3) : 0}>
          {!inside && inDoor(inSecond)}
          {!inside && inSecond > 0.5 && <g transform={`translate(0 ${-FLOOR})`}>{contract(0, inSecond)}</g>}
        </Door>
        {/* outside, holding the contract */}
        {!inside && inSecond <= 0.5 && <>{walker(RIGHT, inSecond)}{contract(RIGHT, inSecond)}</>}
        {/* inside, with the messages that can't get out again */}
        {inside && (
          <g opacity={flip}>
            <Person x={RIGHT - 200 + push * 30} lean={push * 6} />
            {[0, 1, 2].map((i) => <Page key={i} x={RIGHT + 214 + i * 62 - push * 48} y={FLOOR - 36} rot={-push * 8} scale={1.5} color={c.bg} fill={c.paper} />)}
          </g>
        )}
        <line x1={120} x2={1800} y1={FLOOR} y2={FLOOR} stroke={c.line2} strokeWidth={5} opacity={grow} />
      </svg>
      {label(LEFT, 236, named, "Which model to use")}
      {label(RIGHT, 236, named, "The supplier's contract")}
      {label(LEFT, 800, between(t, T.swing + 0.4, T.today - 0.1), "Opens from both sides")}
      {label(LEFT, 800, ramp(t, T.today + 1.3, T.today + 1.7), "Decided today", c.text)}
      {label(RIGHT, 800, between(t, T.inside - 0.1, T.today - 0.4, 0.3), "From the inside: no handle", c.red)}
      {label(RIGHT + 271, 660, between(t, T.inside + 0.5, T.today - 0.4, 0.3), "Patients' messages")}
    </>
  );
}

/** The slow, written review in front of the second door. */
function Memo({ t }: { t: number }) {
  const show = ramp(t, T.stop + 0.3, T.stop + 0.9);
  const row = (at: number, name: string, text: string, strong = false) => (
    <div style={{ marginTop: 16, opacity: ramp(t, at, at + 0.4) }}>
      <div style={{ fontSize: 25, color: c.paperDim }}>{name}</div>
      <div style={{ margin: "2px -10px 0", padding: "2px 10px", borderRadius: 8, fontSize: 31, lineHeight: 1.25, fontWeight: 600, background: strong ? c.yellow : "none" }}>{text}</div>
    </div>
  );
  return show > 0 && (
    <>
      <div style={{ position: "absolute", left: 770, top: 270 + (1 - show) * 30, width: 440, height: 490, boxSizing: "border-box", padding: "24px 32px", borderRadius: 12, background: c.paper, color: c.bg, opacity: show }}>
        <div style={{ fontFamily: display, fontSize: 38, fontWeight: 600 }}>Decision memo</div>
        {row(T.stop + 1.1, "Can we undo it?", "No")}
        {row(T.stop + 2.6, "The best argument against it", "We lose control of patients' data.")}
        {row(T.stop + 3.9, "So we will", "Remove the training clause", true)}
      </div>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}><Person x={1680} opacity={ramp(t, T.stop + 1.3, T.stop + 1.8)} color={c.dim} /></svg>
      <div style={{ position: "absolute", left: 1555, top: 375, width: 245 }}>
        <Bubble y={0} mine opacity={ramp(t, T.stop + 1.8, T.stop + 2.2)}>Can we take the data back?</Bubble>
      </div>
    </>
  );
}

/** Both doors, quietly: one still swings, and the other has nothing to hold. */
const LastDoors = ({ now, ending }: { now: number; ending: number }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }} opacity={ramp(ending, 0.5, 1)}>
    <Door x={1335} y={660} scale={0.72} open={38 * Math.sin(now * 1.3)} handle={c.yellow} />
    <Door x={1670} y={660} scale={0.72} missing={1} />
    <line x1={1200} x2={1800} y1={660} y2={660} stroke={c.line2} strokeWidth={5} />
  </svg>
);

export function Scene({ t, now, ending }: SceneProps) {
  return (
    <>
      <AbsoluteFill style={{ opacity: 1 - ramp(ending, 0, 0.5) }}>
        <Argument t={t} now={now} />
        <Contract t={t} />
        <Doors t={t} />
        <Memo t={t} />
      </AbsoluteFill>
      <LastDoors now={now} ending={ending} />
    </>
  );
}
