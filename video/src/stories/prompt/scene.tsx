import { AbsoluteFill, interpolateColors } from "remotion";
import { between, c, Label, mix, ramp, type SceneProps } from "../kit";

// A lavender plant with a small label, and a prompt beside it. A prompt with one
// line gets a poem that hides the whole plant. A new colleague's questions become
// the missing lines, and then the text fits the label.

const T = { poem: 4.8, room: 8, knew: 15, colleague: 21, ask: 26.5, fill: 32, fits: 35.5, done: 38.4 };
const PLANT = 1500;
const TAG = { y: 418, w: 500, h: 206 };
const NOTE = { x: 120, y: 190, w: 740 };
const SLOT = 104;

// 180 words, none of them about sun, water or height.
const POEM = "Let the soft purple haze of a summer evening drift through your garden and settle gently on your heart. Lavender is more than a plant. It is a whisper from distant hills, a letter from a warmer and kinder age. Close your eyes, and you are walking an old stone path while bees hum their quiet song around you. Every blossom is a tiny poem, and every breath is a memory of somewhere you have never been. Grandmothers folded it into linen. Travelers carried it over mountains. Poets reached for its name and found that no other word would do. Run your fingers along a stem and feel the day grow slower. Let the scent wander through an open window and sit beside you like an old friend. There are flowers that ask to be admired, and there are flowers that ask for nothing at all. Lavender simply waits, patient and calm, until you remember how to be still. Bring it home, and bring home the evening, the hills, the humming bees and the long golden silence of late July.";
const LABEL = "Lavender loves full sun. Water it once a week in its first summer. Grows to two feet.";

const LINES = [
  { ask: "Who will read it?", line: "For new gardeners", at: 0 },
  { ask: "How long can it be?", line: "Up to 30 words", at: 1.2 },
  { ask: "What must it include?", line: "Include sun, water and height", at: 2.5 },
  { ask: "Where will it go?", line: "It goes on a plant label", at: 3.8 },
];

function Lavender({ now }: { now: number }) {
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }} strokeLinecap="round" strokeLinejoin="round">
      {[-34, -25, -16, -8, 0, 8, 16, 25, 34].map((lean, i) => {
        const height = 480 - Math.abs(lean) * 3.4 + (i % 2) * 34;
        return (
          <g key={lean} transform={`translate(${PLANT + lean * 1.6} 660) rotate(${lean + Math.sin(now * 0.9 + i) * 1.2})`}>
            <line y2={-height} stroke={c.line2} strokeWidth={5} />
            {/* rings of small blossoms, wider toward the bottom */}
            {Array.from({ length: 7 }, (_, j) => (
              <g key={j} fill={c.blue} transform={`translate(0 ${-height + j * 17 + (j === 6 ? 14 : 0)})`}>
                {[-1, 0, 1].map((side) => <circle key={side} cx={side * (4 + j * 1.3)} cy={side ? 0 : -4} r={4.5 + j * 0.55} />)}
              </g>
            ))}
          </g>
        );
      })}
      <g fill={c.bg3} stroke={c.blue} strokeWidth={4}>
        <path d={`M${PLANT - 130} 670h260l-34 170h-192z`} />
        <rect x={PLANT - 148} y={640} width={296} height={46} rx={8} />
      </g>
    </svg>
  );
}

/** The plant's label. It stretches into a long sheet when the poem arrives. */
function PlantLabel({ t, ending }: { t: number; ending: number }) {
  const long = ramp(t, T.poem, T.poem + 0.7) * (1 - ramp(t, T.knew + 0.4, T.knew + 1.1));
  const poem = ramp(t, T.poem + 0.6, T.poem + 1) * (1 - ramp(t, T.knew, T.knew + 0.35));
  const words = LABEL.split(" ");
  const w = mix(TAG.w, 620, long);
  const top = mix(TAG.y, 96, long);
  return (
    <div style={{ position: "absolute", left: PLANT - w / 2, top, width: w, height: mix(TAG.h, 748, long), boxSizing: "border-box", borderRadius: 12, background: c.paper, color: c.bg, overflow: "hidden" }}>
      {poem > 0 && <div style={{ position: "absolute", left: 28, top: 20, width: 564, fontSize: 25, lineHeight: "33px", opacity: poem }}>{POEM}</div>}
      {/* an empty label has faint lines to write on */}
      {[0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", left: 34, right: 34, top: 62 + i * 50, height: 3, background: "#c3cde6", opacity: (1 - ramp(t, T.poem - 0.3, T.poem)) + ramp(t, T.knew + 1.1, T.knew + 1.5) * (1 - ramp(t, T.fits + 1, T.fits + 1.3)) }} />)}
      <div style={{ position: "absolute", left: 32, right: 32, top: 18, fontSize: 32, lineHeight: 1.32, fontWeight: 600, textWrap: "balance", opacity: 1 - ending * 0.25 } as React.CSSProperties}>
        {words.map((word, i) => <span key={i} style={{ opacity: ramp(t, T.fits + 1.4 + i * 0.09, T.fits + 1.6 + i * 0.09) }}>{word} </span>)}
      </div>
    </div>
  );
}

/** The prompt, first with one line, later with a place for everything that was missing. */
function Prompt({ t }: { t: number }) {
  const grown = ramp(t, T.knew + 1.4, T.knew + 2.2);
  return (
    <>
      <Label x={NOTE.x} y={NOTE.y - 56} opacity={ramp(t, 0.2, 0.7)}>Your prompt</Label>
      <div style={{ position: "absolute", left: NOTE.x, top: NOTE.y, width: NOTE.w, height: mix(156, 166 + 4 * SLOT, grown), boxSizing: "border-box", borderRadius: 14, background: c.bg2, border: `3px solid ${c.line2}`, opacity: ramp(t, 0.3, 0.8), overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 36, top: 24, width: 640, fontSize: 40, lineHeight: 1.3, fontWeight: 600 }}>
          {"Write a product description for lavender.".slice(0, Math.round(ramp(t, 0.7, 2.6) * 41))}
        </div>
        {LINES.map(({ line }, i) => {
          const from = T.fill + 0.5 + i * 0.6;
          const written = ramp(t, from, from + 0.5);
          // yellow while it is being written, then calm again
          const edge = interpolateColors(t, [from, from + 0.25, from + 0.9, from + 1.3], [c.line2, c.yellow, c.yellow, c.blue]);
          return (
            <div key={line} style={{ position: "absolute", left: 30, right: 30, top: 148 + i * SLOT, height: SLOT - 16, boxSizing: "border-box", borderRadius: 10, border: `3px ${written > 0.5 ? "solid" : "dashed"} ${edge}`, opacity: ramp(t, T.knew + 1.9 + i * 0.3, T.knew + 2.3 + i * 0.3), display: "flex", alignItems: "center", paddingLeft: 24, fontSize: 38 }}>
              {line.slice(0, Math.round(written * line.length))}
            </div>
          );
        })}
      </div>
    </>
  );
}

/** How much room the label has, and how much the poem takes. */
function Room({ t }: { t: number }) {
  const show = between(t, T.room + 0.3, T.knew + 1.2, 0.4);
  const row = (y: number, from: number, name: string, count: number, color: string) => (
    <div style={{ opacity: ramp(t, from, from + 0.4) }}>
      <Label x={120} y={y}>{name}</Label>
      <div style={{ position: "absolute", left: 120, top: y + 46, height: 34, borderRadius: 8, width: (count / 180) * 560 * ramp(t, from + 0.1, from + 0.9), background: color }} />
      <div style={{ position: "absolute", left: 140 + (count / 180) * 560, top: y + 38, fontSize: 36, color, whiteSpace: "nowrap", opacity: ramp(t, from + 0.7, from + 1.1) }}>{count} words</div>
    </div>
  );
  return show > 0 && (
    <div style={{ opacity: show }}>
      {row(420, T.room + 0.3, "Room on the label", 30, c.blue)}
      {row(550, T.room + 1.4, "The poem", 180, c.red)}
      <div style={{ position: "absolute", left: 120, top: 712, fontSize: 38, opacity: ramp(t, T.room + 3.6, T.room + 4.1) }}>
        How much sun does it need? <span style={{ color: c.red, opacity: ramp(t, T.room + 5, T.room + 5.4) }}>Not mentioned</span>
      </div>
    </div>
  );
}

/** A skilled new colleague asks what the prompt left out. */
function Colleague({ t, now }: { t: number; now: number }) {
  const show = between(t, T.colleague + 0.6, T.fits + 0.3, 0.4);
  const nod = Math.sin(now * 1.6) * 3;
  return show > 0 && (
    <div style={{ opacity: show }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }} fill={c.bg3} stroke={c.blue} strokeWidth={4} strokeLinejoin="round">
        <path d="M1420 800v-90q0-130 130-130h100q130 0 130 130v90z" />
        <circle cx={1600} cy={440 + nod} r={98} />
        <path d={`M1504 ${424 + nod}q10-96 100-96q84 0 94 96q-52-10-76-48q-40 44-118 48z`} fill={c.line2} />
        <g fill={c.blue} stroke="none"><circle cx={1566} cy={452 + nod} r={7} /><circle cx={1634} cy={452 + nod} r={7} /></g>
        <path d={`M1576 ${490 + nod}q24 18 48 0`} fill="none" strokeLinecap="round" />
      </svg>
      <div style={{ position: "absolute", left: 1514, top: 670, width: 172, padding: "12px 0", textAlign: "center", borderRadius: 8, background: c.paper, color: c.bg, fontSize: 28, fontWeight: 600 }}>First day</div>
      {LINES.map(({ ask, at }, i) => {
        const from = T.ask + at;
        const go = ramp(t, T.fill + 0.1 + i * 0.6, T.fill + 0.5 + i * 0.6);
        return (
          <div key={ask} style={{ position: "absolute", left: 930 - go * 50, top: NOTE.y + 151 + i * SLOT, height: SLOT - 16, boxSizing: "border-box", display: "flex", alignItems: "center", padding: "0 28px", borderRadius: 22, borderBottomRightRadius: 5, background: c.line, fontSize: 36, whiteSpace: "nowrap", opacity: ramp(t, from, from + 0.35) * (1 - go) }}>{ask}</div>
        );
      })}
    </div>
  );
}

export function Scene({ t, now, ending }: SceneProps) {
  // The plant makes room for the colleague, and comes back for the new text.
  const plant = ramp(t, 0.3, 1) * (1 - ramp(t, T.colleague, T.colleague + 0.5)) + ramp(t, T.fits + 0.4, T.fits + 1);
  const fits = ramp(t, T.done, T.done + 0.4);
  return (
    <>
      <AbsoluteFill style={{ opacity: plant * (1 - ending * 0.3) }}>
        <Lavender now={now} />
        <PlantLabel t={t} ending={ending} />
        <div style={{ position: "absolute", left: PLANT - TAG.w / 2 - 12, top: TAG.y - 12, width: TAG.w + 24, height: TAG.h + 24, boxSizing: "border-box", borderRadius: 20, border: `5px solid ${c.yellow}`, opacity: fits * (1 - ending) }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: 1 - ending }}>
        <Prompt t={t} />
        <Room t={t} />
        <Colleague t={t} now={now} />
      </AbsoluteFill>
    </>
  );
}
