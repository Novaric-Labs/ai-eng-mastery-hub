import { useEffect, useState } from "react";
import { AbsoluteFill, Audio, cancelRender, continueRender, delayRender, Easing, interpolate, random, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { NovaMark } from "../NovaMark";
import { silentCues, storyTime, type Voice } from "./timing";
import jost from "./fonts/jost.woff2";
import atkinson from "./fonts/atkinson.woff2";

// Sample of the redesigned RAG preface. One continuous picture: a chat,
// what the model is given, and the document library drawn as a star chart.
// Yellow marks the one thing that matters; pale blue is structure.

const c = {
  bg: "#101b3b", bg2: "#162449", bg3: "#1e2e59", line: "#293a69", line2: "#40528a",
  text: "#f2f5fc", dim: "#a9b6d8", yellow: "#ffd05a", onYellow: "#101b3b", blue: "#a9c1ff", green: "#63d3a4", red: "#ff8580",
};
const display = "Jost Sample";
const body = "Atkinson Sample";

const fontsReady = Promise.all([
  new FontFace(display, `url(${jost})`, { weight: "100 900" }).load(),
  new FontFace(body, `url(${atkinson})`, { weight: "200 800" }).load(),
]).then((loaded) => loaded.forEach((f) => (document.fonts as unknown as Set<FontFace>).add(f)));

/** Registered from the component: a wait that starts while the page is still loading is forgotten. */
function useFonts() {
  const [wait] = useState(() => delayRender("fonts"));
  useEffect(() => {
    fontsReady.then(() => continueRender(wait), cancelRender);
  }, [wait]);
}

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const inOut = Easing.inOut(Easing.cubic);
/** 0 before `a`, 1 after `b`, eased between. */
const ramp = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: inOut });
const between = (t: number, a: number, b: number, fade = 0.5) => ramp(t, a, a + fade) * (1 - ramp(t, b - fade, b));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

/* ---- when things happen, in seconds ---- */
const T = { move: 9.6, flood: 16, drain: 21.4, search: 23.4, fetch: 29.2, answer: 34, title: 40.2 };

/** First and last spoken line that each caption covers, and its words. */
const CAPTIONS: [number, number, string][] = [
  [0, 1, "Your support bot gets a simple question, and it answers right away."],
  [2, 2, "It sounds confident, but your policy says 30 days."],
  [3, 4, "The model has never seen your policy. It only knows its training and what is in the prompt."],
  [5, 6, "Sending every document is slow and expensive, and the one line you need gets buried."],
  [7, 7, "Search first, and pull out just the passages that match the question."],
  [8, 8, "Only the best passages make it into the prompt."],
  [9, 10, "Now the bot gets it right, and the shopper can see where the answer came from."],
];

/* ---- the library ---- */
const HUB = { x: 1555, y: 470 };
const BOX = { x: 730, y: 236, w: 470, h: 480 };
const MATCHES = [
  { x: 1440, y: 300, name: "Returns policy", label: -66 },
  { x: 1690, y: 400, name: "Refund times", label: -66 },
  { x: 1455, y: 660, name: "Item condition", label: 32 },
];
const DOCS = (() => {
  const out = MATCHES.map((m) => ({ x: m.x, y: m.y }));
  for (let i = 0; out.length < 38 && i < 4000; i++) {
    const a = random(`a${i}`) * Math.PI * 2;
    const r = Math.sqrt(random(`r${i}`)) * 300;
    const p = { x: HUB.x + Math.cos(a) * r * 0.9, y: HUB.y + Math.sin(a) * r };
    const nearLabel = MATCHES.some((m) => Math.abs(p.x - m.x) < 110 && p.y > m.y - 92 && p.y < m.y + 84);
    const nearHub = Math.hypot(p.x - HUB.x, p.y - HUB.y) < 62;
    if (!nearLabel && !nearHub && out.every((q) => Math.hypot(p.x - q.x, p.y - q.y) > 58)) out.push(p);
  }
  return out;
})();

function Page({ x, y, rot = 0, scale = 1, opacity = 1, color = c.dim, fill = c.bg3 }: {
  x: number; y: number; rot?: number; scale?: number; opacity?: number; color?: string; fill?: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`} opacity={opacity}>
      <rect x={-17} y={-22} width={34} height={44} rx={4} fill={fill} stroke={color} strokeWidth={2} />
      {[-10, -1, 8].map((ly, i) => (
        <line key={ly} x1={-9} x2={i === 2 ? 3 : 9} y1={ly} y2={ly} stroke={color} strokeWidth={2.5} strokeLinecap="round" />
      ))}
    </g>
  );
}

function Label({ x, y, opacity, children }: { x: number; y: number; opacity: number; children: string }) {
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity, color: c.dim, fontSize: 27, whiteSpace: "nowrap" }}>{children}</div>
  );
}

function Bubble({ y, mine, opacity, shift = 0, children }: {
  y: number; mine?: boolean; opacity: number; shift?: number; children: React.ReactNode;
}) {
  return (
    <div
      style={{
        position: "absolute", top: y + shift, [mine ? "right" : "left"]: 0, maxWidth: 470, opacity,
        padding: "20px 26px", borderRadius: 22, [mine ? "borderBottomRightRadius" : "borderBottomLeftRadius"]: 5,
        background: mine ? c.line : c.bg2, border: `2px solid ${mine ? c.line : c.line2}`,
        color: c.text, fontSize: 32, lineHeight: 1.3,
      }}
    >
      {children}
    </div>
  );
}

function Chat({ t, now }: { t: number; now: number }) {
  const moved = ramp(t, T.move, T.move + 1.3);
  const first = ramp(t, 3.5, 3.9) * (1 - ramp(t, T.answer, T.answer + 0.4));
  const typing = between(t, 2.1, 3.75, 0.25) + between(t, T.answer + 0.3, T.answer + 1.55, 0.25);
  const second = ramp(t, T.answer + 1.3, T.answer + 1.7);
  const wrong = ramp(t, 6.4, 7);
  return (
    <div
      style={{
        position: "absolute", left: 120, top: 236, width: 520, height: 480, transformOrigin: "0 0",
        transform: `translate(${mix(400, 0, moved)}px, ${mix(-70, 0, moved)}px) scale(${mix(1.3, 1, moved)})`,
      }}
    >
      <Label x={0} y={-50} opacity={ramp(t, 0.3, 0.8)}>Support chat</Label>
      <Bubble y={10} mine opacity={ramp(t, 0.8, 1.3)} shift={(1 - ramp(t, 0.8, 1.3)) * 16}>
        How long do I have to return a jacket?
      </Bubble>
      <Bubble y={154} opacity={Math.min(1, typing)}>
        <span style={{ display: "flex", gap: 10, padding: "13px 4px" }}>
          {[0, 1, 2].map((i) => (
            <span key={i} style={{ width: 13, height: 13, borderRadius: 9, background: c.dim, opacity: 0.35 + 0.65 * Math.max(0, Math.sin(now * 7 - i)) }} />
          ))}
        </span>
      </Bubble>
      <Bubble y={154} opacity={first}>
        You have{" "}
        <span style={{ position: "relative", whiteSpace: "nowrap" }}>
          14 days
          <span style={{ position: "absolute", left: 0, bottom: -4, height: 4, borderRadius: 2, width: `${wrong * 100}%`, background: c.red }} />
        </span>
        .
      </Bubble>
      <Bubble y={154} opacity={second} shift={(1 - second) * 14}>
        You have <b style={{ color: c.yellow }}>30 days</b>.
        <span style={{ display: "block", marginTop: 12, paddingTop: 12, borderTop: `2px solid ${c.line2}`, fontSize: 26, whiteSpace: "nowrap", color: c.blue, opacity: ramp(t, T.answer + 1.9, T.answer + 2.4) }}>
          Source: Returns policy, section 2
        </span>
      </Bubble>
    </div>
  );
}

/** The policy, first held up beside the wrong answer, then filed in the library. */
function PolicySlip({ t }: { t: number }) {
  const file = ramp(t, T.move, T.move + 1.3);
  const opacity = ramp(t, 5, 5.5) * (1 - ramp(t, T.move + 0.9, T.move + 1.35));
  if (!opacity) return null;
  const scale = mix(1, 0.07, file);
  return (
    <div
      style={{
        position: "absolute", left: mix(520, MATCHES[0].x - 24, file), top: mix(620, MATCHES[0].y - 8, file), width: 800,
        transform: `translateY(${(1 - ramp(t, 5, 5.5)) * 24}px) scale(${scale})`, transformOrigin: "0 0", opacity,
        background: c.text, color: c.bg, borderRadius: 12, padding: "26px 34px 30px",
      }}
    >
      <div style={{ fontSize: 27, color: "#4a5a86" }}>Returns policy, section 2</div>
      <div style={{ marginTop: 8, fontSize: 38, lineHeight: 1.3 }}>
        Clothing can be returned within{" "}
        <b style={{ whiteSpace: "nowrap", background: `linear-gradient(${c.yellow}, ${c.yellow}) no-repeat 0 0 / ${ramp(t, 6.4, 7) * 100}% 100%`, padding: "0 6px", margin: "0 -6px" }}>30 days</b>.
      </div>
    </div>
  );
}

const PASSAGES = ["Clothing can be returned within 30 days.", "Refunds take five days.", "Items must be unworn."];

function Prompt({ t }: { t: number }) {
  const show = ramp(t, T.move + 0.7, T.move + 1.6);
  const flooded = ramp(t, T.flood + 0.4, T.flood + 2.8) * (1 - ramp(t, T.drain, T.drain + 1.3));
  const fetched = ramp(t, T.fetch + 1, T.fetch + 2);
  const load = 0.03 + flooded * 0.97 + fetched * 0.07;
  return (
    <div style={{ position: "absolute", left: BOX.x, top: BOX.y, width: BOX.w, height: BOX.h, opacity: show }}>
      <Label x={0} y={-50} opacity={1}>What the model is given</Label>
      <div style={{ position: "absolute", inset: 0, borderRadius: 16, background: c.bg2, border: `2px solid ${flooded > 0.9 ? c.red : c.line2}` }} />
      <div style={{ position: "absolute", left: 28, right: 28, top: 26, color: c.text, fontSize: 30, lineHeight: 1.3, textWrap: "balance" } as React.CSSProperties}>
        <span style={{ display: "block", color: c.dim, fontSize: 25, marginBottom: 4 }}>Question</span>
        How long do I have to return a jacket?
      </div>
      {PASSAGES.map((p, i) => {
        const on = ramp(t, T.fetch + 1 + i * 0.25, T.fetch + 1.6 + i * 0.25);
        return (
          <div
            key={p}
            style={{
              position: "absolute", left: 24, right: 24, top: [166, 292, 374][i], opacity: on, boxSizing: "border-box",
              padding: i ? "16px 20px" : "18px 20px", borderRadius: 10, fontSize: i ? 27 : 30, lineHeight: 1.25,
              background: i ? c.bg3 : c.yellow, color: i ? c.blue : c.onYellow, fontWeight: i ? 400 : 600,
            }}
          >
            {p}
          </div>
        );
      })}
      <div style={{ position: "absolute", top: BOX.h + 24, left: 0, right: 0 }}>
        <div style={{ height: 12, borderRadius: 6, background: c.bg3, overflow: "hidden" }}>
          <div style={{ width: `${load * 100}%`, height: "100%", borderRadius: 6, background: flooded > 0.6 ? c.red : c.blue }} />
        </div>
        <div style={{ marginTop: 10, color: c.dim, fontSize: 25 }}>How much the model has to read</div>
      </div>
    </div>
  );
}

function Library({ t, now }: { t: number; now: number }) {
  const show = ramp(t, T.move + 0.6, T.move + 1.8);
  const found = ramp(t, T.search + 2.4, T.search + 3.2);
  const ring = interpolate(t, [T.search + 1.1, T.search + 3.3], [0, 360], clamp);
  const ask = ramp(t, T.search, T.search + 1.1);
  const ending = ramp(t, T.title - 0.3, T.title + 0.5);
  return (
    <>
      <Label x={1290} y={BOX.y - 50 - 66} opacity={show * (1 - ending)}>Your documents</Label>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {/* the chart: rings and hour marks */}
        <g opacity={show * (1 - ending * 0.5)} stroke={c.line} fill="none" strokeWidth={2}>
          {[120, 220, 320].map((r) => <circle key={r} cx={HUB.x} cy={HUB.y} r={r} />)}
          <g transform={`rotate(${now * 0.8} ${HUB.x} ${HUB.y})`}>
            {Array.from({ length: 24 }, (_, i) => (
              <line key={i} x1={HUB.x} x2={HUB.x} y1={HUB.y - 320} y2={HUB.y - (i % 6 ? 310 : 298)} transform={`rotate(${i * 15} ${HUB.x} ${HUB.y})`} />
            ))}
          </g>
        </g>
        {ring > 0 && ring < 360 && (
          <circle cx={HUB.x} cy={HUB.y} r={ring} fill="none" stroke={c.yellow} strokeWidth={4} opacity={1 - ring / 360} />
        )}
        {MATCHES.map((m, i) => {
          const k = ramp(t, T.search + 2.2 + i * 0.25, T.search + 2.9 + i * 0.25);
          return k > 0 && (
            <line key={i} x1={HUB.x} y1={HUB.y} x2={mix(HUB.x, m.x, k)} y2={mix(HUB.y, m.y, k)}
              stroke={i ? c.blue : c.yellow} strokeWidth={i ? 2.5 : 4} />
          );
        })}
        {DOCS.map((d, i) => {
          const isMatch = i < 3;
          const jump = random(`j${i}`) * 1.3;
          const inBox = ramp(t, T.flood + jump, T.flood + 1.5 + jump) * (1 - ramp(t, T.drain + jump * 0.4, T.drain + 1.1 + jump * 0.4));
          const tx = BOX.x + 20 + random(`x${i}`) * (BOX.w - 40);
          const ty = BOX.y + 40 + random(`y${i}`) * (BOX.h - 60);
          const send = isMatch ? ramp(t, T.fetch + i * 0.25, T.fetch + 1.2 + i * 0.25) : 0;
          const bx = mix(d.x, tx, inBox), by = mix(d.y, ty, inBox) - Math.sin(inBox * Math.PI) * 60;
          const lit = isMatch ? found : 0;
          const base = isMatch ? 1 : 1 - found * 0.72;
          const arrive = i ? 1 : ramp(t, T.move + 1, T.move + 1.4);
          const color = lit > 0.5 ? (i ? c.blue : c.yellow) : c.dim;
          return (
            <g key={i}>
              <Page x={bx} y={by} rot={inBox * (random(`q${i}`) * 50 - 25)} scale={(1 + inBox * 0.9) * (1 + lit * 0.25)}
                opacity={show * base * arrive * (1 - ending * (isMatch ? 0 : 0.3))} color={color} fill={lit > 0.5 && !i ? "#4a4630" : c.bg3} />
              {send > 0 && send < 1 && (
                <Page x={mix(d.x, BOX.x + BOX.w / 2, send)} y={mix(d.y, BOX.y + [225, 325, 410][i], send) - Math.sin(send * Math.PI) * 50}
                  scale={1.25} color={i ? c.blue : c.yellow} fill={i ? c.bg3 : "#4a4630"} />
              )}
            </g>
          );
        })}
        {/* the question, as the star everything is measured from */}
        <g transform={`translate(${mix(BOX.x + BOX.w - 60, HUB.x, ask)} ${mix(BOX.y + 60, HUB.y, ask) - Math.sin(ask * Math.PI) * 70}) scale(${2.1 * ramp(t, T.search, T.search + 0.3)})`}>
          <path transform="translate(-12 -12)" fill={c.yellow}
            d="M12 1.5C12.9 8 16 11.1 22.5 12C16 12.9 12.9 16 12 22.5C11.1 16 8 12.9 1.5 12C8 11.1 11.1 8 12 1.5Z" />
        </g>
      </svg>
      {MATCHES.map((m, i) => (
        <div key={m.name} style={{ position: "absolute", left: m.x - 130, width: 260, top: m.y + m.label, textAlign: "center", fontSize: 25, color: i ? c.blue : c.yellow, fontWeight: i ? 400 : 600, opacity: ramp(t, T.search + 2.9 + i * 0.25, T.search + 3.4 + i * 0.25) * (1 - ending) }}>
          {m.name}
        </div>
      ))}
    </>
  );
}

/** `at` shows one fixed moment, in seconds. */
export const RagPreface: React.FC<{ at?: number; voice?: Voice }> = ({ at, voice }) => {
  useFonts();
  const { fps } = useVideoConfig();
  const frame = useCurrentFrame();
  const now = at ?? frame / fps;
  const cues = voice?.cues ?? silentCues;
  const t = storyTime(now, cues);
  const ending = ramp(t, T.title - 0.3, T.title + 0.5);
  const title = ramp(t, T.title + 0.4, T.title + 1.2);
  return (
    <AbsoluteFill style={{ background: c.bg, fontFamily: body, color: c.text }}>
      <Library t={t} now={now} />
      <AbsoluteFill style={{ opacity: 1 - ending }}>
        <Prompt t={t} />
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: between(t, T.flood, T.drain + 1.7, 0.3) || between(t, T.fetch, T.fetch + 1.9, 0.1) ? 1 : 0 }}>
        <Overlay t={t} now={now} />
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: 1 - ending }}>
        <Chat t={t} now={now} />
        <PolicySlip t={t} />
      </AbsoluteFill>

      {voice && cues.map((cue, i) => {
        const frames = Math.max(1, Math.round((cue.to - cue.from) * fps));
        const first = Math.round(cue.from * fps);
        return (
          <Sequence key={i} from={Math.round(cue.start * fps)} durationInFrames={frames} layout="none">
            <Audio src={staticFile(voice.audioSrc)} startFrom={first} endAt={first + frames} />
          </Sequence>
        );
      })}

      {CAPTIONS.map(([first, last, text]) => {
        const a = cues[first].start + 0.1;
        const o = between(now, a, cues[last].start + cues[last].length, 0.4);
        return o > 0 && (
          <div key={a} style={{ position: "absolute", left: 120, right: 120, top: 876, maxWidth: 1500, opacity: o, fontFamily: display, fontSize: 50, lineHeight: 1.25, fontWeight: 500, textWrap: "balance" } as React.CSSProperties}>
            {text}
          </div>
        );
      })}

      <div style={{ position: "absolute", left: 120, top: 330, width: 1060, opacity: title, transform: `translateY(${(1 - title) * 20}px)` }}>
        <div style={{ fontFamily: display, fontSize: 104, lineHeight: 1.06, fontWeight: 600, letterSpacing: "-0.015em" }}>Retrieval-augmented generation</div>
        <div style={{ marginTop: 34, fontSize: 42, lineHeight: 1.4, color: "#cdd6ed", textWrap: "balance", opacity: ramp(t, T.title + 1.2, T.title + 1.9) } as React.CSSProperties}>
          Find the right passages first. Then let the model answer from them.
        </div>
        <div style={{ marginTop: 64, display: "flex", alignItems: "center", gap: 14, fontFamily: display, fontSize: 34, fontWeight: 500, opacity: ramp(t, T.title + 1.9, T.title + 2.5) }}>
          <span style={{ color: c.yellow, display: "flex" }}><NovaMark size={40} /></span>Novacademy
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** The pages again, drawn over the prompt while they travel into it. */
function Overlay({ t, now }: { t: number; now: number }) {
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1245, height: 860, overflow: "hidden" }}>
      <Library t={t} now={now} />
    </div>
  );
}
