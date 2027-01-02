import { AbsoluteFill, random } from "remotion";
import { between, c, fly, mix, ramp, Wrong, type Point, type SceneProps } from "../kit";

// A room seen from above. One desk disappears under web pages, so the reading
// moves to six other desks, and each sends one card back along its line. Then
// the same desks send back pieces of one letter, and the pieces don't fit.

const T = { pages: 4, buried: 8.2, adult: 11.2, team: 13.2, cards: 18.8, letter: 24.6, parts: 28.6, alone: 33.6 };
const MID = { x: 960, y: 440 };
const COUNTRIES = ["France", "Italy", "Spain", "Austria", "Poland", "Norway"];
const TITLES = ["Timetables", "Ticket rules", "Seat maps", "Special offers", "Station guide", "Night trains", "Travel blog", "Refund rules"];

/** Workers 0 to 2 sit on the left, and 3 to 5 on the right. */
const side = (i: number) => (i < 3 ? -1 : 1);
const deskAt = (i: number, ending: number): Point => ({
  x: mix(MID.x + side(i) * 620, 1500 + side(i) * 220, ending),
  y: MID.y + ((i % 3) - 1) * mix(250, 190, ending),
});
const END_SCALE = 0.42;

/** Someone at a desk, from above. `turn` is the direction they face, in degrees. */
function Person({ x, y, turn, color }: Point & { turn: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(1.25)`}>
      <rect x={-36} y={-12} width={72} height={26} rx={13} fill={c.line2} />
      <circle r={20} fill={color} />
    </g>
  );
}

/** The floor: six lines to the middle desk, and the desks. */
function Room({ t, ending }: { t: number; ending: number }) {
  const team = ramp(t, T.team, T.team + 1);
  const wide = mix(1180, 600, team);
  const mid = mix(MID.x, 1500, ending);
  const scale = mix(1, END_SCALE, ending);
  const alone = ramp(t, T.alone, T.alone + 0.8) * (1 - ending);
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      {COUNTRIES.map((name, i) => {
        const d = deskAt(i, ending);
        const unused = i % 3 === 1 ? ramp(t, T.letter, T.letter + 0.6) * (1 - ending) : 0;
        const on = team * (1 - 0.65 * Math.max(alone, unused));
        return (
          <g key={name} opacity={on}>
            <line x1={d.x} y1={d.y} x2={mid} y2={d.y} stroke={c.line2} strokeWidth={4} strokeDasharray="4 12" strokeLinecap="round" opacity={1 - alone} />
            <g transform={`translate(${d.x} ${d.y}) scale(${scale})`}>
              <rect x={-135} y={-98} width={270} height={196} rx={18} fill={c.bg2} stroke={c.line2} strokeWidth={3} />
              <Person x={side(i) * 180} y={0} turn={side(i) * 90} color={c.blue} />
            </g>
          </g>
        );
      })}
      <g transform={`translate(${mid} ${MID.y}) scale(${scale})`}>
        <rect x={-wide / 2} y={-340} width={wide} height={670} rx={26} fill={c.bg2} stroke={c.blue} strokeWidth={3} />
        <Person x={0} y={368} turn={0} color={c.blue} />
      </g>
    </svg>
  );
}

/** The customer's note. It's what the agent must not lose. */
function Note({ t }: { t: number }) {
  const top = ramp(t, T.team + 0.2, T.team + 1.2);
  const show = ramp(t, 0.2, 0.8) * (1 - ramp(t, T.letter, T.letter + 0.5));
  return (
    <div style={{ position: "absolute", left: MID.x - 250, top: mix(190, 124, top), width: 500, boxSizing: "border-box", opacity: show, padding: "22px 30px", borderRadius: 10, background: c.yellow, color: c.onYellow, textAlign: "center", transform: `scale(${mix(1.25, 1, top)})` }}>
      <div style={{ fontSize: 27 }}>From the customer</div>
      <div style={{ marginTop: 4, fontSize: 36, fontWeight: 600 }}>Two adults, two children</div>
    </div>
  );
}

/** The six countries, before the pages cover them. */
const Trip = ({ t }: { t: number }) => (
  <div style={{ position: "absolute", left: 460, top: 450, width: 1000, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24, opacity: 1 - ramp(t, T.buried + 1, T.buried + 1.4) }}>
    {COUNTRIES.map((name, i) => (
      <div key={name} style={{ opacity: ramp(t, 1.4 + i * 0.25, 1.8 + i * 0.25), padding: "24px 0", borderRadius: 12, background: c.line, textAlign: "center", fontSize: 36 }}>{name}</div>
    ))}
  </div>
);

/** Web pages pile up on one desk. Later they are shared out, and each worker reads through a small pile. */
const PILE = 42;
function Pages({ t, ending }: { t: number; ending: number }) {
  const gone = ramp(t, T.letter, T.letter + 0.5);
  if (gone === 1 || ending === 1) return null;
  return (
    <>
      {Array.from({ length: PILE }, (_, i) => {
        // the pages near the note come last
        const late = i >= PILE - 12;
        const land = late ? T.buried - 0.4 + (i - PILE + 12) * 0.15 : T.pages + i * 0.125;
        const k = ramp(t, land, land + 0.8);
        if (!k) return null;
        const r = (n: string) => random(`${n}${i}`) * 2 - 1;
        const from = { x: i % 2 ? 1670 : 250, y: 440 + r("from") * 300 };
        const pile = late
          ? { x: MID.x - 255 + ((i * 5) % 4) * 170, y: 190 + (i % 3) * 90 }
          : { x: MID.x + r("x") * 560, y: MID.y + r("y") * 250 };
        // shared out: first on the worker's left, then moved over once it's read
        const order = Math.floor(i / 6);
        const d = deskAt(i % 6, 0);
        const read = ramp(t, T.team + 1.7 + order * 0.55, T.team + 2.2 + order * 0.55);
        const share = ramp(t, T.team + order * 0.07, T.team + 1.1 + order * 0.07);
        const own = { x: d.x + mix(-62, 62, read) + r("ox") * 7, y: d.y + 32 + r("oy") * 7 };
        const at = share ? fly(pile, own, share) : fly(from, pile, k, 40);
        const words = 1 - ramp(t, T.team, T.team + 0.3);
        return (
          <div key={i} style={{ position: "absolute", left: at.x - 120, top: at.y - 78, width: 240, height: 156, boxSizing: "border-box", borderRadius: 10, overflow: "hidden", background: c.bg3, border: `${mix(2, 4, share)}px solid ${share > 0.5 ? c.dim : c.line2}`, opacity: Math.min(1, k * 3) * (1 - gone), transform: `rotate(${r("rot") * (share > 0.5 ? 4 : 9)}deg) scale(${mix(1, 0.44, share)})` }}>
            <div style={{ height: 26, background: c.line2 }} />
            <div style={{ padding: "12px 18px", fontSize: 27, color: c.text, opacity: words }}>{TITLES[i % TITLES.length]}</div>
            {[72, 98, 124].map((y, n) => <div key={y} style={{ position: "absolute", left: 18, top: y, width: n === 2 ? 120 : 196, height: 8, borderRadius: 4, background: c.line2 }} />)}
          </div>
        );
      })}
    </>
  );
}

/** What the crowded agent answers. */
function BadAnswer({ t }: { t: number }) {
  const k = between(t, T.adult - 0.2, T.team + 0.1, 0.35);
  return (
    <div style={{ position: "absolute", left: MID.x - 330, top: 560, width: 660, boxSizing: "border-box", padding: "28px 0", borderRadius: 14, background: c.bg, border: `3px solid ${c.red}`, textAlign: "center", fontSize: 42, opacity: k, transform: `translateY(${(1 - k) * 20}px)` }}>
      Best choice: a pass for <Wrong k={ramp(t, T.adult + 0.2, T.adult + 0.7)}>one adult</Wrong>
    </div>
  );
}

/** What's written on each worker's desk. */
function DeskNames({ t, ending }: { t: number; ending: number }) {
  const country = between(t, T.team + 1.6, T.letter + 0.4, 0.4);
  const part = between(t, T.letter + 0.7, T.alone + 0.4, 0.4) * (1 - ending);
  const parts: Record<number, string> = { 0: "Opening", 3: "Problem", 2: "Offer", 5: "Ending" };
  return (
    <>
      {COUNTRIES.map((name, i) => {
        const d = deskAt(i, 0);
        const box = { position: "absolute", left: d.x - 125, width: 250, top: d.y - 88, textAlign: "center", fontSize: 30, fontWeight: 600 } as const;
        // the paragraph being written at this desk
        const sent = ramp(t, T.parts + PART_ORDER.indexOf(i) * 0.5, T.parts + 0.3 + PART_ORDER.indexOf(i) * 0.5);
        return (
          <div key={name}>
            <div style={{ ...box, opacity: country }}>{name}</div>
            {parts[i] && <div style={{ ...box, opacity: part }}>{parts[i]}</div>}
            {parts[i] && (
              <div style={{ position: "absolute", left: d.x - 95, top: d.y - 32, width: 190, height: 104, borderRadius: 8, background: c.paper, opacity: part * (1 - sent) }}>
                {[24, 48, 72].map((y, n) => (
                  <div key={y} style={{ position: "absolute", left: 20, top: y, height: 8, borderRadius: 4, background: c.paperDim, width: ramp(t, T.letter + 1.2 + n * 0.8, T.letter + 2 + n * 0.8) * (n === 2 ? 90 : 150) }} />
                ))}
              </div>
            )}
          </div>
        );
      })}
    </>
  );
}

/** One short card comes back from each desk. Until then, its place on the middle desk is empty. */
function Cards({ t }: { t: number }) {
  const gone = ramp(t, T.letter, T.letter + 0.5);
  const empty = ramp(t, T.team + 1.4, T.team + 1.9) * (1 - gone);
  return (
    <>
      {COUNTRIES.map((name, i) => (
        <div key={name} style={{ position: "absolute", left: MID.x + side(i) * 140 - 123, top: 289 + (i % 3) * 156, width: 246, height: 118, boxSizing: "border-box", borderRadius: 10, border: `3px dashed ${c.line2}`, opacity: empty }} />
      ))}
      {COUNTRIES.map((name, i) => {
        const go = T.cards + 0.2 + i * 0.5;
        const k = ramp(t, go, go + 1.1);
        const slot = { x: MID.x + side(i) * 140, y: 348 + (i % 3) * 156 };
        const at = fly(deskAt(i, 0), slot, k, 0);
        return k > 0 && (
          <div key={name} style={{ position: "absolute", left: at.x - 126, top: at.y - 62, width: 252, height: 124, boxSizing: "border-box", padding: "20px 0", borderRadius: 10, background: c.paper, color: c.bg, textAlign: "center", opacity: Math.min(1, k * 5) * (1 - gone), transform: `scale(${mix(0.5, 1, k)})` }}>
            <div style={{ fontSize: 34, fontWeight: 600, lineHeight: 1.2 }}>{name}</div>
            <div style={{ fontSize: 27, color: c.paperDim }}>Best family pass</div>
          </div>
        );
      })}
    </>
  );
}

/** Which desk writes which paragraph, from top to bottom. */
const PART_ORDER = [0, 3, 2, 5];
function Letter({ t, ending }: { t: number; ending: number }) {
  const show = ramp(t, T.letter + 0.6, T.letter + 1.2);
  const clear = ramp(t, T.alone, T.alone + 0.5);
  const sorry = (n: number) => <Wrong k={ramp(t, T.parts + 2.8 + n * 0.35, T.parts + 3.2 + n * 0.35)}><b>sorry</b></Wrong>;
  const parts = [
    <>We're so {sorry(0)} that your passes are late.</>,
    <>Oops, {sorry(1)}! Our system had a little hiccup.</>,
    <>The delivery fee shall be refunded in full.</>,
    <>Once again, we are deeply {sorry(2)}.</>,
  ];
  const write = (text: string, from: number, to: number) => text.slice(0, Math.round(ramp(t, from, to) * text.length));
  const words = 1 - ramp(ending, 0, 0.5);
  const done = ramp(t, T.alone + 4.3, T.alone + 4.8);
  return show > 0 && (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 880, transformOrigin: `${MID.x}px ${MID.y}px`, transform: `translateX(${540 * ending}px) scale(${mix(1, END_SCALE, ending)})` }}>
      <div style={{ position: "absolute", left: MID.x - 270, top: 124, width: 540, height: 622, borderRadius: 10, boxSizing: "border-box", background: c.paper, border: `6px solid ${done > 0.5 ? c.yellow : c.paper}`, opacity: show }} />
      <div style={{ position: "absolute", left: MID.x - 234, top: 152, fontSize: 32, fontWeight: 600, color: c.bg, opacity: show * words }}>Dear Ms. Silva,</div>
      {parts.map((part, i) => {
        const go = T.parts + i * 0.5;
        const k = ramp(t, go, go + 1);
        const at = fly(deskAt(PART_ORDER[i], 0), { x: MID.x, y: 276 + i * 128 }, k, 0);
        return k > 0 && clear < 1 && (
          <div key={i} style={{ position: "absolute", left: at.x - 244, top: at.y - 56, width: 488, height: 112, boxSizing: "border-box", padding: "15px 20px", borderRadius: 6, background: "#d5dcef", color: c.bg, fontSize: 31, lineHeight: 1.3, opacity: Math.min(1, k * 5) * (1 - clear), transform: `rotate(${[-1.6, 1.5, -1, 1.8][i]}deg) scale(${mix(0.39, 1, k)})` }}>{part}</div>
        );
      })}
      <div style={{ position: "absolute", left: MID.x - 234, top: 222, width: 470, fontSize: 32, lineHeight: 1.36, color: c.bg, opacity: words }}>
        <div style={{ height: 196 }}>{write("We're sorry that your passes are late. A fault in our system delayed them.", T.alone + 0.6, T.alone + 2.2)}</div>
        <div style={{ height: 196 }}>{write("To make up for it, we've refunded your delivery fee. Your passes will arrive on Friday.", T.alone + 2, T.alone + 3.6)}</div>
        <div style={{ whiteSpace: "pre-line" }}>{write("Kind regards,\nThe travel team", T.alone + 3.5, T.alone + 4.3)}</div>
      </div>
      {/* the same letter as plain lines, for the small picture at the end */}
      <div style={{ opacity: 1 - words }}>
        {[190, 270, 320, 370, 470, 520, 570, 670].map((y, i) => (
          <div key={y} style={{ position: "absolute", left: MID.x - 210, top: y, width: [190, 420, 400, 280, 420, 390, 330, 210][i], height: 16, borderRadius: 8, background: c.paperDim }} />
        ))}
      </div>
    </div>
  );
}

export function Scene({ t, ending }: SceneProps) {
  return (
    <>
      <Room t={t} ending={ending} />
      <AbsoluteFill style={{ opacity: 1 - ending }}>
        <Trip t={t} />
        <Note t={t} />
        <Pages t={t} ending={ending} />
        <BadAnswer t={t} />
        <DeskNames t={t} ending={ending} />
        <Cards t={t} />
      </AbsoluteFill>
      <Letter t={t} ending={ending} />
    </>
  );
}
