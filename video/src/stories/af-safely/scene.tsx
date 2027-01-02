import { AbsoluteFill, random } from "remotion";
import { between, c, display, Label, mix, ramp, Wrong, type SceneProps } from "../kit";

// A phone call late at night. The voice is drawn as a wave, and the copy and the
// real voice have exactly the same wave, so looking at it (or listening) can't
// settle anything. Calling the saved number does.

const T = { ring: 0, need: 5.2, isnt: 14.6, copy: 16.6, request: 21.4, signs: 24.6, hang: 28.8, dial: 30.2, room: 31, sleepy: 33.6, check: 37.2 };
const ROOM = { x: 1200, y: 200, w: 600, h: 520 };

/* ---- the voice ---- */
const BARS = 44;
const HEIGHTS = Array.from({ length: BARS }, (_, i) => {
  const word = Math.abs(Math.sin(i * 0.42 + 0.5)); // louder and softer, like words
  return 0.1 + 0.9 * word * (0.45 + 0.55 * random(`voice-${i}`));
});

/** One voice. Every wave in the story uses the same heights, so two of them match bar for bar. */
function Wave({ x, y, w, h, now, color = c.blue, opacity = 1, talk = 1 }: {
  x: number; y: number; w: number; h: number; now: number; color?: string; opacity?: number; talk?: number;
}) {
  const step = w / BARS;
  return (
    <g opacity={opacity}>
      {HEIGHTS.map((k, i) => {
        const tall = Math.max(5, h * k * talk * (0.82 + 0.18 * Math.sin(now * 6 + i * 0.9)));
        return <rect key={i} x={x + i * step + step * 0.22} y={y - tall / 2} width={step * 0.56} height={tall} rx={step * 0.28} fill={color} />;
      })}
    </g>
  );
}

/* ---- Vera and the phone ---- */
function Phone({ t, now }: { t: number; now: number }) {
  const show = ramp(t, 0, 0.5) * (1 - between(t, T.copy - 0.6, T.request + 0.4, 0.4)) * (1 - ramp(t, T.check - 0.1, T.check + 0.4));
  const ringing = 1 - ramp(t, 1.7, 1.9);
  const calling = ramp(t, T.dial + 0.9, T.dial + 1.1) * (1 - ramp(t, T.sleepy - 0.2, T.sleepy));
  const shake = Math.sin(now * 46) * 3 * Math.max(ringing, 0);
  const first = 1 - ramp(t, T.hang + 0.7, T.hang + 0.9);
  const list = between(t, T.hang + 1.2, T.dial + 0.9, 0.25);
  const second = ramp(t, T.dial + 1.1, T.dial + 1.4);
  const pressed = ramp(t, T.hang + 0.2, T.hang + 0.5);
  const picked = ramp(t, T.dial + 0.1, T.dial + 0.4);
  const middle = { position: "absolute", left: 0, right: 0, textAlign: "center" } as const;
  return (
    <div style={{ position: "absolute", left: 130 + shake, top: 120, width: 350, height: 690, boxSizing: "border-box", borderRadius: 46, border: `4px solid ${c.line2}`, background: c.bg2, opacity: show }}>
      <div style={{ position: "absolute", inset: 0, opacity: first }}>
        <div style={{ ...middle, top: 96, fontSize: 36, fontWeight: 600 }}>Unknown number</div>
        <div style={{ ...middle, top: 150, fontSize: 28, color: c.dim, opacity: ringing }}>11:48 at night</div>
        <div style={{ ...middle, top: 150, fontSize: 28, color: c.dim, opacity: ramp(t, 2.2, 2.5) }}>On the line</div>
      </div>
      <svg width={342} height={682} style={{ position: "absolute", inset: 0 }}>
        {/* rings that spread while the phone rings, either way */}
        {[0, 0.5].map((d) => {
          const k = (now * 0.8 + d) % 1;
          return <circle key={d} cx={171} cy={340} r={50 + k * 75} fill="none" stroke={second ? c.yellow : c.blue} strokeWidth={4} opacity={(1 - k) * Math.max(ringing, calling)} />;
        })}
        <g opacity={Math.max(first, second)}>
          <circle cx={171} cy={340} r={46} fill={c.bg3} stroke={second ? c.yellow : c.blue} strokeWidth={4} />
          {/* an unknown person, or the saved contact's initial */}
          <g opacity={first} fill={c.blue}><circle cx={171} cy={328} r={13} /><path d="M146 364a25 21 0 0 1 50 0z" /></g>
          <text x={171} y={355} textAnchor="middle" fontSize={44} fontWeight={600} fill={c.yellow} opacity={second}>E</text>
        </g>
        {/* the button that ends the call */}
        <g opacity={first * ramp(t, 2, 2.4)} transform={`translate(171 560) scale(${1 + pressed * 0.16})`}>
          <circle r={48} fill={pressed > 0.5 ? c.yellow : c.bg3} stroke={pressed > 0.5 ? c.yellow : c.line2} strokeWidth={4} />
          <path d="M-27 9v-7q27 -20 54 0v7q0 4 -5 3l-10 -3q-3 -1 -3 -5v-4q-9 -3 -18 0v4q0 4 -3 5l-10 3q-5 1 -5 -3z" fill={pressed > 0.5 ? c.onYellow : c.text} />
        </g>
      </svg>
      <div style={{ ...middle, top: 622, fontSize: 26, color: c.dim, opacity: first * ramp(t, 2, 2.4) }}>Hang up</div>
      <div style={{ position: "absolute", inset: 0, opacity: list }}>
        <div style={{ position: "absolute", left: 34, top: 90, fontSize: 30, color: c.dim }}>Saved numbers</div>
        {["Dr. Lane", "Ellie", "Library", "Neighbor Sam"].map((name, i) => {
          const on = name === "Ellie" && picked > 0.5;
          return <div key={name} style={{ position: "absolute", left: 22, right: 22, top: 150 + i * 100, height: 84, display: "flex", alignItems: "center", paddingLeft: 24, borderRadius: 14, fontSize: 36, background: on ? c.yellow : c.bg3, color: on ? c.onYellow : c.text, fontWeight: on ? 600 : 400 }}>{name}</div>;
        })}
      </div>
      <div style={{ position: "absolute", inset: 0, opacity: second }}>
        <div style={{ ...middle, top: 90, fontSize: 42, fontWeight: 600, color: c.yellow }}>Ellie</div>
        <div style={{ ...middle, top: 150, fontSize: 28, color: c.dim }}>Saved number</div>
        <div style={{ ...middle, top: 440, fontSize: 30, color: c.dim, opacity: calling }}>Calling</div>
        <div style={{ ...middle, top: 440, fontSize: 30, color: c.text, opacity: ramp(t, T.sleepy + 0.3, T.sleepy + 0.6) }}>Ellie answered</div>
      </div>
    </div>
  );
}

/** Vera in an armchair by the window, with the phone at one ear. */
function Vera({ t, now }: { t: number; now: number }) {
  const show = ramp(t, 0.2, 0.8) * (1 - ramp(t, T.copy - 0.6, T.copy - 0.2)) + between(t, T.hang, T.room, 0.4);
  const worried = ramp(t, T.need, T.need + 0.5) * (1 - ramp(t, T.hang - 0.5, T.hang));
  const up = ramp(t, 1.7, 2.4) * (1 - ramp(t, T.hang + 0.3, T.hang + 0.9)); // the phone at the ear
  const hand = { x: mix(1630, 1622, up), y: mix(640, 420, up) };
  return show > 0 && (
    <g opacity={show}>
      <rect x={1270} y={130} width={210} height={270} rx={8} fill={c.bg2} stroke={c.line2} strokeWidth={4} />
      <circle cx={1400} cy={215} r={34} fill={c.paper} />
      <path d="M1375 130v270M1270 265h210" stroke={c.line2} strokeWidth={4} />
      {[[1310, 180], [1330, 330], [1435, 340]].map(([x, y], i) => <circle key={x} cx={x} cy={y} r={4} fill={c.dim} opacity={0.5 + 0.5 * Math.sin(now * 2 + i * 2)} />)}
      {/* armchair */}
      <rect x={1400} y={330} width={320} height={430} rx={70} fill={c.bg3} stroke={c.line2} strokeWidth={4} />
      {/* body and head */}
      <path d="M1445 770V610q0 -100 115 -100t115 100v160z" fill={c.line2} />
      <circle cx={1560} cy={312} r={34} fill={c.dim} />
      <circle cx={1560} cy={412} r={84} fill={c.dim} />
      <ellipse cx={1560} cy={428} rx={66} ry={72} fill={c.paper} />
      <g stroke={c.bg} strokeWidth={4} fill="none" strokeLinecap="round">
        <circle cx={1533} cy={424} r={19} /><circle cx={1587} cy={424} r={19} /><path d="M1552 424h16" />
        <path d={`M1519 ${396 - worried * 1}l26 ${-worried * 9}M1601 ${396 - worried * 1}l-26 ${-worried * 9}`} />
        <path d={`M1542 470q18 ${mix(12, -12, worried)} 36 0`} />
      </g>
      <circle cx={1533} cy={425} r={5} fill={c.bg} /><circle cx={1587} cy={425} r={5} fill={c.bg} />
      {/* chair arms in front */}
      <rect x={1370} y={600} width={74} height={190} rx={32} fill={c.bg3} stroke={c.line2} strokeWidth={4} />
      <rect x={1676} y={600} width={74} height={190} rx={32} fill={c.bg3} stroke={c.line2} strokeWidth={4} />
      {/* arm and phone */}
      <path d={`M1655 620Q${mix(1665, 1712, up)} ${mix(660, 560, up)} ${hand.x + 14} ${hand.y + 30}`} stroke={c.line2} strokeWidth={42} strokeLinecap="round" fill="none" />
      <rect x={hand.x - 4} y={hand.y - 42} width={34} height={84} rx={8} fill={c.bg} stroke={c.blue} strokeWidth={4} />
      <circle cx={hand.x + 16} cy={hand.y + 26} r={20} fill={c.paper} />
    </g>
  );
}

/* ---- what the caller says ---- */
function Call({ t }: { t: number }) {
  const show = (1 - ramp(t, T.copy - 0.6, T.copy - 0.2)) + between(t, T.request, T.hang + 0.8, 0.4);
  const fake = ramp(t, T.isnt, T.isnt + 0.3);
  const k = (i: number) => ramp(t, T.signs + 0.1 + i * 0.85, T.signs + 0.6 + i * 0.85);
  const said = (top: number, from: number, text: React.ReactNode) => (
    <div style={{ position: "absolute", left: 0, top, opacity: ramp(t, from, from + 0.4), padding: "20px 28px", borderRadius: "22px 22px 22px 5px", background: c.bg2, border: `2px solid ${c.line2}`, fontSize: 36, lineHeight: 1.35, whiteSpace: "nowrap" }}>{text}</div>
  );
  return (
    <div style={{ position: "absolute", left: 560, top: 0, width: 640, opacity: Math.min(1, show) }}>
      <Label x={0} y={120} opacity={ramp(t, 2.2, 2.6) * (1 - ramp(t, T.isnt - 0.6, T.isnt - 0.3))}>Ellie's voice</Label>
      <div style={{ position: "absolute", left: 0, top: 116, fontSize: 32, fontWeight: 600, color: c.red, whiteSpace: "nowrap", opacity: fake }}>A copy of Ellie's voice</div>
      {said(400, 3, "“Grandma, I've had an accident!”")}
      {said(520, T.need + 1.8, <>“I need $3,000 in <Wrong k={k(2)}>gift cards</Wrong><br /><Wrong k={k(0)}>right now</Wrong>.”</>)}
      {said(690, T.need + 5, <>“Please <Wrong k={k(1)}>don't tell</Wrong> Mom and Dad.”</>)}
    </div>
  );
}

/** The request, sorted into the signs that it shows. */
function Signs({ t }: { t: number }) {
  const show = between(t, T.request + 0.3, T.hang, 0.4);
  return show > 0 && (
    <div style={{ position: "absolute", left: 1280, top: 200, width: 480, height: 500, boxSizing: "border-box", borderRadius: 18, background: c.bg2, border: `2px solid ${c.line2}`, opacity: show }}>
      <div style={{ position: "absolute", left: 40, top: 36, fontSize: 34, color: c.dim }}>Signs of a scam</div>
      {["Hurry", "Secrecy", "Gift cards"].map((name, i) => {
        const k = ramp(t, T.signs + 0.1 + i * 0.85, T.signs + 0.6 + i * 0.85);
        return (
          <div key={name} style={{ position: "absolute", left: 40, top: 120 + i * 118, display: "flex", alignItems: "center", gap: 26, fontSize: 44, fontWeight: 600 }}>
            <svg width={60} height={60}>
              <rect x={3} y={3} width={54} height={54} rx={12} fill={c.bg3} stroke={k > 0.5 ? c.red : c.line2} strokeWidth={4} />
              <path d="M16 31l10 10 19 -22" fill="none" stroke={c.red} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={45} strokeDashoffset={45 * (1 - k)} opacity={k > 0 ? 1 : 0} />
            </svg>
            <span style={{ opacity: k }}>{name}</span>
          </div>
        );
      })}
    </div>
  );
}

/* ---- two voices, side by side ---- */
function Compare({ t, now }: { t: number; now: number }) {
  const show = between(t, T.copy - 0.25, T.request + 0.05, 0.4);
  const over = ramp(t, T.copy + 2, T.copy + 3.1);
  const names = ramp(t, T.copy + 0.3, T.copy + 0.7) * (1 - ramp(t, T.copy + 1.7, T.copy + 2));
  const same = ramp(t, T.copy + 3.3, T.copy + 3.7);
  const left = mix(120, 570, over), right = mix(1020, 570, over);
  if (!show) return null;
  const color = same > 0.5 ? c.yellow : c.blue;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: show }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {[left, right].map((x, i) => <rect key={i} x={x} y={260} width={780} height={400} rx={24} fill={c.bg2} stroke={c.line2} strokeWidth={3} />)}
        {[left, right].map((x, i) => <Wave key={i} x={x + 50} y={460} w={680} h={290} now={now} color={color} />)}
      </svg>
      <Label x={120} y={200} opacity={names}><span style={{ fontSize: 34 }}>The voice on the phone</span></Label>
      <Label x={1020} y={200} opacity={names}><span style={{ fontSize: 34 }}>Ellie's real voice</span></Label>
      <div style={{ position: "absolute", left: 570, width: 780, top: 186, textAlign: "center", fontSize: 40, fontWeight: 600, color: c.yellow, opacity: same }}>They sound the same</div>
    </div>
  );
}

/* ---- Ellie's room ---- */
function Room({ t, now, ending }: SceneProps) {
  const show = ramp(t, T.room, T.room + 0.5);
  const awake = ramp(t, T.sleepy - 0.1, T.sleepy + 0.4);
  const ring = show * (1 - awake);
  const head = { x: 1365, y: 500 };
  const buzz = Math.sin(now * 46) * 2.5 * ring;
  const phone = { x: mix(1735, 1440, awake), y: mix(534, 510, awake) };
  return show > 0 && (
    <div style={{ position: "absolute", inset: 0, opacity: show }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <rect x={ROOM.x} y={ROOM.y} width={ROOM.w} height={ROOM.h} rx={24} fill={c.bg2} stroke={c.line2} strokeWidth={3} />
        {/* window */}
        <rect x={1500} y={240} width={170} height={170} rx={8} fill={c.bg} stroke={c.line2} strokeWidth={4} />
        <circle cx={1610} cy={300} r={25} fill={c.paper} />
        {[[1530, 275], [1550, 370], [1640, 375]].map(([x, y], i) => <circle key={x} cx={x} cy={y} r={4} fill={c.dim} opacity={0.5 + 0.5 * Math.sin(now * 2 + i * 2)} />)}
        {/* bed */}
        <rect x={1235} y={430} width={26} height={250} rx={10} fill={c.line2} />
        <rect x={1255} y={590} width={405} height={62} rx={10} fill={c.line} />
        <rect x={1634} y={550} width={22} height={130} rx={9} fill={c.line2} />
        <ellipse cx={1335} cy={562} rx={82} ry={38} fill={c.dim} />
        {/* Ellie */}
        <circle cx={head.x} cy={head.y - 2} r={60} fill={c.line2} />
        <circle cx={head.x - 50} cy={head.y + 36} r={25} fill={c.line2} />
        <ellipse cx={head.x + 6} cy={head.y + 10} rx={46} ry={48} fill={c.paper} />
        <g stroke={c.bg} strokeWidth={4} strokeLinecap="round" fill="none">
          {[-12, 26].map((dx) => (
            <g key={dx}>
              <path d={`M${head.x + dx - 9} ${head.y + 6}q9 ${mix(8, 0, awake)} 18 0`} />
              <path d={`M${head.x + dx - 4} ${head.y + 11}a5 5 0 0 0 9 0z`} fill={c.bg} strokeWidth={2} opacity={awake} />
            </g>
          ))}
          <path d={`M${head.x - 3} ${head.y + 34}q9 ${mix(2, 9, awake)} 18 0`} />
        </g>
        {/* blanket, breathing slowly */}
        <path d={`M1300 606Q1330 ${562 + Math.sin(now * 1.6) * 3} 1440 ${560 + Math.sin(now * 1.6) * 4}T1645 590V640H1300z`} fill={c.line2} stroke={c.blue} strokeWidth={3} strokeLinejoin="round" />
        {/* nightstand */}
        <rect x={1690} y={566} width={88} height={114} rx={8} fill={c.line} />
        <circle cx={1734} cy={606} r={5} fill={c.dim} />
        {/* the phone rings on the nightstand, and then is at Ellie's ear */}
        {[0, 0.5].map((d) => {
          const k = (now * 0.9 + d) % 1;
          return <circle key={d} cx={1735} cy={540} r={24 + k * 34} fill="none" stroke={c.yellow} strokeWidth={4} opacity={(1 - k) * ring} />;
        })}
        {awake > 0.5 && <path d={`M1470 590Q1490 560 ${phone.x + 8} ${phone.y + 24}`} stroke={c.blue} strokeWidth={26} strokeLinecap="round" fill="none" opacity={ramp(awake, 0.5, 1)} />}
        <g transform={`translate(${phone.x + buzz} ${phone.y}) rotate(${mix(90, 12, awake)})`}>
          <rect x={-15} y={-32} width={30} height={64} rx={7} fill={c.bg} stroke={c.yellow} strokeWidth={4} />
        </g>
        {/* the video ends on the real voice */}
        <Wave x={ROOM.x} y={790} w={ROOM.w} h={90} now={now} color={c.yellow} opacity={ending} />
      </svg>
      <Label x={ROOM.x} y={148} opacity={1 - ending}>Ellie's room</Label>
      <div style={{ position: "absolute", left: 1412, top: 412, fontSize: 30, color: c.dim, opacity: 1 - ramp(t, T.sleepy - 0.3, T.sleepy) }}>Zzz</div>
    </div>
  );
}

/** The second call goes out from Vera's own phone, to a number that only Ellie answers. */
function CallBack({ t, now }: { t: number; now: number }) {
  const line = ramp(t, T.dial + 0.9, T.dial + 1.9);
  const talk = ramp(t, T.sleepy, T.sleepy + 0.5);
  const out = 1 - ramp(t, T.check - 0.1, T.check + 0.3);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: out }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {line > 0 && <line x1={500} x2={mix(500, 1180, line)} y1={350} y2={350} stroke={c.yellow} strokeWidth={6} strokeDasharray="4 20" strokeLinecap="round" strokeDashoffset={-now * 60} opacity={1 - talk} />}
        <Wave x={550} y={350} w={580} h={190} now={now} color={c.yellow} opacity={talk} talk={talk} />
      </svg>
      <Label x={550} y={200} opacity={line}>Vera calls Ellie's saved number</Label>
      <div style={{ position: "absolute", right: 1920 - 1130, top: 500, opacity: ramp(t, T.sleepy + 0.5, T.sleepy + 0.9), padding: "22px 30px", borderRadius: "22px 22px 5px 22px", background: c.line, fontSize: 38, lineHeight: 1.35, whiteSpace: "nowrap" }}>
        “I'm fine, Grandma.<br />I'm in bed.”
      </div>
    </div>
  );
}

/** The call as it ends: the wave falls flat. */
function FirstWave({ t, now }: { t: number; now: number }) {
  const show = ramp(t, 2, 2.5) * (1 - ramp(t, T.copy - 0.6, T.copy - 0.2)) + between(t, T.request, T.dial + 0.5, 0.4);
  const talk = 1 - ramp(t, T.hang + 0.3, T.hang + 0.8);
  const color = t > T.request ? c.line2 : t > T.isnt ? c.red : c.blue;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Wave x={560} y={270} w={600} h={180} now={now} color={color} opacity={show} talk={talk} />
      </svg>
      <div style={{ position: "absolute", left: 560, width: 600, top: 330, textAlign: "center", fontSize: 38, color: c.dim, opacity: between(t, T.hang + 0.9, T.dial + 0.6, 0.3) }}>The first call is over</div>
    </>
  );
}

/** The same wave twice. Only the way it was reached is different. */
function Check({ t, now }: { t: number; now: number }) {
  const row = (y: number, from: number, who: string, verdict: string, good: boolean) => {
    const k = ramp(t, from, from + 0.5);
    return (
      <div style={{ position: "absolute", inset: 0, opacity: k }}>
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          <rect x={120} y={y} width={1010} height={270} rx={22} fill={c.bg2} stroke={good ? c.yellow : c.line2} strokeWidth={good ? 4 : 3} />
          <Wave x={160} y={y + 165} w={500} h={140} now={now} color={good ? c.yellow : c.blue} />
        </svg>
        <Label x={160} y={y + 28}><span style={{ fontSize: 30 }}>{who}</span></Label>
        <div style={{ position: "absolute", left: 710, top: y + 134, fontFamily: display, fontSize: 44, fontWeight: 600, whiteSpace: "nowrap", color: good ? c.yellow : c.text, opacity: ramp(t, from + 0.5, from + 0.9) }}>{verdict}</div>
      </div>
    );
  };
  return (
    <>
      {row(170, T.check + 0.4, "An unknown number called Vera", "It sounds like Ellie", false)}
      {row(480, T.check + 1.9, "Vera called Ellie's saved number", "It is Ellie", true)}
    </>
  );
}

export function Scene({ t, now, ending }: SceneProps) {
  return (
    <>
      <AbsoluteFill style={{ opacity: 1 - ending }}>
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}><Vera t={t} now={now} /></svg>
        <FirstWave t={t} now={now} />
        <Phone t={t} now={now} />
        <Call t={t} />
        <Signs t={t} />
        <Compare t={t} now={now} />
        <CallBack t={t} now={now} />
        <Check t={t} now={now} />
      </AbsoluteFill>
      <Room t={t} now={now} ending={ending} />
    </>
  );
}
