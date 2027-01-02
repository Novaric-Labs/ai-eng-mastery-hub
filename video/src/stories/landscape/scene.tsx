import { AbsoluteFill } from "remotion";
import { between, Bubble, c, display, Label, mix, ramp, Wrong, type Point, type SceneProps } from "../kit";

// Fourteen places in the code are wired straight to one model. Moving them one
// by one leaves one behind. A switchboard gathers the wires, so that only one
// wire has to move when the model changes.

const T = { email: 2.3, sixty: 6.2, places: 8, change: 11.2, dead: 15.5, board: 17, test: 21.2, wrong: 26.1, fix: 28, move: 30.6, next: 35.4, end: 39.8 };
const PLACES = [
  "Flight search", "Hotel search", "Price quotes", "Date changes", "Cancellations", "Confirmation emails", "Refund questions",
  "Baggage questions", "Visa questions", "Seat requests", "Group trips", "Trip reminders", "Review summaries", "Invoice notes",
];
const MISSED = 9;
const rowY = (i: number) => 128 + i * 53;
const SOCKET = 452;
const MODEL = { x: 1530, w: 270, h: 160 };
const OLD = 230;
const NEW = 700;
const BOARD = { x: 1215, y: 465, w: 120, h: 250 };

const CASES = [
  { ask: "Two seats to Lisbon on Friday" },
  { ask: "Move my trip to May 3", bad: "Wrong date" },
  { ask: "Is breakfast included?" },
  { ask: "Cancel the hotel, keep the flight" },
  { ask: "What does a second bag cost?", bad: "No price" },
  { ask: "A room for five people" },
  { ask: "Send the invoice to my office" },
];

const curve = (a: Point, b: Point) => `M${a.x} ${a.y}C${mix(a.x, b.x, 0.5)} ${a.y} ${mix(a.x, b.x, 0.5)} ${b.y} ${b.x} ${b.y}`;
/** A point on that same curve. */
const along = (a: Point, b: Point, k: number): Point => {
  const m = mix(a.x, b.x, 0.5);
  const at = (p: number, q: number, r: number, s: number) => (1 - k) ** 3 * p + 3 * (1 - k) ** 2 * k * q + 3 * (1 - k) * k ** 2 * r + k ** 3 * s;
  return { x: at(a.x, m, m, b.x), y: at(a.y, a.y, b.y, b.y) };
};

/** The assistant at work, until its places in the code take over. */
function Assistant({ t }: { t: number }) {
  const o = 1 - ramp(t, T.places - 0.4, T.places);
  return o > 0 && (
    <div style={{ position: "absolute", left: 120, top: 190, width: 620, opacity: o, transformOrigin: "0 0", transform: "scale(1.25)" }}>
      <Label x={0} y={-46} opacity={ramp(t, 0, 0.4)}>Booking assistant</Label>
      <Bubble y={10} mine opacity={ramp(t, 0.2, 0.6)}>Two seats to Lisbon on Friday, please.</Bubble>
      <Bubble y={160} opacity={ramp(t, 1, 1.4)}>Done! You leave at 9:40.</Bubble>
      <Bubble y={275} mine opacity={ramp(t, 3, 3.4)}>And a hotel near the river?</Bubble>
      <Bubble y={390} opacity={ramp(t, 4.6, 5)}>I found three for you.</Bubble>
    </div>
  );
}

/** The notice. It shrinks into the model that it is about. */
function Email({ t }: { t: number }) {
  const show = ramp(t, T.email, T.email + 0.7);
  const shrink = ramp(t, T.places - 0.5, T.places + 0.3);
  const o = show * (1 - ramp(t, T.places, T.places + 0.3));
  return o > 0 && (
    <div style={{ position: "absolute", left: mix(1020, MODEL.x, shrink), top: mix(230, OLD - 80, shrink) + (1 - show) * 50, width: 780, boxSizing: "border-box", padding: "40px 48px 48px", borderRadius: 14, background: c.paper, color: c.bg, opacity: o, transformOrigin: "0 0", transform: `scale(${mix(1, 0.35, shrink)})` }}>
      <div style={{ fontSize: 30, color: c.paperDim }}>New email</div>
      <div style={{ marginTop: 10, fontSize: 46, fontWeight: 600 }}>Your model is retiring</div>
      <div style={{ marginTop: 26, fontSize: 38, lineHeight: 1.45 }}>
        The model behind your booking assistant will stop working{" "}
        <span style={{ whiteSpace: "nowrap", padding: "2px 12px", margin: "0 -12px", borderRadius: 8, fontWeight: 600, background: `rgba(255, 208, 90, ${ramp(t, T.sixty, T.sixty + 0.3)})` }}>in 60 days.</span>
      </div>
    </div>
  );
}

function Wires({ t, now, ending }: SceneProps) {
  const gather = ramp(t, T.board + 0.3, T.board + 1.7);
  const moved = ramp(t, T.move + 0.7, T.move + 1.9);
  const again = ramp(t, T.end + 3, T.end + 4.2);
  const jack = { x: BOARD.x + BOARD.w, y: BOARD.y };
  const plug = { x: MODEL.x, y: mix(mix(OLD, NEW, moved), OLD, again) };
  const out = ramp(t, T.board + 1.6, T.board + 2.2);
  const testing = between(t, T.test + 0.7, T.move, 0.4);
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      <g opacity={1 - ending} fill="none">
        {PLACES.map((_, i) => {
          const drawn = ramp(t, T.places + 0.25 + i * 0.13, T.places + 0.9 + i * 0.13);
          const order = i > MISSED ? i - 1 : i;
          const swap = i === MISSED ? 0 : ramp(t, T.change + order * 0.17, T.change + 0.6 + order * 0.17);
          const a = { x: SOCKET, y: rowY(i) };
          const spread = (i - 6.5) * 8;
          const b = { x: mix(MODEL.x, BOARD.x, gather), y: mix(mix(OLD, NEW, swap) + spread, BOARD.y + spread * 0.9, gather) };
          const dead = i === MISSED && t > T.dead && gather < 0.3;
          const dot = along(a, b, (now * 0.35 + i * 0.37) % 1);
          return drawn > 0 && (
            <g key={i}>
              <path d={curve(a, b)} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - drawn} stroke={dead ? c.red : c.line2} strokeWidth={dead ? 5 : 3} />
              {drawn === 1 && !dead && <circle cx={dot.x} cy={dot.y} r={5} fill={c.blue} />}
              <circle cx={a.x} cy={a.y} r={8} fill={c.bg} stroke={dead ? c.red : c.blue} strokeWidth={3} />
            </g>
          );
        })}
      </g>
      {/* the switchboard, and the only wire that ever has to move */}
      <g opacity={ramp(t, T.board, T.board + 0.6)}>
        <rect x={BOARD.x} y={BOARD.y - BOARD.h / 2} width={BOARD.w} height={BOARD.h} rx={16} fill={c.bg3} stroke={c.blue} strokeWidth={3} />
        {[-78, -39, 39, 78].map((y) => <circle key={y} cx={BOARD.x + BOARD.w / 2} cy={BOARD.y + y} r={9} fill={c.bg} stroke={c.line2} strokeWidth={3} />)}
        <line x1={BOARD.x + 12} x2={jack.x - 12} y1={BOARD.y} y2={BOARD.y} stroke={c.yellow} strokeWidth={6} strokeLinecap="round" />
      </g>
      {out > 0 && (
        <g fill="none">
          <path d={curve(jack, plug)} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - out} stroke={c.yellow} strokeWidth={8} />
          <circle cx={jack.x} cy={jack.y} r={12} fill={c.yellow} />
          <circle cx={plug.x} cy={plug.y} r={14} fill={c.yellow} opacity={ramp(t, T.board + 2.1, T.board + 2.3)} />
        </g>
      )}
      {/* test cases reach the new model without touching the live wire */}
      <g opacity={testing}>
        <line x1={920} x2={MODEL.x} y1={NEW} y2={NEW} stroke={c.blue} strokeWidth={4} strokeDasharray="12 12" />
        {[0, 1, 2].map((i) => <circle key={i} cx={mix(920, MODEL.x - 8, (now * 0.4 + i / 3) % 1)} cy={NEW} r={9} fill={c.blue} />)}
      </g>
    </svg>
  );
}

type Note = { from: number; to: number; text: string; color?: string };
/** A model, with a note under its name that changes over time. */
function Model({ t, y, name, notes, opacity, border = c.blue }: { t: number; y: number; name: string; notes: Note[]; opacity: number; border?: string }) {
  return (
    <div style={{ position: "absolute", left: MODEL.x, top: y - MODEL.h / 2, width: MODEL.w, height: MODEL.h, boxSizing: "border-box", borderRadius: 16, border: `3px solid ${border}`, background: c.bg2, opacity }}>
      <div style={{ position: "absolute", left: 34, top: 32, fontFamily: display, fontSize: 38, fontWeight: 600 }}>{name}</div>
      {notes.map((n) => (
        <div key={n.from} style={{ position: "absolute", left: 34, top: 92, fontSize: 25, whiteSpace: "nowrap", color: n.color ?? c.dim, opacity: between(t, n.from, n.to, 0.3) }}>{n.text}</div>
      ))}
    </div>
  );
}

function Places({ t }: { t: number }) {
  // The test sheet takes this place for a while.
  const away = ramp(t, T.test - 0.1, T.test + 0.25) * (1 - ramp(t, T.move + 0.5, T.move + 0.9));
  const dead = ramp(t, T.dead, T.dead + 0.3) * (1 - ramp(t, T.board, T.board + 0.3));
  const changed = PLACES.filter((_, i) => i !== MISSED && t > T.change + 0.5 + (i > MISSED ? i - 1 : i) * 0.17).length;
  return (
    <div style={{ opacity: 1 - away }}>
      <Label x={120} y={60} opacity={ramp(t, T.places + 0.1, T.places + 0.5)}>14 places in the code</Label>
      <Label x={860} y={60} opacity={between(t, T.change, T.board, 0.3)}>{changed} of 14 changed</Label>
      {PLACES.map((name, i) => (
        <div key={name} style={{ position: "absolute", left: 120, top: rowY(i) - 18, fontSize: 28, lineHeight: "36px", whiteSpace: "nowrap", color: i === MISSED && dead > 0.5 ? c.red : c.text, opacity: ramp(t, T.places + 0.05 + i * 0.13, T.places + 0.4 + i * 0.13) }}>
          {i === MISSED ? <Wrong k={dead}>{name}</Wrong> : name}
        </div>
      ))}
    </div>
  );
}

/** Real cases, run on the new model while the old one is still doing the work. */
function TestSheet({ t }: { t: number }) {
  const show = ramp(t, T.test + 0.3, T.test + 0.7) * (1 - ramp(t, T.move - 0.1, T.move + 0.4));
  // The words wait until the paper is solid, and leave before it does.
  const ink = between(t, T.test + 0.7, T.move - 0.1, 0.3);
  return show > 0 && (
    <div style={{ position: "absolute", left: 120, top: 60 + (1 - show) * 30, width: 800, height: 780, boxSizing: "border-box", borderRadius: 14, background: c.paper, color: c.bg, opacity: show }}>
      <div style={{ opacity: ink }}>
      <div style={{ position: "absolute", left: 48, top: 34, fontSize: 42, fontWeight: 600 }}>Real cases from your customers</div>
      {CASES.map(({ ask, bad }, i) => {
        const done = bad ? T.wrong + (i === 1 ? 0 : 0.3) : T.test + 1.5 + i * 0.4;
        const fixed = T.fix + (i === 1 ? 0 : 0.8);
        const tick = bad ? ramp(t, fixed + 0.6, fixed + 0.9) : ramp(t, done, done + 0.3);
        return (
          <div key={ask} style={{ position: "absolute", left: 48, right: 48, top: 118 + i * 90, height: 88, borderTop: "2px solid #c3cde6", fontSize: 32, lineHeight: "86px" }}>
            {ask}
            {bad && <span style={{ position: "absolute", right: 0, color: "#b3312b", fontWeight: 600, opacity: between(t, done, fixed + 0.3, 0.3) }}>{bad}</span>}
            {bad && <span style={{ position: "absolute", right: 54, fontWeight: 600, opacity: tick }}>Prompt fixed</span>}
            <svg width={36} height={30} viewBox="0 0 36 30" style={{ position: "absolute", right: 0, top: 28, opacity: tick }} fill="none" stroke={c.bg} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round"><path d="M4 16l9 10L32 4" /></svg>
          </div>
        );
      })}
      </div>
    </div>
  );
}

/** The next notice, and what is already in place for it. */
function NextEmail({ t }: { t: number }) {
  const show = ramp(t, T.next, T.next + 0.6);
  const ink = between(t, T.next + 0.5, T.end - 0.25, 0.3);
  const ready = ["Your test cases are saved", "There is one wire to move"];
  return show > 0 && (
    <div style={{ position: "absolute", left: 520, top: 210 + (1 - show) * 40, width: 610, boxSizing: "border-box", padding: "34px 42px 40px", borderRadius: 14, background: c.paper, color: c.bg, opacity: show }}>
      <div style={{ opacity: ink }}>
      <div style={{ fontSize: 28, color: c.paperDim }}>New email, a year later</div>
      <div style={{ marginTop: 8, fontSize: 40, fontWeight: 600 }}>Your model is retiring</div>
      <div style={{ marginTop: 24, borderTop: "2px solid #c3cde6", paddingTop: 12 }}>
        {ready.map((text, i) => (
          <div key={text} style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 20, fontSize: 34, opacity: ramp(t, T.next + 1.6 + i * 0.8, T.next + 2 + i * 0.8) }}>
            <svg width={36} height={30} viewBox="0 0 36 30" fill="none" stroke={c.bg} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round"><path d="M4 16l9 10L32 4" /></svg>{text}
          </div>
        ))}
      </div>
      </div>
    </div>
  );
}

export function Scene({ t, now, ending }: SceneProps) {
  const old = ramp(t, T.places + 0.3, T.places + 0.6);
  const stopped = between(t, T.dead, T.board + 0.4, 0.3) + ramp(t, T.move + 2, T.move + 2.4);
  const gone = 1 - ramp(t, T.next + 0.6, T.next + 1);
  const label = 1 - ending;
  return (
    <>
      <Wires t={t} now={now} ending={ending} />
      <Model t={t} y={OLD} name="Old model" opacity={old * gone * (1 - stopped * 0.45)} border={stopped > 0.5 ? c.line2 : c.blue} notes={[
        { from: T.places + 0.6, to: T.dead - 0.1, text: "Stops in 60 days", color: c.red },
        { from: T.dead + 0.1, to: T.board + 0.3, text: "Stopped", color: c.red },
        { from: T.board + 0.6, to: T.move + 2, text: "Stops in 60 days", color: c.red },
        { from: T.move + 2.3, to: 99, text: "No longer used" },
      ]} />
      <Model t={t} y={OLD} name="Next model" opacity={ramp(t, T.next + 1.3, T.next + 1.8)} notes={[
        { from: T.next + 1.5, to: T.end + 1.2, text: "Ready to test" },
        { from: T.end + 1.5, to: 99, text: "Passed your tests" },
      ]} />
      <Model t={t} y={NEW} name="New model" opacity={ramp(t, T.change - 0.5, T.change)} notes={[
        { from: T.test + 0.6, to: T.move, text: "Being tested" },
        { from: T.move + 1.9, to: T.next + 0.6, text: "In use" },
        { from: T.next + 0.9, to: 99, text: "Stops in 60 days", color: c.red },
      ]} />
      <div style={{ position: "absolute", left: BOARD.x - 90, width: BOARD.w + 180, top: BOARD.y + BOARD.h / 2 + 12, textAlign: "center", fontSize: 27, color: c.dim, opacity: ramp(t, T.board + 1.7, T.board + 2.1) * label }}>Switchboard</div>
      <AbsoluteFill style={{ opacity: label }}>
        <Places t={t} />
        <TestSheet t={t} />
        <NextEmail t={t} />
        <Assistant t={t} />
        <Email t={t} />
      </AbsoluteFill>
    </>
  );
}
