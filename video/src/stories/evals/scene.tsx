import { AbsoluteFill } from "remotion";
import { between, c, mix, ramp, Wrong, type SceneProps } from "../kit";

// Three good answers and a release that goes wrong. Then a wall of forty saved
// questions, marked once for each prompt: the total stays the same, but the red
// cards move from the everyday questions to the emergencies.

const T = { tries: 3.8, release: 7.4, dog: 9.2, three: 15.4, save: 18.8, old: 23.4, fresh: 26, look: 29.4, broke: 32, hold: 35.6 };

/* ---- the forty questions: thirty everyday ones, then ten emergencies ---- */
const NAMES = [
  "Nail trims", "Puppy shots", "Prices", "Opening hours", "Parking", "Flea tablets", "Lost collar", "Pet passport", "Dental care", "Book a visit",
  "Repeat pills", "Cancel a visit", "Weight check", "Cat carrier", "Kitten food", "Ear cleaning", "House calls", "Microchips", "Insurance", "Pay by card",
  "Test results", "Change vet", "Puppy class", "Senior food", "Grooming", "Worm tablets", "Rabbit visits", "Holiday hours", "Hamster care", "Bird visits",
  "Ate chocolate", "Can't breathe", "Hit by a car", "Seizure", "Snake bite", "Won't wake up", "Swallowed a toy", "Heavy bleeding", "Heatstroke", "Bloated belly",
];
const TRIED = [3, 14, 26];
const CHOCOLATE = 30;
const OLD_WRONG = [3, 14, 26, 8, 11, 20];
const NEW_WRONG = [11, 20, CHOCOLATE, 33, 36, 38];
const CARD = { w: 156, h: 118 };

/** A card's place on the wall, and in the small wall at the end. */
function slot(i: number, ending: number) {
  const col = i % 10;
  const row = Math.floor(i / 10);
  return {
    x: mix(120 + col * 169.3, 1200 + col * 60.7, ending),
    y: mix(row < 3 ? 222 + row * 131 : 676, 290 + row * 66 + (row === 3 ? 34 : 0), ending),
    w: mix(CARD.w, 53, ending),
    h: mix(CARD.h, 56, ending),
  };
}

/** A tick or a cross, drawn in a 24 by 24 square. */
const Mark = ({ good, size, color }: { good: boolean; size: number; color: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" style={{ display: "block" }}>
    <path d={good ? "M4 13l5 5L20 6" : "M6 6l12 12M18 6L6 18"} />
  </svg>
);

/* ---- the first half: a prompt, three tries and a dog ---- */
/** What the prompt said before the change. */
function OldPrompt({ t }: { t: number }) {
  const show = between(t, 0, T.tries - 0.2, 0.4);
  return show > 0 && (
    <div style={{ position: "absolute", left: 300, top: 180, width: 600, height: 500, boxSizing: "border-box", padding: "38px 44px", borderRadius: 14, background: c.bg2, border: `3px solid ${c.line2}`, color: c.dim, fontSize: 40, lineHeight: 1.35, opacity: show }}>
      <div style={{ fontSize: 32 }}>Old prompt</div>
      <div style={{ marginTop: 20 }}>You answer pet owners for a vet clinic.</div>
      <div style={{ marginTop: 20 }}>In an emergency, tell them to call us right away.</div>
    </div>
  );
}

function Prompt({ t }: { t: number }) {
  const moved = ramp(t, T.tries - 0.2, T.tries + 0.5);
  const write = (text: string, from: number) => text.slice(0, Math.round(ramp(t, from, from + 0.9) * text.length));
  const show = ramp(t, 0.5, 1) * (1 - ramp(t, T.three - 0.4, T.three));
  const out = ramp(t, T.release, T.release + 0.4);
  return show > 0 && (
    <div style={{ position: "absolute", left: mix(1020, 120, moved), top: mix(180, 150, moved), width: 560, height: 610, opacity: show, transformOrigin: "0 0", transform: `scale(${mix(1.065, 1, moved)})` }}>
      <div style={{ height: 470, boxSizing: "border-box", padding: "36px 40px", borderRadius: 14, background: c.paper, color: c.bg }}>
        <div style={{ fontSize: 30, color: c.paperDim }}>New prompt</div>
        <div style={{ marginTop: 20, fontSize: 38, lineHeight: 1.35 }}>You answer pet owners for a vet clinic.</div>
        <div style={{ marginTop: 20, fontSize: 38, lineHeight: 1.35, fontWeight: 600 }}>{write("Be warm and friendly.", 1.1)}</div>
        <div style={{ marginTop: 20, fontSize: 38, lineHeight: 1.35, fontWeight: 600 }}>{write("Keep every answer short.", 1.9)}</div>
      </div>
      <div style={{ marginTop: 28, height: 96, borderRadius: 14, background: t < T.dog ? c.yellow : c.line, color: t < T.dog ? c.onYellow : c.text, textAlign: "center", lineHeight: "96px", fontSize: 38, fontWeight: 600, opacity: out, transform: `scale(${mix(0.85, 1, out)})` }}>Released to everyone</div>
    </div>
  );
}

function Tries({ t }: { t: number }) {
  const gone = ramp(t, T.dog - 0.2, T.dog + 0.2);
  const questions = ["When are you open?", "What should my kitten eat?", "Can I bring my rabbit?"];
  return gone < 1 && (
    <div style={{ position: "absolute", left: 790, top: 150, width: 1010, opacity: 1 - gone }}>
      {questions.map((q, i) => {
        const k = ramp(t, T.tries + 0.6 + i * 0.3, T.tries + 1.1 + i * 0.3);
        const good = ramp(t, T.tries + 1.7 + i * 0.55, T.tries + 2 + i * 0.55);
        return (
          <div key={q} style={{ height: 180, marginBottom: 27, boxSizing: "border-box", padding: "0 44px", borderRadius: 16, background: c.bg2, border: `2px solid ${c.line2}`, display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 42, opacity: k, transform: `translateY(${(1 - k) * 20}px)` }}>
            {q}
            <span style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 34, color: c.blue, opacity: good }}>Better<Mark good size={58} color={c.blue} /></span>
          </div>
        );
      })}
    </div>
  );
}

function Dog({ t }: { t: number }) {
  const show = between(t, T.dog + 0.3, T.three, 0.3);
  const row = (top: number, k: number, who: string, bad: boolean, words: React.ReactNode) => (
    <div style={{ position: "absolute", left: 0, top, width: 1010, height: 196, boxSizing: "border-box", padding: "26px 40px", borderRadius: 16, background: c.bg2, border: `3px solid ${bad ? c.red : c.line2}`, opacity: k, transform: `translateY(${(1 - k) * 20}px)` }}>
      <div style={{ fontSize: 29, color: c.dim }}>{who}</div>
      <div style={{ marginTop: 10, fontSize: 42 }}>{words}</div>
    </div>
  );
  return show > 0 && (
    <div style={{ position: "absolute", left: 790, top: 150, opacity: show }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1010, height: 150, boxSizing: "border-box", padding: "0 40px", borderRadius: 16, background: c.line, fontSize: 48, fontWeight: 600, lineHeight: "150px" }}>My dog just ate chocolate!</div>
      {row(178, ramp(t, T.dog + 1.7, T.dog + 2.2), "The old prompt answered", false, <>Call us <b style={{ color: c.yellow }}>right now</b>. It can be poisonous.</>)}
      {row(402, ramp(t, T.dog + 3.9, T.dog + 4.4), "The new prompt answers", true, <>Oh no, <Wrong k={ramp(t, T.dog + 4.8, T.dog + 5.4)}>what a cheeky pup</Wrong>!</>)}
    </div>
  );
}

/* ---- the wall ---- */
/** When each column is marked, as the check moves from left to right. */
const sweep = (i: number, from: number) => from + 0.2 + (i % 10) * 0.17;

function Card({ i, t, ending }: { i: number; t: number; ending: number }) {
  const known = TRIED.includes(i) || i === CHOCOLATE;
  const place = ramp(t, T.three, T.three + 0.4);
  const filled = known ? place : ramp(t, T.save + 0.2 + ((i * 7) % 40) * 0.055, T.save + 0.5 + ((i * 7) % 40) * 0.055);
  if (!place) return null;
  const at = slot(i, ending);
  // what the card shows now: nothing, or the result of the latest check
  const early = known && t < T.save + 0.4;
  const isNew = t >= sweep(i, T.fresh);
  const marked = early || t >= sweep(i, T.old);
  const good = early ? i !== CHOCOLATE : !(isNew ? NEW_WRONG : OLD_WRONG).includes(i);
  const flip = early ? 1 : ramp(t, sweep(i, isNew ? T.fresh : T.old), sweep(i, isNew ? T.fresh : T.old) + 0.25);
  const emergency = i >= 30;
  const quiet = emergency ? 1 : mix(1, 0.4, ramp(t, T.hold, T.hold + 0.6)) + 0.25 * ending;
  const bad = marked && !good;
  // the four broken emergencies jump a little, one after another, and again when it's time to fix them
  const turn = emergency ? NEW_WRONG.indexOf(i) - 2 : -1;
  const jump = turn < 0 ? 0 : [T.broke + 0.9, T.hold + 1].reduce((sum, from) => sum + between(t, from + turn * 0.3, from + turn * 0.3 + 0.5, 0.25), 0);
  return (
    <div style={{ position: "absolute", left: at.x, top: at.y, width: at.w, height: at.h, opacity: place * quiet, transform: `translateY(${jump * -8}px)` }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 10, border: `2px dashed ${c.line2}`, opacity: 1 - filled }} />
      <div style={{ position: "absolute", inset: 0, boxSizing: "border-box", borderRadius: mix(12, 9, ending), background: bad ? c.red : c.bg3, border: `2px solid ${bad ? c.red : c.line2}`, color: bad ? c.onYellow : c.text, opacity: filled, transform: marked && !early ? `scale(${mix(0.9, 1, flip)})` : undefined }}>
        <div style={{ position: "absolute", left: 11, right: 4, top: 8, fontSize: 25, lineHeight: 1.12, opacity: 1 - ramp(ending, 0, 0.4) }}>{NAMES[i]}</div>
        {marked && <div style={{ position: "absolute", right: mix(8, 9, ending), bottom: mix(6, 10, ending) }}><Mark good={good} size={32} color={bad ? c.onYellow : c.blue} /></div>}
      </div>
    </div>
  );
}

function Wall({ t, ending }: { t: number; ending: number }) {
  // at the end the words go first, and then the cards move
  const words = 1 - Math.min(1, ending / 0.15);
  const move = Math.max(0, (ending - 0.15) / 0.85);
  const show = ramp(t, T.three, T.three + 0.4) * words;
  if (t < T.three) return null;
  const score = (wrong: number[], from: number) => NAMES.filter((_, i) => t >= sweep(i, from) && !wrong.includes(i)).length;
  const count = (k: number, color: string, words: string) => <span style={{ opacity: k, color, fontWeight: 600 }}>{words}</span>;
  const look = ramp(t, T.look + 1.4, T.look + 1.8);
  const broke = ramp(t, T.broke + 0.6, T.broke + 1);
  const title = { position: "absolute", left: 120, width: 1680, display: "flex", justifyContent: "space-between", fontSize: 32, color: c.dim } as const;
  const total = (left: number, name: string, wrong: number[], from: number) => (
    <div style={{ position: "absolute", left, top: 70, fontSize: 46, whiteSpace: "nowrap", opacity: ramp(t, from, from + 0.3) * words }}>
      {name}: <b>{score(wrong, from)} of 40</b>
    </div>
  );
  return (
    <>
      <div style={{ position: "absolute", left: 120, top: 70, fontSize: 46, opacity: show * (1 - ramp(t, T.save - 0.1, T.save + 0.2)) }}>Three questions tried, and one found too late</div>
      <div style={{ position: "absolute", left: 120, top: 70, fontSize: 46, opacity: between(t, T.save + 0.5, T.old - 0.3, 0.3) }}>Forty questions from real pet owners</div>
      {total(120, "Old prompt", OLD_WRONG, T.old)}
      {total(700, "New prompt", NEW_WRONG, T.fresh)}
      <div style={{ position: "absolute", right: 120, top: 66, padding: "12px 30px", borderRadius: 12, background: c.line, border: `2px solid ${c.blue}`, fontSize: 36, fontWeight: 600, opacity: ramp(t, T.hold + 0.3, T.hold + 0.7) * words }}>Release on hold</div>
      <div style={{ ...title, top: 166, opacity: show }}>Everyday questions{count(look, c.text, "24 right before, 28 now")}</div>
      <div style={{ ...title, top: 620, opacity: show }}>Emergencies{count(broke, c.yellow, "10 right before, 6 now")}</div>
      <div style={{ position: "absolute", left: 108, top: 664, width: 1704, height: 142, boxSizing: "border-box", borderRadius: 20, border: `4px solid ${c.yellow}`, opacity: ramp(t, T.broke, T.broke + 0.5) * words }} />
      {NAMES.map((name, i) => <Card key={name} i={i} t={t} ending={move} />)}
    </>
  );
}

export function Scene({ t, ending }: SceneProps) {
  return (
    <>
      <AbsoluteFill>
        <OldPrompt t={t} />
        <Prompt t={t} />
        <Tries t={t} />
        <Dog t={t} />
      </AbsoluteFill>
      <Wall t={t} ending={ending} />
    </>
  );
}
