import { AbsoluteFill, interpolateColors } from "remotion";
import { between, c, fly, Label, mix, ramp, type Point, type SceneProps } from "../kit";

// Mina's chat on the left, and the model as an expert on the right, whose mind is
// wiped after every reply. The app is a courier who walks between them and has to
// bring all the earlier messages along each time.

const T = { wipe: 9.2, courier: 11.8, carry: 15.6, taller: 22.4, fresh: 26.8, unknown: 31.4, summary: 36.2 };
const CHAT = { x: 120, y: 126, w: 440, step: 84 };
const MIND = { x: 1400, y: 60, w: 400, h: 384 };
const SLIP = { w: 340, h: 42, step: 48 };
const HOME = 750;
const DESK = 1210;
const TRAY = 556;

/** When the old chat leaves the screen. */
const CLEAR = T.fresh + 0.4;

type Message = { text: string; mine?: boolean; slot: number; at: number; out: number; key?: boolean };
const MESSAGES: Message[] = [
  { text: "I'm Mina, a beginner.", mine: true, slot: 0, at: 0.4, out: CLEAR },
  { text: "¡Hola, Mina!", slot: 1, at: 1.5, out: CLEAR },
  { text: "What's my name?", mine: true, slot: 2, at: 2.8, out: CLEAR },
  { text: "Your name is Mina.", slot: 3, at: 4, out: CLEAR },
  { text: "What does “gato” mean?", mine: true, slot: 4, at: 15.7, out: CLEAR },
  { text: "It means “cat”.", slot: 5, at: 22, out: CLEAR },
  { text: "And “perro”?", mine: true, slot: 6, at: 22.6, out: CLEAR },
  { text: "That means “dog”.", slot: 7, at: 26.3, out: CLEAR },
  // the first new chat
  { text: "Let's practice!", mine: true, slot: 0, at: 28, out: T.summary },
  { text: "Hello! Who are you?", slot: 1, at: 34.7, out: T.summary },
  // the second new chat
  { text: "I'm Mina, a beginner.", mine: true, slot: 0, at: 36.9, out: 99, key: true },
  { text: "Let's practice!", mine: true, slot: 1, at: 37.2, out: 99 },
];

/** One walk of the courier: pick up, walk over, hand over, walk back with the reply, and the wipe. */
type Trip = { slips: number[]; load: number; go: number; there: number; read: number; back: number; home: number; wipe: number; reply?: string };
const TRIPS: Trip[] = [
  { slips: [0, 1, 2, 3, 4], load: 16.4, go: 17.7, there: 18.9, read: 19.7, back: 21, home: 21.9, wipe: 21.3, reply: "It means “cat”." },
  { slips: [0, 1, 2, 3, 4, 5, 6], load: 22.9, go: 23.6, there: 24.3, read: 24.9, back: 25.5, home: 26.3, wipe: 26, reply: "That means “dog”." },
  { slips: [8], load: 28.4, go: 28.9, there: 29.9, read: 30.5, back: 33.6, home: 34.6, wipe: 34, reply: "Hello! Who are you?" },
  { slips: [10, 11], load: 37.6, go: 38.2, there: 39.1, read: 39.7, back: 99, home: 100, wipe: 99 },
];

const slotY = (slot: number) => CHAT.y + slot * CHAT.step;
const courierX = (t: number) => TRIPS.reduce((x, { go, there, back, home }) => x + (DESK - HOME) * (ramp(t, go, there) - ramp(t, back, home)), HOME);
const inMind = (i: number): Point => ({ x: MIND.x + 30, y: MIND.y + 26 + i * SLIP.step });
const onTray = (t: number, i: number, count: number): Point => ({ x: courierX(t) - SLIP.w / 2, y: TRAY - 4 - (count - i) * SLIP.step });

function Chat({ t }: { t: number }) {
  const moved = ramp(t, 5.4, 6.3);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1920, transformOrigin: "120px 70px", transform: `translate(${mix(500, 0, moved)}px, ${mix(60, 0, moved)}px) scale(${mix(1.5, 1, moved)})` }}>
      <Label x={CHAT.x} y={68} opacity={ramp(t, 0.1, 0.5) * (1 - ramp(t, CLEAR, CLEAR + 0.3))}>Mina's Spanish chat</Label>
      <Label x={CHAT.x} y={68} opacity={between(t, CLEAR + 0.6, T.summary + 0.3, 0.3) + ramp(t, T.summary + 0.5, T.summary + 0.8)}>A new chat</Label>
      {MESSAGES.map((m, i) => {
        const o = ramp(t, m.at, m.at + 0.35) * (1 - ramp(t, m.out, m.out + 0.35));
        return o > 0 && (
          <div key={i} style={{ position: "absolute", left: CHAT.x, top: slotY(m.slot) + (1 - ramp(t, m.at, m.at + 0.35)) * 14, width: CHAT.w, display: "flex", justifyContent: m.mine ? "flex-end" : "flex-start", opacity: o }}>
            <div style={{ padding: "13px 22px", borderRadius: 18, [m.mine ? "borderBottomRightRadius" : "borderBottomLeftRadius"]: 5, background: m.mine ? c.line : c.bg2, border: `2px solid ${m.key ? c.yellow : m.mine ? c.line : c.line2}`, fontSize: 29, whiteSpace: "nowrap" }}>{m.text}</div>
          </div>
        );
      })}
    </div>
  );
}

function Slip({ x, y, color = c.paper, opacity = 1, children }: Point & { color?: string; opacity?: number; children: string }) {
  return (
    <div style={{ position: "absolute", left: x, top: y, width: SLIP.w, height: SLIP.h, boxSizing: "border-box", paddingLeft: 16, borderRadius: 6, background: color, color: c.bg, fontSize: 27, lineHeight: `${SLIP.h}px`, whiteSpace: "nowrap", opacity }}>{children}</div>
  );
}

/** The expert behind a desk, with a large thought above. */
function Expert({ t, now }: { t: number; now: number }) {
  const show = ramp(t, 6.1, 6.8);
  const x = MIND.x + MIND.w / 2;
  const nod = Math.sin(now * 1.5) * 3;
  // While reading, the eyes follow the lines.
  const reading = TRIPS.some((r) => t > r.there && t < r.read + 1);
  const look = reading ? Math.sin(t * 9) * 7 : 0;
  return (
    <div style={{ opacity: show }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }} fill={c.bg3} stroke={c.blue} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round">
        <rect x={MIND.x} y={MIND.y} width={MIND.w} height={MIND.h} rx={34} fill={c.bg2} />
        <circle cx={x + 62} cy={466} r={11} fill={c.bg2} />
        <circle cx={x + 48} cy={496} r={7} fill={c.bg2} />
        <path d={`M${x - 105} 712v-14q0-58 62-58h86q62 0 62 58v14z`} />
        <circle cx={x} cy={566 + nod} r={58} />
        <g fill="none">
          <circle cx={x - 22} cy={562 + nod} r={16} /><circle cx={x + 22} cy={562 + nod} r={16} />
          <path d={`M${x - 6} ${562 + nod}h12M${x - 14} ${594 + nod}q14 9 28 0`} />
        </g>
        <g fill={c.blue} stroke="none"><circle cx={x - 22 + look} cy={562 + nod} r={5} /><circle cx={x + 22 + look} cy={562 + nod} r={5} /></g>
        <path d={`M${x - 170} 706h340v94h-340z`} />
      </svg>
      <div style={{ position: "absolute", left: x - 168, width: 336, top: 734, textAlign: "center", fontSize: 30 }}>The model</div>
    </div>
  );
}

/** What the expert has in mind: the slips it was given, until the wipe. */
function Mind({ t }: { t: number }) {
  // Before the first trip, the answer that Mina has just seen.
  const rounds = [{ slips: [0, 1, 2], from: 6.5, read: 7, wipe: T.wipe }, ...TRIPS.map((r) => ({ slips: r.slips, from: r.there + 0.6, read: r.read, wipe: r.wipe }))];
  const empty = between(t, T.wipe + 0.9, TRIPS[0].there - 0.1, 0.3);
  return (
    <>
      {rounds.map((r, n) => {
        const k = ramp(t, r.wipe, r.wipe + 0.7);
        if (t < r.from || k === 1) return null;
        const edge = mix(14, MIND.w - 14, k);
        const pace = Math.min(0.2, 0.8 / r.slips.length);
        return (
          <div key={n}>
            <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, clipPath: `inset(0 0 0 ${MIND.x + edge}px)`, opacity: n ? 1 : ramp(t, r.from, r.from + 0.5) }}>
              {r.slips.map((m, i) => {
                const lit = between(t, r.read + i * pace, r.read + i * pace + 0.4, 0.15);
                // In the last round only the summary is yellow.
                const color = interpolateColors(MESSAGES[m].key ? 1 : n === 4 ? 0 : lit, [0, 1], [c.paper, c.yellow]);
                return <Slip key={m} {...inMind(i)} color={color}>{MESSAGES[m].text}</Slip>;
              })}
              {n === 3 && <div style={{ position: "absolute", left: MIND.x, top: 120, width: MIND.w, textAlign: "center", fontSize: 44, color: c.red, opacity: ramp(t, T.unknown + 0.9, T.unknown + 1.3) }}><div style={{ marginTop: 96 }}>Who is this?</div></div>}
              {n === 4 && <div style={{ position: "absolute", left: MIND.x, top: 264, width: MIND.w, textAlign: "center", fontSize: 44, opacity: ramp(t, r.read + 0.2, r.read + 0.6) }}>¡Hola, Mina!</div>}
            </div>
            {/* the edge of the cloth that wipes the mind clean */}
            {k > 0 && <div style={{ position: "absolute", left: MIND.x + edge - 8, top: MIND.y + 10, width: 16, height: MIND.h - 20, borderRadius: 8, background: c.yellow }} />}
          </div>
        );
      })}
      <div style={{ position: "absolute", left: MIND.x, top: 226, width: MIND.w, textAlign: "center", fontSize: 36, color: c.dim, opacity: empty }}>Nothing left</div>
    </>
  );
}

function Courier({ t, ending }: { t: number; ending: number }) {
  const show = ramp(t, T.courier + 0.9, T.courier + 1.6);
  const x = mix(courierX(t), 1290, ending);
  const step = Math.sin(x / 17) * 20;
  const back = TRIPS.some((r) => t > r.back && t < r.home);
  return show > 0 && (
    <div style={{ opacity: show, transform: `translateX(${(x - (1 - show) * 90)}px)` }}>
      <svg width={400} height={1080} style={{ position: "absolute", left: -200, top: 0 }} viewBox="-200 0 400 1080" fill={c.bg3} stroke={c.blue} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
        <path d={`M-8 740L${-10 - step} 797h14M8 740L${10 + step} 797h14`} fill="none" transform={back ? "scale(-1 1)" : undefined} />
        <path d="M-32 744v-50q0-24 24-24h16q24 0 24 24v50z" />
        {/* both arms hold a tray overhead */}
        <path d="M-28 688L-62 640L-58 564M28 688L62 640L58 564" fill="none" />
        <circle cx={0} cy={628} r={32} />
        <path d="M-33 622q0-34 33-34q33 0 33 34z" fill={c.line2} />
        <path d={back ? "M-30 622h-22" : "M30 622h22"} />
        <path d="M-96 560h192" strokeWidth={8} />
      </svg>
      <div style={{ position: "absolute", left: -150, width: 300, top: 808, textAlign: "center", fontSize: 28, color: c.text, opacity: 1 - ending }}>The app</div>
    </div>
  );
}

/** The slips on their way: chat to tray, tray to mind, and one reply back to the chat. */
function Carried({ t }: { t: number }) {
  return TRIPS.map((r, n) => {
    const count = r.slips.length;
    return (
      <div key={n}>
        {t >= r.load && t < r.there + 0.6 && r.slips.map((m, i) => {
          // Copies appear beside their messages, and then close up into a stack.
          const from = r.load + (i / count) * 0.3;
          const copy = ramp(t, from, from + 0.2);
          const pick = ramp(t, r.load + 0.45 * (r.go - r.load), r.go);
          const drop = ramp(t, r.there, r.there + 0.55);
          const start = { x: HOME - SLIP.w / 2, y: Math.min(slotY(MESSAGES[m].slot) + 8, onTray(r.load, i, count).y) };
          const at = drop > 0 ? fly(onTray(r.there, i, count), inMind(i), drop, 20) : fly(start, onTray(t, i, count), pick, 0);
          return copy > 0 && <Slip key={m} {...at} color={MESSAGES[m].key ? c.yellow : c.paper} opacity={copy}>{MESSAGES[m].text}</Slip>;
        })}
        {r.reply && t > r.back - 0.3 && t < r.home + 0.3 && (
          <Slip {...onTray(t, 0, 1)} color={c.blue} opacity={ramp(t, r.back - 0.3, r.back) * (1 - ramp(t, r.home, r.home + 0.3))}>{r.reply}</Slip>
        )}
      </div>
    );
  });
}

export function Scene({ t, now, ending }: SceneProps) {
  return (
    <>
      <AbsoluteFill style={{ opacity: 1 - ending }}>
        <Chat t={t} />
      </AbsoluteFill>
      <Expert t={t} now={now} />
      <Mind t={t} />
      <Courier t={t} ending={ending} />
      <Carried t={t} />
    </>
  );
}
