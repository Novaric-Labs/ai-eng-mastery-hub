import { AbsoluteFill } from "remotion";
import { between, Bubble, c, Dots, Label, mix, ramp, Star, Wrong, type Point, type SceneProps } from "../kit";

// One loop: a question leaves the phone along the top, and the answer comes back
// along the bottom. At first only the model sits on it. Each bad day adds a box.

const T = { clap: 2.2, launch: 4.2, same: 7.4, cache: 12.4, leak: 15.6, phone: 17.6, check: 19.6, friday: 22.8, down: 24.4, plan: 26, form: 28, one: 33.4 };
const TOP = 230;
const MIDDLE = 435;
const BOTTOM = 640;
const COLS = { left: 500, one: 780, two: 1130, model: 1630 };
/** In the demo the model stands right beside the phone. */
const DEMO_MODEL = 1130;
/** At the end the phone is gone, so the columns move closer together. */
const END = { left: 565, one: 730, two: 1060, model: 1420 };
type Cols = typeof COLS;
/** At the end the words in the boxes go first, and then the icons grow. */
const wordsLeft = (ending: number) => Math.max(0, 1 - ending * 4);
const iconsGrow = (ending: number) => Math.max(0, (ending - 0.3) / 0.7);
const columns = (k: number): Cols => ({ left: mix(COLS.left, END.left, k), one: mix(COLS.one, END.one, k), two: mix(COLS.two, END.two, k), model: mix(COLS.model, END.model, k) });

/** The way round the loop, going down at column `x`. */
const loop = (x: number, left = COLS.left): Point[] => [{ x: left, y: TOP }, { x, y: TOP }, { x, y: BOTTOM }, { x: left, y: BOTTOM }];
/** A point on a path of straight lines, from 0 at the start to 1 at the end. */
function along(path: Point[], k: number): Point {
  const lengths = path.slice(1).map((p, i) => Math.hypot(p.x - path[i].x, p.y - path[i].y));
  let left = k * lengths.reduce((a, b) => a + b, 0);
  for (let i = 0; i < lengths.length; i++) {
    if (left <= lengths[i]) return { x: mix(path[i].x, path[i + 1].x, left / lengths[i]), y: mix(path[i].y, path[i + 1].y, left / lengths[i]) };
    left -= lengths[i];
  }
  return path[path.length - 1];
}

/* ---- the boxes ---- */
const ICONS = {
  cache: "M4 7c0-4 16-4 16 0v10c0 4-16 4-16 0zM4 7c0 4 16 4 16 0M4 12c0 4 16 4 16 0",
  gateway: "M2 12h7M9 12l9-7M9 12l9 7M13 4h6v6M13 20h6v-6",
  check: "M12 2l8 3v6c0 5-3 9-8 11c-5-2-8-6-8-11V5zM8 12l3 3l5-6",
  form: "M5 2h14v20H5zM9 7h6M9 12h6M9 17h3",
};
function Box({ x, y, show, hot, icon, name, job, ending }: Point & {
  show: number; hot: number; icon: keyof typeof ICONS; name: string; job: string; ending: number;
}) {
  const color = hot > 0.5 ? c.yellow : c.blue;
  return show > 0 && (
    <div style={{ position: "absolute", left: x - 140, top: y - 78, width: 280, height: 156, boxSizing: "border-box", borderRadius: 16, background: hot > 0.5 ? c.yellowFill : c.bg3, border: `3px solid ${color}`, textAlign: "center", opacity: Math.min(1, show * 6), transform: `scale(${mix(0.6, 1, show)})` }}>
      <svg width={40} height={40} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
        style={{ position: "absolute", left: 117, top: 14, transform: `translateY(${iconsGrow(ending) * 41}px) scale(${mix(1, 2.1, iconsGrow(ending))})` }}><path d={ICONS[icon]} /></svg>
      <div style={{ marginTop: 56, fontSize: 32, lineHeight: 1.2, fontWeight: 600, opacity: wordsLeft(ending) }}>{name}</div>
      <div style={{ marginTop: 4, fontSize: 25, color: c.text, opacity: wordsLeft(ending) }}>{job}</div>
    </div>
  );
}

function Model({ t, x, ending }: { t: number; x: number; ending: number }) {
  const down = between(t, T.down, T.one + 0.4, 0.3);
  const star = ramp(t, T.launch, T.launch + 0.6);
  const hot = star < 0.5;
  return (
    <div style={{ position: "absolute", left: x - 165, top: MIDDLE - 145, width: 330, height: 290, boxSizing: "border-box", borderRadius: 22, textAlign: "center", background: down > 0.5 ? c.bg : hot ? c.yellow : c.bg3, color: hot ? c.onYellow : c.text, border: `3px ${down > 0.5 ? "dashed" : "solid"} ${down > 0.5 ? c.red : hot ? c.yellow : c.blue}` }}>
      <div style={{ marginTop: 84, fontSize: 52, fontWeight: 600, opacity: (1 - down * 0.5) * wordsLeft(ending) }}>Model</div>
      <div style={{ position: "relative", fontSize: 29, height: 40, opacity: wordsLeft(ending) }}>
        <span style={{ position: "absolute", left: 0, right: 0, opacity: 1 - ramp(t, T.down - 0.3, T.down) + ramp(t, T.one + 0.5, T.one + 0.8) }}>writes the answer</span>
        <span style={{ position: "absolute", left: 0, right: 0, color: c.red, opacity: between(t, T.down + 0.2, T.one + 0.4, 0.3) }}>not responding</span>
      </div>
      <svg width={330} height={290} style={{ position: "absolute", left: -3, top: -3, opacity: iconsGrow(ending) }}><Star x={165} y={145} scale={4.4} /></svg>
    </div>
  );
}

/* ---- what moves along the loop ---- */
function Traffic({ t, model }: { t: number; model: number }) {
  const dots: { at: Point; color: string; r?: number }[] = [];
  const run = (path: Point[], from: number, to: number, color: string = c.blue, r?: number) => {
    const k = (t - from) / (to - from);
    if (k > 0 && k < 1) dots.push({ at: along(path, k), color, r });
  };
  const whole = loop(model);
  const short = loop(COLS.one);
  const byForm = loop(COLS.two);
  run(whole, 0.9, 2.1, c.text, 14);
  // opening week: everyone asks, and every question goes all the way
  for (let i = 0; i < 22; i++) run(whole, T.launch + 0.9 + i * 0.27, T.launch + 2.9 + i * 0.27);
  // the saved answer turns round at the cache
  for (let i = 0; i < 9; i++) run(short, T.cache + 1 + i * 0.22, T.cache + 1.8 + i * 0.22, c.yellow);
  // a private number gets out once, and is then stopped at the check
  run(whole.slice(0, 2), T.phone - 1.7, T.phone - 1, c.blue, 14);
  run(whole.slice(2), T.phone - 0.8, T.phone - 0.1, c.red, 14);
  const stop = [{ x: COLS.model, y: BOTTOM }, { x: COLS.one + 120, y: BOTTOM }];
  run(stop, T.check + 0.5, T.check + 1.3, c.red, 14);
  run([{ x: COLS.one, y: BOTTOM }, { x: COLS.left, y: BOTTOM }], T.check + 1.4, T.check + 1.8, c.yellow, 14);
  // the model is down: questions wait, and then go through the form
  for (let i = 0; i < 4; i++) {
    const arrive = T.friday + 0.7 + i * 0.35;
    const wait = { x: COLS.model - 60 - i * 46, y: TOP };
    if (t < T.plan + 0.9) {
      const k = ramp(t, arrive, arrive + 0.9);
      if (k > 0) dots.push({ at: { x: mix(COLS.left, wait.x, k), y: TOP }, color: t > T.down ? c.red : c.blue });
    } else run([wait, { x: COLS.two, y: TOP }, { x: COLS.two, y: BOTTOM }, { x: COLS.left, y: BOTTOM }], T.plan + 0.9 + 0.3 * i, T.form + 1 + 0.4 * i);
  }
  for (let i = 0; i < 9; i++) run(byForm, T.form + 1.2 + i * 0.4, T.form + 2.6 + i * 0.4);
  // everything running again
  for (let i = 0; i < 8; i++) run(whole, T.one + 0.5 + i * 0.35, T.one + 2.7 + i * 0.35);
  return <>{dots.map(({ at, color, r = 10 }, i) => <circle key={i} cx={at.x} cy={at.y} r={r} fill={color} />)}</>;
}

/** The same answer, paid for again and again, until one copy is saved. */
function Repeats({ t }: { t: number }) {
  const into = ramp(t, T.cache, T.cache + 0.8);
  if (into === 1) return null;
  return (
    <>
      {Array.from({ length: 9 }, (_, i) => {
        const k = ramp(t, T.same + 0.3 + i * 0.42, T.same + 0.7 + i * 0.42);
        const x = mix(590 + (i % 3) * 282, COLS.one - 133, into);
        const y = mix(292 + Math.floor(i / 3) * 102, TOP - 42, into);
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: 266, height: 84, boxSizing: "border-box", borderRadius: 10, background: c.paper, border: `2px solid ${c.line2}`, color: c.bg, fontSize: 29, lineHeight: "80px", textAlign: "center", opacity: k * (1 - ramp(into, 0.5, 0.85)), transform: `translateX(${(1 - k) * 40}px)` }}><span style={{ opacity: 1 - ramp(into, 0, 0.08) }}>At 5:00 every day.</span></div>
        );
      })}
    </>
  );
}

/* ---- the guest's phone ---- */
function Phone({ t, now }: { t: number; now: number }) {
  // one screen per day, with a short gap between them
  const screen = (from: number, to: number) => between(t, from, to, 0.3);
  const demo = screen(0.1, T.launch + 0.2);
  const open = screen(T.launch + 0.4, T.leak);
  const leak = screen(T.leak + 0.2, T.friday);
  const friday = screen(T.friday + 0.2, T.form + 0.2);
  const form = ramp(t, T.form + 0.4, T.form + 0.8);
  const booked = ramp(t, T.form + 3, T.form + 3.4);
  const row = { display: "flex", justifyContent: "space-between", padding: "18px 20px", borderRadius: 10, background: c.bg3, fontSize: 31, marginTop: 16 } as const;
  const chat = { position: "absolute", left: 20, right: 20, top: 84, bottom: 20 } as const;
  return (
    <div style={{ position: "absolute", left: 120, top: 90, width: 380, height: 690, boxSizing: "border-box", borderRadius: 40, background: c.bg, border: `4px solid ${c.blue}` }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 24, textAlign: "center", fontSize: 34, fontWeight: 600 }}>Casa Verde</div>
      <div style={{ ...chat, opacity: demo }}>
        <Bubble y={10} mine opacity={ramp(t, 0.4, 0.8)}><span style={{ fontSize: 36 }}>A table for four at 7:30?</span></Bubble>
        <Bubble y={170} opacity={ramp(t, T.clap - 0.2, T.clap + 0.2)}><span style={{ fontSize: 36 }}>You're booked!</span></Bubble>
      </div>
      <div style={{ ...chat, opacity: open }}>
        <Bubble y={10} mine opacity={1}>When do you open?</Bubble>
        <Bubble y={120} opacity={ramp(t, T.launch + 2, T.launch + 2.4)}>At 5:00 every day.</Bubble>
        <Bubble y={260} mine opacity={ramp(t, T.cache + 1, T.cache + 1.3)}>When do you open?</Bubble>
        <Bubble y={370} opacity={ramp(t, T.cache + 1.7, T.cache + 2)}>At 5:00 every day.</Bubble>
      </div>
      <div style={{ ...chat, opacity: leak }}>
        <Bubble y={10} mine opacity={1}>Who has the window table?</Bubble>
        <Bubble y={160} opacity={between(t, T.phone - 1.3, T.phone, 0.2)}><Dots now={now} /></Bubble>
        <Bubble y={160} opacity={between(t, T.phone, T.check + 1.4, 0.25)}>Dana Reed. Call <Wrong k={ramp(t, T.phone + 0.5, T.phone + 1)}>555-0142</Wrong>.</Bubble>
        <Bubble y={160} opacity={ramp(t, T.check + 1.7, T.check + 2)}>Sorry, I can't share that.</Bubble>
      </div>
      <div style={{ ...chat, opacity: friday }}>
        <Bubble y={10} mine opacity={1}>A table for two at 8:00?</Bubble>
        <Bubble y={160} opacity={ramp(t, T.friday + 0.8, T.friday + 1.1)}><Dots now={now} /></Bubble>
      </div>
      <div style={{ ...chat, top: 110, opacity: form }}>
        <div style={{ fontSize: 34, fontWeight: 600 }}>Book a table</div>
        {[["Guests", "2"], ["Day", "Friday"], ["Time", "8:00"]].map(([name, value], i) => (
          <div key={name} style={row}>
            <span style={{ color: c.dim }}>{name}</span>
            <span style={{ opacity: ramp(t, T.form + 1 + i * 0.5, T.form + 1.3 + i * 0.5) }}>{value}</span>
          </div>
        ))}
        <div style={{ position: "relative", marginTop: 30, height: 76, borderRadius: 12, textAlign: "center", lineHeight: "76px", fontSize: 32, fontWeight: 600, background: booked > 0.5 ? c.yellow : c.line2, color: booked > 0.5 ? c.onYellow : c.text }}>
          {booked > 0.5 ? "Table booked" : "Book"}
        </div>
      </div>
    </div>
  );
}

/** The people watching the demo, from behind. */
function Audience({ t }: { t: number }) {
  const show = ramp(t, 0.1, 0.7) * (1 - ramp(t, T.launch - 0.2, T.launch + 0.3));
  const clapping = ramp(t, T.clap, T.clap + 0.4);
  return show > 0 && (
    <g opacity={show}>
      {Array.from({ length: 9 }, (_, i) => {
        const x = 200 + i * 190;
        // hands go up from the shoulders and meet above the head
        const hand = { x: mix(62, 9 + 24 * Math.abs(Math.sin(t * 10 + i * 1.3)), clapping), y: mix(40, -66, clapping) };
        return (
          <g key={i} transform={`translate(${x} ${i % 2 ? 780 : 768})`}>
            <path d="M-62 60C-62 10 62 10 62 60Z" fill={c.line2} />
            <circle r={30} cy={-4} fill={c.line2} />
            {[-1, 1].map((s) => (
              <g key={s} opacity={Math.min(1, clapping * 3)}>
                <path d={`M${s * 54} 48L${s * 58} -14L${s * hand.x} ${hand.y}`} fill="none" stroke={c.line2} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" />
                <circle cx={s * hand.x} cy={hand.y} r={11} fill={c.blue} />
              </g>
            ))}
          </g>
        );
      })}
    </g>
  );
}

export function Scene({ t, now, ending }: SceneProps) {
  // the demo is a small thing on a stage, and the last picture is a small plan
  const launch = ramp(t, T.launch, T.launch + 0.9);
  const cols = columns(ending);
  const x = { ...cols, model: mix(DEMO_MODEL, cols.model, launch) };
  const scale = mix(mix(0.8, 1, launch), 0.58, ending);
  const left = mix(mix(394, 0, launch), 1200 - END.left * 0.58, ending);
  const top = mix(mix(-10, 0, launch), 440 - MIDDLE * 0.58, ending);
  const rail = loop(x.model, x.left).map((p) => `${p.x},${p.y}`).join(" ");
  const paid = Math.round(ramp(t, T.same, T.cache) * 992 + ramp(t, T.launch + 1.5, T.same) * 8);
  const built = (i: number) => ramp(t, T.one + 0.5 + i * 0.3, T.one + 0.8 + i * 0.3) * (1 - ending);
  const cache = ramp(t, T.cache + 0.2, T.cache + 0.8);
  const check = ramp(t, T.check, T.check + 0.5);
  const gateway = ramp(t, T.plan + 0.3, T.plan + 0.8);
  const form = ramp(t, T.form - 0.5, T.form);
  const day = (name: string, from: number, to: number) => <Label x={600} y={70} opacity={between(t, from, to, 0.3) * (1 - ending)}>{name}</Label>;
  return (
    <>
      <AbsoluteFill style={{ transformOrigin: "0 0", transform: `translate(${left}px, ${top}px) scale(${scale})` }}>
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          <polyline points={rail} fill="none" stroke={c.line2} strokeWidth={5} strokeLinejoin="round" />
          <line x1={x.one} x2={x.one} y1={TOP} y2={BOTTOM} stroke={c.line2} strokeWidth={5} opacity={Math.min(cache, ramp(t, T.cache + 0.6, T.cache + 1))} />
          <line x1={x.two} x2={x.two} y1={TOP} y2={BOTTOM} stroke={c.line2} strokeWidth={5} opacity={form} />
          <g opacity={wordsLeft(ending)}><Traffic t={t} model={x.model} /></g>
        </svg>
        <Model t={t} x={x.model} ending={ending} />
        <Repeats t={t} />
        <Box x={x.one} y={TOP} show={cache} hot={Math.max(between(t, T.cache, T.leak, 0.4), built(0))} icon="cache" name="Cache" job="reuses an answer" ending={ending} />
        <Box x={x.one} y={BOTTOM} show={check} hot={Math.max(between(t, T.check, T.friday, 0.4), built(1))} icon="check" name="Output check" job="stops private details" ending={ending} />
        <Box x={x.two} y={TOP} show={gateway} hot={Math.max(between(t, T.plan, T.form - 0.5, 0.4), built(2))} icon="gateway" name="Gateway" job="picks who answers" ending={ending} />
        <Box x={x.two} y={MIDDLE} show={form} hot={Math.max(between(t, T.form - 0.5, T.one, 0.4), built(3))} icon="form" name="Booking form" job="needs no AI" ending={ending} />
        <div style={{ opacity: wordsLeft(ending) }}><Phone t={t} now={now} /></div>
      </AbsoluteFill>
      {day("Monday, the first day", T.launch + 0.8, T.leak)}
      {day("Wednesday", T.leak + 0.1, T.friday)}
      {day("Friday, 7:00 in the evening", T.friday + 0.1, T.one + 0.2)}
      <div style={{ position: "absolute", left: 1400, width: 400, top: 62, textAlign: "right", fontSize: 34, color: t < T.cache + 0.5 ? c.red : c.dim, opacity: between(t, T.launch + 1.2, T.leak + 0.2, 0.4) }}>Paid answers: {paid.toLocaleString("en-US")}</div>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}><Audience t={t} /></svg>
    </>
  );
}
