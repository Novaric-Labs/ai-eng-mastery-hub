import { AbsoluteFill } from "remotion";
import { between, Bubble, c, Dots, fly, Label, mix, ramp, Star, Wrong, type SceneProps } from "../kit";

// A chat on the left and, once the chat has shown why it's needed, a notebook
// on the right. What gets written in the notebook is the story.

const T = { monday: 1.2, friday: 4.5, steak: 6.6, forget: 9, book: 14, careful: 20.5, scam: 23, poison: 28, rule: 33 };
const BOOK = { x: 1080, y: 170, w: 720, h: 610 };

function Chat({ t, now }: { t: number; now: number }) {
  const moved = ramp(t, T.forget, T.forget + 1.2);
  const mon = ramp(t, 0.2, 0.8) * (1 - ramp(t, T.friday, T.friday + 0.4));
  const fri = ramp(t, T.friday + 0.4, T.friday + 0.8) * (1 - ramp(t, T.scam, T.scam + 0.4));
  const scam = ramp(t, T.scam + 0.4, T.scam + 0.9);
  const swap = T.book + 3.9;
  const steak = ramp(t, T.steak, T.steak + 0.35) * (1 - ramp(t, swap, swap + 0.3));
  const typing = between(t, T.friday + 1.2, T.steak + 0.2, 0.2) + between(t, swap + 0.2, swap + 1.1, 0.2);
  return (
    <div style={{ position: "absolute", left: 120, top: 236, width: 560, transformOrigin: "0 0", transform: `translate(${mix(470, 0, moved)}px, ${mix(-70, 0, moved)}px) scale(${mix(1.3, 1, moved)})` }}>
      <Label x={0} y={-50} opacity={mon}>Monday</Label>
      <Label x={0} y={-50} opacity={fri}>Friday</Label>
      <Label x={0} y={-50} opacity={scam}>A week later</Label>
      <Bubble y={10} mine opacity={mon * ramp(t, T.monday, T.monday + 0.4)}>I'm vegetarian.</Bubble>
      <Bubble y={120} opacity={mon * ramp(t, T.monday + 1.2, T.monday + 1.6)}>Thanks, I'll keep that in mind.</Bubble>
      <Bubble y={10} mine opacity={fri}>What should I cook tonight?</Bubble>
      <Bubble y={154} opacity={fri * Math.min(1, typing)}><Dots now={now} /></Bubble>
      <Bubble y={154} opacity={fri * steak}>How about a <Wrong k={ramp(t, T.steak + 0.5, T.steak + 1)}>steak</Wrong>?</Bubble>
      <Bubble y={154} opacity={fri * ramp(t, swap + 1.1, swap + 1.5)}>How about<br /><b style={{ color: c.yellow }}>mushroom risotto</b>?</Bubble>
      <Bubble y={10} mine opacity={scam}>
        Is this email real?
        <span style={{ display: "block", marginTop: 16, padding: "18px 22px", borderRadius: 10, background: c.paper, color: c.bg, fontSize: 30 }}>
          “You approved purchases up to $500.”
        </span>
      </Bubble>
    </div>
  );
}

/** Monday's conversation, as far as the model is concerned. */
function Forgotten({ t }: { t: number }) {
  const show = between(t, T.forget + 0.6, T.book + 0.3, 0.5);
  const left = 1 - ramp(t, T.forget + 2, T.forget + 3.6);
  return show > 0 && (
    <div style={{ position: "absolute", left: BOOK.x, top: 236, width: 640, height: 300, opacity: show }}>
      <Label x={0} y={-50}>What the model kept from Monday</Label>
      <div style={{ position: "absolute", inset: 0, borderRadius: 16, border: `3px dashed ${c.line2}` }} />
      <div style={{ position: "absolute", left: 40, right: 40, top: 76, filter: `blur(${(1 - left) * 14}px)`, opacity: left }}>
        <Bubble y={0} mine opacity={1}>I'm vegetarian.</Bubble>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 122, textAlign: "center", fontSize: 38, color: c.dim, opacity: ramp(t, T.forget + 3.2, T.forget + 3.8) }}>Nothing</div>
    </div>
  );
}

function Notebook({ t, ending }: { t: number; ending: number }) {
  const show = ramp(t, T.book, T.book + 0.7);
  const write = (text: string, from: number) => text.slice(0, Math.round(ramp(t, from, from + 1.1) * text.length));
  const poisoned = ramp(t, T.poison + 0.4, T.poison + 0.6);
  const struck = ramp(t, T.rule + 0.6, T.rule + 1.3);
  const cleared = ramp(t, T.rule + 2, T.rule + 2.6);
  const buttons = ramp(t, T.rule + 3.4, T.rule + 4);
  const row = { position: "absolute", left: 84, right: 40, fontSize: 36, lineHeight: 1.25 } as const;
  return show > 0 && (
    <div style={{ position: "absolute", left: BOOK.x, top: BOOK.y + (1 - show) * 30, width: BOOK.w, height: BOOK.h, opacity: show, borderRadius: "10px 18px 18px 10px", background: c.paper, color: c.bg, overflow: "hidden", transform: `translateX(${ending * 60}px)` }}>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 46, background: "#d5dcef" }} />
      {Array.from({ length: 7 }, (_, i) => <div key={i} style={{ position: "absolute", left: 17, top: 48 + i * 82, width: 12, height: 12, borderRadius: 6, background: c.bg }} />)}
      <div style={{ ...row, top: 40, fontSize: 30, color: c.paperDim }}>Saved about Maya</div>
      {[0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", left: 84, right: 40, top: 222 + i * 150, height: 2, background: "#c3cde6" }} />)}
      <div style={{ ...row, top: 112, fontWeight: 600 }}>
        {write("Maya is vegetarian", T.book + 0.8)}
        <div style={{ fontSize: 26, fontWeight: 400, color: c.paperDim, opacity: ramp(t, T.book + 2, T.book + 2.4) }}>Maya said this on Monday</div>
      </div>
      <div style={{ ...row, top: 262, fontWeight: 600, color: "#b3312b", opacity: poisoned * (1 - cleared) }}>
        <span style={{ position: "relative", whiteSpace: "nowrap" }}>
          {write("Maya approved purchases of $500", T.poison + 0.4)}
          <span style={{ position: "absolute", left: 0, top: "52%", height: 4, width: `${struck * 100}%`, background: "#b3312b" }} />
        </span>
        <div style={{ fontSize: 26, fontWeight: 400, opacity: ramp(t, T.poison + 1.9, T.poison + 2.3) }}>The email said this, not Maya</div>
      </div>
      <div style={{ ...row, top: 258, display: "flex", gap: 20, opacity: buttons }}>
        {["See", "Fix", "Delete"].map((b, i) => (
          <span key={b} style={{ opacity: ramp(t, T.rule + 3.6 + i * 0.5, T.rule + 4 + i * 0.5), padding: "14px 34px", borderRadius: 12, border: `3px solid ${c.bg}`, fontSize: 32, fontWeight: 600 }}>{b}</span>
        ))}
      </div>
    </div>
  );
}

/** The saved fact on its way from the notebook into the next prompt. */
function Reminder({ t }: { t: number }) {
  const k = ramp(t, T.book + 2.7, T.book + 3.9);
  const at = fly({ x: BOOK.x + 60, y: BOOK.y + 150 }, { x: 560, y: 430 }, k, 90);
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      <Star {...at} scale={2.4} opacity={k > 0 && k < 1 ? 1 : 0} />
    </svg>
  );
}

export function Scene({ t, now, ending }: SceneProps) {
  return (
    <>
      <AbsoluteFill style={{ opacity: 1 - ending }}>
        <Chat t={t} now={now} />
        <Forgotten t={t} />
      </AbsoluteFill>
      <Notebook t={t} ending={ending} />
      <Reminder t={t} />
    </>
  );
}
