import { type ReactNode, useEffect, useState } from "react";
import { AbsoluteFill, Audio, cancelRender, continueRender, delayRender, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { NovaMark } from "../NovaMark";
import { silentCues, storyTime, type Script, type Voice } from "./timing";
import jost from "./fonts/jost.woff2";
import atkinson from "./fonts/atkinson.woff2";

// Shared parts for the animated prefaces. Each story is one continuous picture.
// Yellow marks the one thing that matters, pale blue is structure, and red means
// something is wrong.

export const c = {
  bg: "#101b3b", bg2: "#162449", bg3: "#1e2e59", line: "#293a69", line2: "#40528a",
  text: "#f2f5fc", dim: "#a9b6d8", yellow: "#ffd05a", yellowFill: "#4a4630", onYellow: "#101b3b", blue: "#a9c1ff", red: "#ff8580",
  paper: "#f2f5fc", paperDim: "#4a5a86",
};
export const display = "Jost Story";
const body = "Atkinson Story";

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

/* ---- movement ---- */
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const inOut = Easing.inOut(Easing.cubic);
/** 0 before `a`, 1 after `b`, eased between. */
export const ramp = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: inOut });
export const between = (t: number, a: number, b: number, fade = 0.5) => ramp(t, a, a + fade) * (1 - ramp(t, b - fade, b));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export type Point = { x: number; y: number };
/** A point on the way from `a` to `b`, rising a little in the middle. */
export const fly = (a: Point, b: Point, k: number, lift = 70): Point => ({ x: mix(a.x, b.x, k), y: mix(a.y, b.y, k) - Math.sin(k * Math.PI) * lift });

/* ---- drawing, inside an <svg> ---- */
export function Page({ x, y, rot = 0, scale = 1, opacity = 1, color = c.dim, fill = c.bg3 }: {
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

export function Star({ x, y, scale = 2.1, opacity = 1 }: Point & { scale?: number; opacity?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
      <path transform="translate(-12 -12)" fill={c.yellow}
        d="M12 1.5C12.9 8 16 11.1 22.5 12C16 12.9 12.9 16 12 22.5C11.1 16 8 12.9 1.5 12C8 11.1 11.1 8 12 1.5Z" />
    </g>
  );
}

/** The star chart: three rings and a slowly turning edge of hour marks. */
export function Chart({ x, y, now, r = 320, turn = 0, opacity = 1, color = c.line }: Point & {
  now: number; r?: number; turn?: number; opacity?: number; color?: string;
}) {
  return (
    <g opacity={opacity} stroke={color} fill="none" strokeWidth={2}>
      {[r - 200, r - 100, r].map((ring) => <circle key={ring} cx={x} cy={y} r={ring} />)}
      <g transform={`rotate(${now * 0.8 + turn} ${x} ${y})`}>
        {Array.from({ length: 24 }, (_, i) => (
          <line key={i} x1={x} x2={x} y1={y - r} y2={y - r + (i % 6 ? 10 : 22)} transform={`rotate(${i * 15} ${x} ${y})`} />
        ))}
      </g>
    </g>
  );
}

/* ---- text and boxes ---- */
export function Label({ x, y, opacity = 1, children }: { x: number; y: number; opacity?: number; children: ReactNode }) {
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity, color: c.dim, fontSize: 27, whiteSpace: "nowrap" }}>{children}</div>
  );
}

export function Bubble({ y, mine, opacity, shift = 0, children }: {
  y: number; mine?: boolean; opacity: number; shift?: number; children: ReactNode;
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

/** Someone is typing. */
export const Dots = ({ now }: { now: number }) => (
  <span style={{ display: "flex", gap: 10, padding: "13px 4px" }}>
    {[0, 1, 2].map((i) => (
      <span key={i} style={{ width: 13, height: 13, borderRadius: 9, background: c.dim, opacity: 0.35 + 0.65 * Math.max(0, Math.sin(now * 7 - i)) }} />
    ))}
  </span>
);

/** Words with a red line drawn under them as `k` goes from 0 to 1. */
export const Wrong = ({ k, children }: { k: number; children: ReactNode }) => (
  <span style={{ position: "relative", whiteSpace: "nowrap" }}>
    {children}
    <span style={{ position: "absolute", left: 0, bottom: -4, height: 4, borderRadius: 2, width: `${k * 100}%`, background: c.red }} />
  </span>
);

/** A labelled bar that fills up. */
export const Meter = ({ k, label, color = c.blue }: { k: number; label: string; color?: string }) => (
  <div>
    <div style={{ height: 12, borderRadius: 6, background: c.bg3, overflow: "hidden" }}>
      <div style={{ width: `${k * 100}%`, height: "100%", borderRadius: 6, background: color }} />
    </div>
    <div style={{ marginTop: 10, color: c.dim, fontSize: 25 }}>{label}</div>
  </div>
);

/* ---- the frame around every story ---- */
/** `t` is story time, `now` is video time, and `ending` goes to 1 as the title arrives. */
export type SceneProps = { t: number; now: number; ending: number };
/** `at` shows one fixed moment, in seconds. */
export type StoryProps = { at?: number; voice?: Voice };

export function Story({ script, scene: Scene, at, voice }: StoryProps & { script: Script; scene: React.FC<SceneProps> }) {
  useFonts();
  const { fps } = useVideoConfig();
  const frame = useCurrentFrame();
  const now = at ?? frame / fps;
  const cues = voice?.cues ?? silentCues(script);
  const t = storyTime(script, now, cues);
  const last = script.lines.length - 1;
  const closing = script.lines[last].at;
  const title = ramp(t, closing + 0.4, closing + 1.2);
  const captions = script.lines.flatMap((l, i) => (l.caption ? [{ text: l.caption, first: i }] : []));
  return (
    <AbsoluteFill style={{ background: c.bg, fontFamily: body, color: c.text }}>
      <Scene t={t} now={now} ending={ramp(t, closing - 0.3, closing + 0.5)} />

      {voice && cues.map((cue, i) => {
        const frames = Math.max(1, Math.round((cue.to - cue.from) * fps));
        const first = Math.round(cue.from * fps);
        return (
          <Sequence key={i} from={Math.round(cue.start * fps)} durationInFrames={frames} layout="none">
            <Audio src={staticFile(voice.audioSrc)} startFrom={first} endAt={first + frames} />
          </Sequence>
        );
      })}

      {captions.map(({ text, first }, i) => {
        const o = between(now, cues[first].start + 0.1, cues[captions[i + 1]?.first ?? last].start, 0.4);
        return o > 0 && (
          <div key={first} style={{ position: "absolute", left: 120, right: 120, top: 876, maxWidth: 1500, opacity: o, fontFamily: display, fontSize: 50, lineHeight: 1.25, fontWeight: 500, textWrap: "balance" } as React.CSSProperties}>
            {text}
          </div>
        );
      })}

      <div style={{ position: "absolute", left: 120, top: 330, width: 1060, opacity: title, transform: `translateY(${(1 - title) * 20}px)` }}>
        <div style={{ fontFamily: display, fontSize: 104, lineHeight: 1.06, fontWeight: 600, letterSpacing: "-0.015em" }}>{script.title}</div>
        <div style={{ marginTop: 34, maxWidth: 820, fontSize: 42, lineHeight: 1.4, color: "#cdd6ed", textWrap: "balance", opacity: ramp(t, closing + 1.2, closing + 1.9) } as React.CSSProperties}>
          {script.tagline}
        </div>
        <div style={{ marginTop: 64, display: "flex", alignItems: "center", gap: 14, fontFamily: display, fontSize: 34, fontWeight: 500, opacity: ramp(t, closing + 1.9, closing + 2.5) }}>
          <span style={{ color: c.yellow, display: "flex" }}><NovaMark size={40} /></span>Novacademy
        </div>
      </div>
    </AbsoluteFill>
  );
}
