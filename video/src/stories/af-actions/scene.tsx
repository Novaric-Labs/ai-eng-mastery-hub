import { AbsoluteFill } from "remotion";
import { between, c, fly, Label, mix, ramp, Wrong, type Point, type SceneProps } from "../kit";

// An invitation with the wrong date, and a mail chute that leads to 42 homes.
// Without a gate, every copy slides straight out. With one, the copies wait
// while the assistant asks.

const T = { notes: 0.4, write: 2.8, wrong: 7, fix: 10.6, can: 12.8, again: 14.4, send: 19.4, flights: 23.6, rewind: 27.4, gate: 29, work: 31, asks: 34.8, reads: 37.4, no: 39.6 };

/* ---- the chute ---- */
const TOP: Point = { x: 790, y: 250 }, END: Point = { x: 1310, y: 500 };
const ANGLE = (Math.atan2(END.y - TOP.y, END.x - TOP.x) * 180) / Math.PI;
const LENGTH = Math.hypot(END.x - TOP.x, END.y - TOP.y);
const GATE = 0.76;
const down = (k: number): Point => ({ x: mix(TOP.x, END.x, k), y: mix(TOP.y, END.y, k) });
const LETTER: Point = { x: 600, y: 470 };

/* ---- the relatives: 6 across and 7 down ---- */
const COUNT = 42;
const home = (i: number): Point => ({ x: 1390 + (i % 6) * 76, y: 166 + Math.floor(i / 6) * 100 });
const FLYERS = [15, 32];
const EVERY = 0.055;

function Envelope({ x, y, rot = 0, scale = 1, opacity = 1 }: Point & { rot?: number; scale?: number; opacity?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`} opacity={opacity}>
      <rect x={-41} y={-27} width={82} height={54} rx={5} fill={c.paper} stroke={c.line2} strokeWidth={2} />
      <path d="M-39 -24L0 6L39 -24" fill="none" stroke={c.paperDim} strokeWidth={3} strokeLinejoin="round" />
    </g>
  );
}

/** The first try. The rewind runs the same clock backward. */
const clock = (t: number) => (t < T.rewind ? t : mix(T.flights, T.send - 0.5, ramp(t, T.rewind, T.rewind + 1.4)));
const arrival = (i: number) => T.send + i * EVERY + 1.45;

function Homes({ t, opacity }: { t: number; opacity: number }) {
  const s = clock(t);
  const show = ramp(t, T.can + 1, T.can + 1.8) * opacity;
  return show > 0 && (
    <>
      <Label x={1356} y={74} opacity={show}>42 relatives</Label>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }} opacity={show}>
        {Array.from({ length: COUNT }, (_, i) => {
          const at = home(i);
          const got = ramp(s, arrival(i) - 0.05, arrival(i) + 0.15);
          const flying = FLYERS.includes(i) ? between(t, T.flights, T.rewind, 0.3) : 0;
          return (
            <g key={i} transform={`translate(${at.x} ${at.y}) scale(${1 + flying * 0.12})`}>
              <path d="M-27 -8L0 -34L27 -8V32H-27Z" fill={flying > 0.5 ? c.yellowFill : c.bg2} stroke={flying > 0.5 ? c.yellow : got > 0.5 ? c.red : c.line2} strokeWidth={3.5} strokeLinejoin="round" />
              <Envelope x={0} y={12} scale={0.48} opacity={got} />
            </g>
          );
        })}
      </svg>
    </>
  );
}

/** The 42 copies of the first try, from the letter down the chute to the homes. */
function Flood({ t }: { t: number }) {
  const s = clock(t);
  if (s < T.send - 0.4 || t > T.gate) return null;
  return (
    <>
      {Array.from({ length: COUNT }, (_, i) => {
        const a = T.send - 0.3 + i * EVERY;
        if (s < a || s > arrival(i) + 0.1) return null;
        const enter = ramp(s, a, a + 0.4), slide = Math.min(1, Math.max(0, (s - a - 0.4) / 0.8)), leave = ramp(s, a + 1.2, a + 1.75);
        const at = enter < 1 ? fly(LETTER, TOP, enter, 60) : leave > 0 ? fly(END, { x: home(i).x, y: home(i).y + 12 }, leave, 30) : down(slide * slide);
        return <Envelope key={i} {...at} rot={ANGLE * enter * (1 - leave)} scale={leave ? mix(1, 0.48, leave) : mix(0.5, 1, enter)} />;
      })}
    </>
  );
}

/** With the gate in place, the copies slide down and wait behind it. */
function Waiting({ t, ending }: { t: number; ending: number }) {
  return (
    <>
      {[0, 1, 2, 3].map((j) => {
        const a = T.work + 0.8 + j * 0.45;
        const gone = ramp(t, T.no + 1.3 + (3 - j) * 0.15, T.no + 2 + (3 - j) * 0.15);
        const back = ramp(ending, 0.1 + j * 0.2, 0.4 + j * 0.2); // new ones arrive for the closing picture
        const k = ramp(t, a, a + 1) * (1 - gone) + back;
        const at = mix(0, GATE - 0.1 - j * 0.16, k);
        return <Envelope key={j} {...down(at)} rot={ANGLE} opacity={Math.min(1, k * 4)} />;
      })}
    </>
  );
}

function Chute({ t, ending }: { t: number; ending: number }) {
  const show = ramp(t, T.can + 0.6, T.can + 1.4);
  const gate = ramp(t, T.gate, T.gate + 0.6);
  const lit = between(t, T.gate, T.work + 0.5, 0.3) + ramp(t, T.asks - 0.6, T.asks - 0.2);
  const color = lit > 0.5 ? c.yellow : c.blue;
  return show > 0 && (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }} opacity={show}>
      <g transform={`translate(${ending * 584} ${ending * 145}) scale(${1 - ending * 0.1})`}>
        <g transform={`translate(${TOP.x} ${TOP.y}) rotate(${ANGLE})`}>
          <rect x={-50} y={-50} width={LENGTH + 60} height={100} fill={c.bg2} />
          <path d={`M-62 -64L-46 -50H${LENGTH + 10}M-62 64L-46 50H${LENGTH + 10}`} fill="none" stroke={c.blue} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        </g>
        <Flood t={t} />
        <Waiting t={t} ending={ending} />
        {/* the gate drops in from above, across the chute */}
        <g transform={`translate(${down(GATE).x} ${down(GATE).y}) rotate(${ANGLE}) translate(0 ${(1 - gate) * -110})`} opacity={gate}>
          <rect x={-11} y={-84} width={22} height={142} rx={6} fill={color} />
          <rect x={-34} y={-100} width={68} height={20} rx={10} fill={color} />
        </g>
      </g>
    </svg>
  );
}

/** Nina's note and the letter: large at first, then on the left to make room for the chute. */
function Writing({ t }: { t: number }) {
  const moved = ramp(t, T.can, T.can + 1.1);
  const second = t > T.can + 0.5;
  const wipe = 1 - ramp(t, T.can, T.can + 0.4) + ramp(t, T.can + 1, T.can + 1.4);
  const from = second ? T.again : T.write;
  const typed = (text: string, a: number, d: number) => text.slice(0, Math.round(ramp(t, from + a, from + a + d) * text.length));
  const fixAt = second ? T.no + 1.9 : T.fix;
  const fixed = t > fixAt + 0.25;
  const digit = Math.abs(ramp(t, fixAt, fixAt + 0.5) * 2 - 1); // fades out, changes, fades in
  const red = (second ? ramp(t, T.again + 2.4, T.again + 2.9) : ramp(t, T.wrong, T.wrong + 0.5)) * (1 - ramp(t, fixAt, fixAt + 0.25));
  const glow = ramp(t, fixAt + 0.25, fixAt + 0.5);
  // The date is the last thing to be written, just as it's said.
  const date = second ? ramp(t, T.again + 1.9, T.again + 2.3) : ramp(t, T.wrong - 0.5, T.wrong - 0.1);
  return (
    <div style={{ position: "absolute", left: 120, top: 190, width: 560, transformOrigin: "0 0", transform: `translate(${mix(476, 0, moved)}px, ${mix(-60, 0, moved)}px) scale(${mix(1.3, 1, moved)})` }}>
      <div style={{ opacity: ramp(t, T.notes, T.notes + 0.5), borderRadius: 14, border: `2px solid ${c.line2}`, background: c.bg2, padding: "16px 26px", height: 122, boxSizing: "border-box" }}>
        <div style={{ fontSize: 26, color: c.dim }}>Nina's note</div>
        <div style={{ fontSize: 36, marginTop: 4 }}>Reunion at the lake, <b>July 10</b></div>
      </div>
      <Label x={2} y={146} opacity={ramp(t, 1.2, 1.6) * (1 - ramp(t, T.can, T.can + 0.3))}>Written by an AI app</Label>
      <Label x={2} y={146} opacity={ramp(t, T.can + 0.7, T.can + 1.1)}>Written by an assistant that can send</Label>
      <div style={{ position: "absolute", left: 0, right: 0, top: 190, height: 300, boxSizing: "border-box", padding: "28px 36px", borderRadius: 12, background: c.paper, color: c.bg, fontSize: 36, lineHeight: 1.4, opacity: ramp(t, 1.2, 1.7) }}>
        <div style={{ opacity: wipe }}>
          <div>{typed("Dear family,", 0, 0.6)}</div>
          <div>{typed("Join us at the lake on", 0.6, 1)}&nbsp;</div>
          <div style={{ fontSize: 60, fontWeight: 700, lineHeight: 1.35, opacity: date }}>
            <span style={{ padding: "0 12px", marginLeft: -12, borderRadius: 8, background: glow > 0.5 ? c.yellow : "transparent" }}>
              <Wrong k={red}>July 1<span style={{ opacity: digit }}>{fixed ? 0 : 7}</span></Wrong>
            </span>
          </div>
          <div style={{ marginTop: 8, opacity: date }}>Love, Nina</div>
        </div>
      </div>
    </div>
  );
}

/** Under the chute: what was sent, what it caused, and later the question at the gate. */
function Below({ t }: { t: number }) {
  const s = clock(t);
  const sent = Array.from({ length: COUNT }, (_, i) => i).filter((i) => s > arrival(i)).length;
  const counter = ramp(t, T.send + 0.8, T.send + 1.2) * (1 - ramp(t, T.rewind + 1.2, T.rewind + 1.5));
  const ticket = (i: number) => between(t, T.flights + 0.3 + i * 0.6, T.rewind + 0.4, 0.4);
  const ask = ramp(t, T.asks - 0.3, T.asks + 0.2) * (1 - ramp(t, T.no + 1.3, T.no + 1.7));
  const no = ramp(t, T.no + 0.6, T.no + 0.9);
  const button = (text: string, lit: number) => (
    <span style={{ padding: "10px 32px", borderRadius: 12, border: `3px solid ${lit > 0.5 ? c.yellow : c.line2}`, background: lit > 0.5 ? c.yellow : "transparent", color: lit > 0.5 ? c.onYellow : c.text, fontSize: 32, fontWeight: 600 }}>{text}</span>
  );
  return (
    <>
      <div style={{ position: "absolute", left: 740, top: 556, fontSize: 38, fontWeight: 600, color: c.red, opacity: counter }}>Sent: {sent}</div>
      {[0, 1].map((i) => (
        <div key={i} style={{ position: "absolute", left: 740 + i * 290, top: 650, width: 270, boxSizing: "border-box", padding: "18px 26px", borderRadius: 12, background: c.paper, color: c.bg, opacity: ticket(i) }}>
          <div style={{ fontSize: 28, color: c.paperDim }}>Flight booked</div>
          <div style={{ fontSize: 44, fontWeight: 700 }}>July 16</div>
        </div>
      ))}
      <div style={{ position: "absolute", left: 740, top: 586, width: 560, height: 240, boxSizing: "border-box", padding: "18px 30px", borderRadius: 18, background: c.bg3, border: `3px solid ${c.yellow}`, opacity: ask }}>
        <div style={{ fontSize: 40, fontWeight: 600 }}>Send this to 42 people?</div>
        <div style={{ fontSize: 32, marginTop: 8, color: c.text }}>“Join us at the lake on <Wrong k={ramp(t, T.reads + 1.4, T.reads + 2)}>July 17</Wrong>”</div>
        <div style={{ display: "flex", gap: 20, marginTop: 18 }}>{button("Yes", 0)}{button("No", no)}</div>
      </div>
    </>
  );
}

export function Scene({ t, ending }: SceneProps) {
  return (
    <>
      <AbsoluteFill style={{ opacity: 1 - ending }}>
        <Writing t={t} />
        <Below t={t} />
      </AbsoluteFill>
      <Homes t={t} opacity={1 - ramp(ending, 0, 0.3)} />
      <Chute t={t} ending={ending} />
    </>
  );
}
