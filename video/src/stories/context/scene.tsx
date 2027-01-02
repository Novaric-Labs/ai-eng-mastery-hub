import { random } from "remotion";
import { between, c, Dots, fly, Label, mix, Page, ramp, Wrong, type Point, type SceneProps } from "../kit";

// A shelf with sixty documents, and the model's desk seen from above. Piling
// everything onto the desk hides the question and the page that answers it.
// Clearing it down to two documents brings both back.

const T = { files: 4.2, guess: 8, desk: 10, pile: 14.5, buried: 19, letter: 21.4, worse: 26, clear: 31, right: 36.5 };
const DESK = { x: 680, y: 150, w: 1120, h: 540 };
const MID = DESK.x + DESK.w / 2;

const COUNT = 60;
/** The two documents that matter, by their place on the shelf. */
const RULES = 23, FORM = 36;
const shelf = (i: number): Point => ({ x: 146 + (i % 10) * 48, y: 236 + Math.floor(i / 10) * 66 });

/** Where each document lands on the desk. The first ones cover the question. */
const PILE = Array.from({ length: COUNT }, (_, i) => ({
  x: i < 12 ? MID - 290 + (i % 6) * 116 : DESK.x + 135 + random(`x${i}`) * (DESK.w - 270),
  y: i < 12 ? DESK.y + 138 + Math.floor(i / 6) * 60 : DESK.y + 138 + random(`y${i}`) * (DESK.h - 276),
  rot: (random(`r${i}`) - 0.5) * 50,
}));

/** One of the many documents, as it lies on the desk. */
function Sheet({ x, y, rot, scale, opacity }: Point & { rot: number; scale: number; opacity: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`} opacity={opacity}>
      <rect x={-85} y={-110} width={170} height={220} rx={8} fill={c.bg3} stroke={c.line2} strokeWidth={3} />
      {[-70, -40, -10, 20, 50].map((ly, i) => <line key={ly} x1={-58} x2={i === 4 ? 10 : 58} y1={ly} y2={ly} stroke={c.line2} strokeWidth={6} strokeLinecap="round" />)}
    </g>
  );
}

/** A document that we can read. In the closing picture its words become plain lines. */
function Paper({ x, y, title, lines, opacity = 1, scale = 1, quiet = 0, frame }: Point & {
  title: string; lines: string[]; opacity?: number; scale?: number; quiet?: number; frame?: string;
}) {
  // The words are gone before the lines come in.
  const words = 1 - ramp(quiet, 0, 0.4);
  return opacity > 0 && (
    <div style={{ position: "absolute", left: x - 230, top: y - 120, width: 460, height: 240, boxSizing: "border-box", padding: "28px 32px", borderRadius: 12, background: c.paper, color: c.bg, border: `6px solid ${frame ?? c.paper}`, opacity, transform: `scale(${scale})` }}>
      <div style={{ fontSize: 38, fontWeight: 600, opacity: words }}>{title}</div>
      <div style={{ marginTop: 14, fontSize: 29, lineHeight: 1.4, color: c.paperDim, opacity: words }}>{lines.map((l) => <div key={l}>{l}</div>)}</div>
      {[0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", left: 32, width: [300, 370, 230][i], top: 44 + i * 52, height: 14, borderRadius: 7, background: "#c3cde6", opacity: ramp(quiet, 0.6, 1) }} />)}
    </div>
  );
}

/** The shelf of documents on the left. They fly to the desk and back. */
function Files({ t, ending }: { t: number; ending: number }) {
  const show = ramp(t, 0.3, 0.9) * (1 - ending);
  const found = between(t, T.files + 0.3, T.pile, 0.4) + between(t, T.clear + 0.2, T.clear + 1.8, 0.3);
  const away = ramp(t, T.worse, T.worse + 0.4) * (1 - ramp(t, T.clear, T.clear + 0.5));
  return (
    <>
      <Label x={120} y={150} opacity={show * (1 - away)}>The client's 60 documents</Label>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <g opacity={show * (1 - away)} stroke={c.line} strokeWidth={3}>
          {[0, 1, 2, 3, 4, 5].map((r) => <line key={r} x1={120} x2={604} y1={264 + r * 66} y2={264 + r * 66} />)}
        </g>
        {PILE.map((p, i) => {
          const keep = i === RULES || i === FORM;
          const out = T.pile + 0.4 + (i / COUNT) * 3;
          // the top of the pile leaves first
          const back = T.clear + 0.5 + ((COUNT - i) / COUNT) * 2;
          const k = ramp(t, out, out + 0.6) * (keep ? 1 : 1 - ramp(t, back, back + 0.6));
          const at = fly(shelf(i), p, k, 60);
          const lit = keep && found > 0.5;
          // the two that stay are swapped for readable pages
          const gone = keep ? 1 - ramp(t, T.clear + 1.9, T.clear + 2.4) : 1;
          return k > 0
            ? <Sheet key={i} {...at} rot={p.rot * k} scale={mix(0.2, 1, k)} opacity={gone * (1 - ending)} />
            : <Page key={i} {...shelf(i)} opacity={show} color={lit ? c.yellow : c.dim} fill={lit ? c.yellowFill : c.bg3} />;
        })}
      </svg>
    </>
  );
}

/** The question, and the desk that appears around it. */
function Desk({ t, quiet }: { t: number; quiet: number }) {
  const show = ramp(t, T.desk + 0.4, T.desk + 1.2);
  const placed = ramp(t, T.desk - 0.1, T.desk + 0.7);
  return (
    <>
      <Label x={DESK.x} y={DESK.y - 56} opacity={show * (1 - quiet)}>The model's desk</Label>
      <div style={{ position: "absolute", left: DESK.x, top: DESK.y, width: DESK.w, height: DESK.h, boxSizing: "border-box", borderRadius: 26, background: c.bg2, border: `${mix(4, 7, quiet)}px solid ${c.blue}`, opacity: show, transform: `scale(${mix(0.94, 1, show)})` }} />
      <div style={{ position: "absolute", left: MID - 400, top: DESK.y + 40, width: 800, height: 156, boxSizing: "border-box", borderRadius: 16, background: c.line, display: "grid", placeItems: "center", textAlign: "center", fontSize: 42, lineHeight: 1.3, opacity: ramp(t, 0.5, 1), transform: `translateY(${mix(170, 0, placed)}px) scale(${mix(1.3, 1, placed)})` }}>
        <div style={{ width: 640, opacity: 1 - ramp(quiet, 0, 0.4) }}>Can this client claim a home office this year?</div>
      </div>
    </>
  );
}

/** What the model says, under the desk. */
function Answers({ t, now }: { t: number; now: number }) {
  const row = (show: number, answer: React.ReactNode, note: string, color: string, marked: number) => show > 0 && (
    <div style={{ position: "absolute", left: DESK.x, top: 722, width: DESK.w, height: 104, boxSizing: "border-box", padding: "0 34px", borderRadius: 16, background: c.bg2, border: `3px solid ${color}`, display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 36, opacity: show }}>
      <span>{answer}</span>
      <span style={{ color, fontWeight: 600, opacity: marked }}>{note}</span>
    </div>
  );
  return (
    <>
      {row(between(t, 1.8, T.guess - 1, 0.3), <Dots now={now} />, "", c.line2, 0)}
      {row(between(t, T.guess - 0.9, T.pile, 0.4), "“Yes, this is usually allowed.”", "A guess", c.red, ramp(t, T.guess, T.guess + 0.3))}
      {row(between(t, T.letter + 1.4, T.clear + 0.3, 0.4), <>“Yes, under <Wrong k={ramp(t, T.letter + 2.2, T.letter + 2.7)}>the rules in the 2023 letter</Wrong>.”</>, "Wrong year", c.red, ramp(t, T.letter + 2.6, T.letter + 3))}
      {row(ramp(t, T.right + 0.2, T.right + 0.6), "“Yes, because the room is used only for work.”", "Right", c.yellow, ramp(t, T.right + 1, T.right + 1.4))}
    </>
  );
}

/** A sketch of accuracy against the amount of text, where the shelf was. It has no numbers on purpose. */
function Curve({ t, now }: { t: number; now: number }) {
  const show = between(t, T.worse + 0.6, T.clear, 0.4);
  const k = ramp(t, T.worse + 1, T.worse + 3.6);
  const at = (p: number): Point => ({ x: 140 + p * 430, y: 260 + 250 * p ** 1.7 });
  const points = Array.from({ length: 41 }, (_, i) => at((i / 40) * k)).map((p) => `${p.x},${p.y}`).join(" ");
  const tip = at(k);
  return show > 0 && (
    <div style={{ opacity: show }}>
      <Label x={120} y={150}>Accuracy</Label>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M122 210V570H600" stroke={c.line2} strokeWidth={4} />
        <polyline points={points} stroke={c.red} strokeWidth={7} />
        <circle cx={tip.x} cy={tip.y} r={13 + Math.sin(now * 4) * 1.5} fill={c.red} />
      </svg>
      <div style={{ position: "absolute", left: 120, width: 480, top: 588, textAlign: "right", color: c.dim, fontSize: 27 }}>Amount of text</div>
    </div>
  );
}

export function Scene({ t, now, ending }: SceneProps) {
  const rules = ramp(t, T.clear + 2, T.clear + 2.6);
  const form = ramp(t, T.clear + 2.8, T.clear + 3.4);
  const letter = between(t, T.letter, T.clear + 0.4, 0.25);
  const buried = between(t, T.buried + 0.2, T.worse + 4.6, 0.4);
  const spot = { x: DESK.x + 250, y: DESK.y + 350 };
  // At the end the desk shrinks to the right of the title.
  const small = mix(1, 600 / DESK.w, ending);
  return (
    <>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transformOrigin: "0 0", transform: `translate(${mix(0, 1200 - DESK.x * small, ending)}px, ${mix(0, 490 - (DESK.y + DESK.h / 2) * small, ending)}px) scale(${small})`, opacity: 1 - ending * 0.25 }}>
        <Desk t={t} quiet={ending} />
        <Paper x={spot.x + 20} y={DESK.y + 364} title="This year's rules" lines={["A room used only for work", "counts as a home office."]} opacity={rules} scale={mix(0.9, 1, rules)} quiet={ending} />
        <Paper x={DESK.x + DESK.w - 270} y={DESK.y + 364} title="The client's form" lines={["One room in the house,", "used only for work."]} opacity={form} scale={mix(0.9, 1, form)} quiet={ending} />
      </div>
      <Files t={t} ending={ending} />
      <div style={{ opacity: 1 - ending }}>
        {/* where the right page lies, somewhere under the pile */}
        <div style={{ position: "absolute", left: spot.x - 180, top: spot.y - 150, width: 360, height: 300, boxSizing: "border-box", borderRadius: 14, border: `5px dashed ${c.yellow}`, opacity: buried, display: "grid", placeItems: "center" }}>
          <div style={{ padding: "14px 22px", borderRadius: 10, background: c.bg, color: c.yellow, fontSize: 30, lineHeight: 1.3, textAlign: "center" }}>This year's rules<br />are under here</div>
        </div>
        <Paper x={DESK.x + DESK.w - 300} y={DESK.y + 260 + (1 - letter) * 30} title="Letter from 2023" lines={["Rules for claiming", "a home office"]} opacity={Math.min(1, letter * 8)} scale={mix(0.6, 1, letter)} frame={c.red} />
        <Curve t={t} now={now} />
        <Answers t={t} now={now} />
      </div>
    </>
  );
}
