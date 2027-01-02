import { AbsoluteFill } from "remotion";
import { between, c, display, Dots, Label, mix, ramp, type SceneProps } from "../kit";

// One long paper chat moves up behind a window of fixed size. The model can
// read only what is in the window. The first message slides out at the top, and
// writing it again at the bottom puts it back in view.

const T = { first: 4, later: 9, print: 12, window: 14, grow: 19.5, apps: 24.5, again: 30.5, back: 34.5 };
const ROW = 128;
const VIEW = { x: 1030, y: 280, w: 680, h: ROW * 4 };
/** The window with its frame and shutters. */
const OUTER = { x: 946, w: 848 };

const CHAT: { who: string; text: string }[] = [
  { who: "Lena", text: "Theo is blind, so every book needs an audio version." },
  { who: "App", text: "Of course. I'll look for audio books." },
  { who: "Lena", text: "We meet on the first Thursday." },
  { who: "App", text: "Shall I plan six months?" },
  { who: "Lena", text: "Yes, and nothing over 400 pages." },
  { who: "App", text: "Here are six ideas for the spring." },
  { who: "Lena", text: "We all loved the mystery in March!" },
  { who: "App", text: "Then try another one in May." },
  { who: "Lena", text: "Who could bring snacks?" },
  { who: "App", text: "You could take turns each month." },
  { who: "Lena", text: "What should we read next?" },
  { who: "App", text: "How about “The Harbor Light”?" },
  { who: "Lena", text: "Remember, every book needs an audio version." },
  { who: "App", text: "Then try “Salt and Stars”. It has an audio version." },
];
const PRINT = 11, RULE = 12, AUDIO = 13;

/** How many messages have been written. It runs back to the start once, to show how the chat grew. */
function written(t: number) {
  const start = ramp(t, T.first + 0.2, T.first + 0.8) + ramp(t, T.first + 2.6, T.first + 3.2);
  const weeks = ramp(t, T.later, T.later + 2.2) * 9 + ramp(t, T.print - 0.4, T.print);
  const rewind = ramp(t, T.window + 2.2, T.window + 4) * 8;
  const grow = ramp(t, T.grow + 0.3, T.grow + 4.3) * 8;
  return start + weeks - rewind + grow + ramp(t, T.again + 1.6, T.again + 2.3) + ramp(t, T.back + 1.2, T.back + 1.9);
}

/** The messages, measured from the top of the window. */
function Rows({ t, ending, above }: { t: number; ending: number; above?: boolean }) {
  const n = written(t);
  const shift = Math.max(0, n - 4) * ROW;
  // At the end the words go first, and then plain lines take their place.
  const words = 1 - ramp(ending, 0, 0.45);
  const bars = ramp(ending, 0.55, 1);
  return (
    <>
      {CHAT.map((m, i) => {
        const y = i * ROW - shift;
        // Nothing is drawn near the top of the screen.
        const room = above ? Math.max(0, Math.min(1, (y + VIEW.y - 30) / 80)) : 1;
        const opacity = Math.max(0, Math.min(1, n - i)) * room;
        if (opacity <= 0 || (above ? y >= 0 : y <= -ROW)) return null;
        const key = i === 0 || i === RULE;
        const lit = i === 0 ? between(t, T.first + 0.9, T.later + 0.5) + ramp(t, T.window + 3.6, T.window + 4.2) : i === RULE ? 1 : 0;
        const bad = i === PRINT ? between(t, T.print + 0.2, T.window + 0.5, 0.4) : 0;
        return (
          <div key={i} style={{ position: "absolute", left: 0, top: y, width: VIEW.w, height: ROW, boxSizing: "border-box", opacity, background: c.paper, color: c.bg, borderBottom: "2px solid #c3cde6", padding: "10px 30px" }}>
            {key && <div style={{ position: "absolute", inset: 0, background: c.yellow, opacity: lit }} />}
            <div style={{ position: "relative", opacity: words }}>
              <div style={{ fontSize: 24, color: lit > 0.5 ? c.bg : c.paperDim }}>{m.who}</div>
              <div style={{ fontSize: 31, lineHeight: 1.15, fontWeight: key ? 600 : 400 }}>{m.text}</div>
            </div>
            {bad > 0 && <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 12, background: "#b3312b", opacity: bad }} />}
            {/* lines instead of words in the small picture at the end */}
            {[0.78, 0.5].map((w, k) => (
              <div key={w} style={{ position: "absolute", left: 40, top: 36 + k * 36, width: w * 600, height: 14, borderRadius: 7, background: i === RULE ? c.bg : c.paperDim, opacity: bars * 0.6 }} />
            ))}
          </div>
        );
      })}
    </>
  );
}

/** The paper: bright inside the window, and dim once it has slid out at the top. */
function Strip({ t, now, ending }: SceneProps) {
  const framed = ramp(t, T.window, T.window + 0.8);
  const box = { position: "absolute", left: VIEW.x, width: VIEW.w, overflow: "hidden" } as const;
  return (
    <>
      <div style={{ ...box, top: 0, height: VIEW.y, opacity: mix(0.7, 0.4, framed) * (1 - ending) }}>
        <div style={{ position: "absolute", left: 0, top: VIEW.y }}><Rows t={t} ending={ending} above /></div>
      </div>
      <div style={{ ...box, top: VIEW.y, height: VIEW.h, background: c.paper, opacity: ramp(t, 0.2, 0.8) }}>
        <div style={{ position: "absolute", left: 30, top: 10, fontSize: 24, color: c.paperDim, opacity: between(t, 1, T.first + 0.3, 0.3) }}>Lena<Dots now={now} /></div>
        <Rows t={t} ending={ending} />
      </div>
    </>
  );
}

/** The frame never changes size. Only the paper behind it moves. */
function Frame({ t, ending }: { t: number; ending: number }) {
  const k = ramp(t, T.window, T.window + 0.9);
  const top = VIEW.y - 24;
  const high = VIEW.h + 48;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: k }}>
      {/* shutters that swing open */}
      {[VIEW.x - 24, VIEW.x + VIEW.w + 24].map((x, side) => (
        <g key={x} transform={`translate(${x} ${top}) scale(${(side ? 1 : -1) * k} 1)`}>
          <rect width={60} height={high} fill={c.line2} />
          {Array.from({ length: 17 }, (_, i) => <rect key={i} x={11} y={18 + i * 31} width={38} height={18} fill={c.line} />)}
        </g>
      ))}
      <rect x={VIEW.x - 12} y={VIEW.y - 12} width={VIEW.w + 24} height={VIEW.h + 24} fill="none" stroke={c.blue} strokeWidth={24} />
      <rect x={VIEW.x - 44} y={VIEW.y + VIEW.h + 20} width={VIEW.w + 88} height={22} fill={c.blue} />
      {/* its size, marked at the side */}
      <g stroke={c.dim} strokeWidth={4} strokeLinecap="round" opacity={between(t, T.window + 1.4, T.again, 0.5) * (1 - ending)}>
        <path d={`M906 ${VIEW.y}H926M916 ${VIEW.y}V${VIEW.y + VIEW.h}M906 ${VIEW.y + VIEW.h}H926`} fill="none" />
      </g>
    </svg>
  );
}

/* ---- Theo and the book that the app suggests ---- */
function Book({ x, y, title, color, opacity, children }: { x: number; y: number; title: string[]; color: string; opacity: number; children?: React.ReactNode }) {
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <path d="M12 0H190V270H12Q0 270 0 258V12Q0 0 12 0Z" fill={color} />
      <rect x={18} width={5} height={270} fill={c.bg} opacity={0.45} />
      {title.map((line, i) => <text key={line} x={106} y={66 + i * 42} textAnchor="middle" fontFamily={display} fontSize={36} fontWeight={600} fill={c.text}>{line}</text>)}
      {children}
    </g>
  );
}

const Headphones = ({ color }: { color: string }) => (
  <g>
    <path d="M-62 0V-10A62 62 0 0 1 62 -10V0" fill="none" stroke={color} strokeWidth={12} strokeLinecap="round" />
    {[-62, 62].map((x) => <rect key={x} x={x - 14} y={-8} width={28} height={48} rx={12} fill={color} />)}
  </g>
);

function Theo({ t, now }: { t: number; now: number }) {
  const show = ramp(t, 0.2, 0.8) * (1 - ramp(t, T.window, T.window + 0.5)) + ramp(t, T.again + 0.1, T.again + 0.6);
  const print = ramp(t, T.print - 0.1, T.print + 0.4) * (1 - ramp(t, T.window, T.window + 0.5)) + between(t, T.again + 0.1, T.back + 1.2);
  const audio = ramp(t, T.back + 1.9, T.back + 2.5);
  const nod = Math.sin(now * 3) * 2 * audio;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      <g opacity={show}>
        <g transform="translate(270 470)">
          <path d="M-120 320V190Q-120 96 0 96Q120 96 120 190V320Z" fill={c.line2} />
          <g transform={`rotate(${nod} 0 90) translate(0 20)`}>
            <circle r={58} fill={c.dim} />
            <Headphones color={audio > 0.5 ? c.yellow : c.text} />
          </g>
          <text x={0} y={250} textAnchor="middle" fontSize={34} fontWeight={600} fill={c.text}>Theo</text>
        </g>
        {/* sound reaches him only when there is something to hear */}
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M${372 + i * 34} ${478 - i * 14}q${16 + i * 4} ${26 + i * 14} 0 ${52 + i * 28}`} fill="none" stroke={c.yellow} strokeWidth={6} strokeLinecap="round" opacity={audio * (0.4 + 0.6 * Math.max(0, Math.sin(now * 5 + i)))} />
        ))}
      </g>
      {/* the rest of the book club */}
      {["Nora", "Ivan"].map((name, i) => (
        <g key={name} transform={`translate(${530 + i * 230} 502) scale(.9)`} opacity={between(t, 0.5 + i * 0.3, T.later + 0.4)}>
          <path d="M-110 320V190Q-110 96 0 96Q110 96 110 190V320Z" fill={c.line} />
          <circle r={56} cy={20} fill={c.line2} />
          <text x={0} y={250} textAnchor="middle" fontSize={36} fill={c.dim}>{name}</text>
        </g>
      ))}
      <Book x={540} y={mix(480, 450, print)} title={["The", "Harbor", "Light"]} color={c.line} opacity={print} />
      <text x={635} y={766} textAnchor="middle" fontSize={34} fontWeight={600} fill={c.red} opacity={print}>Only in print</text>
      <Book x={540} y={mix(480, 450, audio)} title={["Salt and", "Stars"]} color={c.line} opacity={audio}>
        <g transform="translate(106 200) scale(.7)"><Headphones color={c.yellow} /></g>
      </Book>
      <text x={635} y={766} textAnchor="middle" fontSize={34} fontWeight={600} fill={c.yellow} opacity={audio}>Audio version</text>
    </svg>
  );
}

const Big = ({ opacity, children }: { opacity: number; children: React.ReactNode }) => (
  <div style={{ position: "absolute", left: 120, top: 330, width: 720, opacity, fontFamily: display, fontSize: 64, lineHeight: 1.2, fontWeight: 500, textWrap: "balance" } as React.CSSProperties}>{children}</div>
);

/** What an app may do with the messages that no longer fit. */
function Apps({ t }: { t: number }) {
  const out = 1 - ramp(t, T.again - 0.4, T.again);
  const drop = ramp(t, T.apps + 0.3, T.apps + 0.8) * out;
  const shorten = ramp(t, T.apps + 2.5, T.apps + 3) * out;
  const fallen = ramp(t, T.apps + 1.5, T.apps + 2.3);
  const lost = ramp(t, T.apps + 4.2, T.apps + 4.7) * out;
  const slip = { position: "absolute", left: 120, width: 700, boxSizing: "border-box", borderRadius: 8, background: c.paper, color: c.bg, padding: "20px 28px", fontSize: 32, lineHeight: 1.3 } as const;
  return (
    <>
      <Label x={120} y={236} opacity={drop}>Some apps drop old messages</Label>
      <div style={{ position: "absolute", left: 120, top: 284, width: 700, height: 124, boxSizing: "border-box", borderRadius: 8, border: `3px dashed ${c.line2}`, opacity: drop }} />
      <div style={{ ...slip, top: 284, opacity: drop * (1 - fallen), transform: `translateY(${fallen * 90}px) rotate(${fallen * 4}deg)` }}>Theo is blind, so every book needs an audio version.</div>
      <Label x={120} y={476} opacity={shorten}>Some apps shorten them</Label>
      <div style={{ ...slip, top: 524, opacity: shorten }}>Summary: Lena is choosing books for a club.</div>
      <div style={{ position: "absolute", left: 120, top: 640, fontSize: 36, color: c.red, opacity: lost }}>Nothing about Theo</div>
    </>
  );
}

export function Scene({ t, now, ending }: SceneProps) {
  const scale = mix(1, 600 / OUTER.w, ending);
  return (
    <>
      <AbsoluteFill style={{ transformOrigin: "0 0", transform: `translate(${mix(0, 1200 - OUTER.x * scale, ending)}px, ${mix(0, 130, ending)}px) scale(${scale})` }}>
        <Strip t={t} now={now} ending={ending} />
        <Frame t={t} ending={ending} />
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: 1 - ending }}>
        <Label x={120} y={236} opacity={between(t, 0.4, T.later + 0.3, 0.4)}>Week one</Label>
        <Label x={120} y={236} opacity={between(t, T.later + 0.7, T.window, 0.4)}>Week eight</Label>
        <Label x={VIEW.x} y={236} opacity={between(t, 0.4, T.later, 0.4)}>Lena's chat with the app</Label>
        <Theo t={t} now={now} />
        <Big opacity={between(t, T.window + 0.7, T.grow, 0.4)}>The model can read only what's in the window.</Big>
        <Big opacity={between(t, T.grow + 0.3, T.apps, 0.4)}>The chat gets longer. The window doesn't.</Big>
        <Apps t={t} />
      </AbsoluteFill>
    </>
  );
}
