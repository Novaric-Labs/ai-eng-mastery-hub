import { AbsoluteFill, interpolateColors, random } from "remotion";
import { between, c, fly, Label, mix, ramp, type Point, type SceneProps } from "../kit";

// Two pages that look alike are held up to the light. One is full of letters and
// the other is only a photo. A sorter then sends each kind of page down its own
// track, and the search finds what it missed.

const T = { nothing: 4, there: 5.6, light: 9, letters: 12.5, photo: 18.5, all: 24.5, sort: 31, find: 37.8, end: 41.5 };
const PAGE = { w: 480, h: 600 };

/* ---- the two pages ---- */
type File = { name: string; animal: string; allergy: string };
const LUNA: File = { name: "Luna", animal: "Cat, 4 kilos", allergy: "None known" };
const BISCUIT: File = { name: "Biscuit", animal: "Dog, 12 kilos", allergy: "Penicillin" };

type Row = { text: string; top: number; size: number; dim: boolean };
const rows = (f: File): Row[] => [
  { text: "Patient file", top: 40, size: 28, dim: true },
  { text: f.name, top: 84, size: 54, dim: false },
  { text: f.animal, top: 164, size: 34, dim: false },
  { text: "Allergies", top: 290, size: 28, dim: true },
  { text: f.allergy, top: 334, size: 48, dim: false },
  { text: "Next visit", top: 450, size: 28, dim: true },
  { text: "In March", top: 490, size: 34, dim: false },
];

/** Fewer and larger words, for the small pages beside the title. */
const SHORT: Row[] = [{ text: "Luna", top: 90, size: 104, dim: false }, { text: "Cat", top: 260, size: 104, dim: false }, { text: "4 kilos", top: 430, size: 78, dim: false }];

/** The letters that are stored in a typed page. */
const Letters = ({ lines }: { lines: Row[] }) => (
  <div style={{ position: "absolute", inset: 0, background: c.bg3 }}>
    {lines.map((r) => (
      <div key={r.text} style={{ position: "absolute", left: 40, top: r.top, display: "flex", gap: 3 }}>
        {[...r.text].map((ch, i) => (
          <span key={i} style={{ width: r.size * 0.68, height: r.size * 1.12, lineHeight: `${r.size * 1.06}px`, textAlign: "center", fontSize: r.size * 0.88, color: c.text, borderRadius: 4, border: ch === " " ? "none" : `2px solid ${c.blue}`, boxSizing: "border-box" }}>{ch}</span>
        ))}
      </div>
    ))}
  </div>
);

/** A scanned page has no letters inside, only the colored dots of a photo. */
const Photo = () => (
  <svg width={PAGE.w} height={PAGE.h} style={{ position: "absolute", inset: 0, background: c.bg3 }}>
    {Array.from({ length: 12 * 15 }, (_, i) => (
      <rect key={i} x={(i % 12) * 40} y={Math.floor(i / 12) * 40} width={38} height={38} fill={c.line2} opacity={0.15 + random(`dot${i}`) * 0.6} />
    ))}
    <g transform="translate(240 300)" fill={c.bg2} stroke={c.blue} strokeWidth={7} strokeLinejoin="round">
      <rect x={-125} y={-95} width={250} height={190} rx={16} />
      <circle cx={-62} cy={-38} r={19} fill="none" />
      <path d="M-98 68 l62 -72 l42 44 l38 -50 l56 78z" fill="none" />
    </g>
  </svg>
);

/** A page by its middle. `seen` is how far down the light has gone. */
function BigPage({ x, y, rot = 0, scale = 1, opacity = 1, file, photo, seen = 0, mark = 0, lines = rows(file) }: Point & {
  rot?: number; scale?: number; opacity?: number; file: File; photo?: boolean; seen?: number; mark?: number; lines?: Row[];
}) {
  const beam = seen > 0 && seen < 1;
  return opacity > 0 && (
    <div style={{ position: "absolute", left: x - PAGE.w / 2, top: y - PAGE.h / 2, width: PAGE.w, height: PAGE.h, opacity, transform: `rotate(${rot}deg) scale(${scale})` }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 10, overflow: "hidden", background: c.paper, color: c.bg, outline: `4px solid ${c.bg}` }}>
        {lines.map((r) => (
          <div key={r.text} style={{ position: "absolute", left: 40, top: r.top, fontSize: r.size, lineHeight: 1.2, fontWeight: r.dim || r.size < 40 ? 400 : 700, color: r.dim ? c.paperDim : c.bg }}>
            <span style={{ background: r.text === file.allergy ? `rgba(255, 208, 90, ${mark})` : "none", borderRadius: 6, padding: "0 10px", marginLeft: -10 }}>{r.text}</span>
          </div>
        ))}
        <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 0 ${(1 - seen) * 100}% 0)` }}>{photo ? <Photo /> : <Letters lines={lines} />}</div>
      </div>
      {beam && <div style={{ position: "absolute", left: -36, right: -36, top: seen * PAGE.h - 7, height: 14, borderRadius: 7, background: c.blue }} />}
    </div>
  );
}

function Pages({ t, ending }: { t: number; ending: number }) {
  const show = ramp(t, 0.3, 0.9);
  const apart = ramp(t, T.light, T.light + 1.2);
  const out = 1 - ramp(t, T.all - 0.4, T.all);
  const last = ramp(ending, 0.5, 1);
  const a = ramp(t, T.letters + 0.3, T.letters + 2.8);
  const b = ramp(t, T.photo + 0.5, T.photo + 3);
  const note = (x: number, k: number, text: string, color: string) => (
    <div style={{ position: "absolute", left: x - 300, width: 600, top: 772, textAlign: "center", fontSize: 38, fontWeight: 600, color, opacity: k * out }}>{text}</div>
  );
  if (last > 0) {
    return (
      <div style={{ opacity: last }}>
        <BigPage x={1350} y={440} scale={0.56} file={LUNA} lines={SHORT} seen={1} />
        <BigPage x={1660} y={440} scale={0.56} file={BISCUIT} photo seen={1} />
        {["Letters", "Photo"].map((w, i) => <div key={w} style={{ position: "absolute", left: 1210 + i * 310, width: 280, top: 634, textAlign: "center", fontSize: 32, color: c.dim }}>{w}</div>)}
      </div>
    );
  }
  return (
    <>
      <BigPage x={mix(1240, 560, apart)} y={mix(470, 440, apart)} rot={mix(-9, 0, apart)} scale={mix(0.86, 1, apart)} opacity={show * out} file={LUNA} seen={a} />
      <BigPage x={mix(1440, 1360, apart)} y={440} rot={mix(4, 0, apart)} opacity={show * out} file={BISCUIT} photo seen={b}
        mark={ramp(t, T.there, T.there + 0.5) * (1 - ramp(t, T.light, T.light + 0.5))} />
      {note(560, ramp(t, T.letters + 2.8, T.letters + 3.3), "Letters that a computer can copy", interpolateColors(t, [T.photo, T.photo + 0.5], [c.yellow, c.dim]))}
      {note(1360, ramp(t, T.photo + 3, T.photo + 3.5), "A photo, with no letters inside", c.red)}
    </>
  );
}

/* ---- the search ---- */
function Search({ x, y, w, opacity, typed, none, found }: Point & { w: number; opacity: number; typed: string; none: number; found: number }) {
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, opacity }}>
      <div style={{ fontSize: 27, color: c.dim }}>Search the patient files</div>
      <div style={{ marginTop: 16, height: 92, boxSizing: "border-box", borderRadius: 46, border: `2px solid ${c.blue}`, background: c.bg2, display: "flex", alignItems: "center", gap: 18, padding: "0 30px", fontSize: 34 }}>
        <svg width={30} height={30} viewBox="0 0 30 30" fill="none" stroke={c.blue} strokeWidth={3} strokeLinecap="round"><circle cx={13} cy={13} r={9} /><path d="M20 20l7 7" /></svg>
        {typed}
      </div>
      <div style={{ position: "absolute", left: 30, top: 172, fontSize: 36, color: c.red, opacity: none }}>No results</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 166, padding: "22px 30px", borderRadius: 14, background: c.yellow, color: c.onYellow, opacity: found, transform: `translateY(${(1 - found) * 20}px)` }}>
        <div style={{ fontSize: 42, fontWeight: 700 }}>Biscuit</div>
        <div style={{ fontSize: 33 }}>Allergy: penicillin</div>
      </div>
    </div>
  );
}

/* ---- the tracks ---- */
// false is a typed page and true is a scan. The last scan is Biscuit's page.
const KINDS = [false, false, true, false, false, false, true, false, false, true];
const FORK = { x: 590, y: 450 };
const COPY = { x: 980, y: 250 };
const VISION = { x: 980, y: 650 };
const slot = (i: number): Point => ({ x: 165 + (i % 2) * 110, y: 222 + Math.floor(i / 2) * 114 });

/** A point on a path of straight pieces, each taking the same time. */
const along = (path: Point[], k: number): Point => {
  const at = Math.min(path.length - 1.0001, Math.max(0, k * (path.length - 1)));
  const i = Math.floor(at);
  return fly(path[i], path[i + 1], at - i, 0);
};

function SmallPage({ x, y, scan, lit, opacity }: Point & { scan: boolean; lit: boolean; opacity: number }) {
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity} stroke={c.paperDim} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <rect x={-34} y={-44} width={68} height={88} rx={7} fill={lit ? c.yellow : c.paper} stroke="none" />
      {scan ? <><rect x={-22} y={-24} width={44} height={46} rx={4} /><path d="M-16 14 l11 -15 l8 8 l6 -8 l8 15" /><circle cx={-9} cy={-12} r={2} /></>
        : [-24, -8, 8, 24].map((ly, i) => <line key={ly} x1={-20} x2={i === 3 ? 4 : 20} y1={ly} y2={ly} />)}
    </g>
  );
}

/** What the vision model is paid to read. */
function Bill({ opacity, paid, sorted }: { opacity: number; paid: number[]; sorted: boolean }) {
  const wasted = paid.filter((i) => !KINDS[i]).length;
  return (
    <div style={{ position: "absolute", left: 1340, top: 520, width: 460, height: 300, boxSizing: "border-box", padding: "24px 30px", borderRadius: 12, background: c.paper, color: c.bg, opacity }}>
      <div style={{ fontSize: 28, color: c.paperDim }}>Vision model bill</div>
      <div style={{ marginTop: 4, fontSize: 42, fontWeight: 700 }}>{paid.length} {paid.length === 1 ? "page" : "pages"} read</div>
      <div style={{ marginTop: 14, display: "grid", gridTemplateColumns: "repeat(10, 1fr)", gap: 7 }}>
        {KINDS.map((_, i) => <span key={i} style={{ height: 46, borderRadius: 5, boxSizing: "border-box", border: `2px solid ${c.paperDim}`, background: paid[i] === undefined ? "none" : KINDS[paid[i]] ? c.blue : c.red }} />)}
      </div>
      <div style={{ marginTop: 18, fontSize: 30, fontWeight: 600 }}>
        {sorted ? (paid.length === 3 ? "Only the photos" : "") : wasted > 0 && <><span style={{ background: c.red, borderRadius: 5, padding: "2px 10px" }}>{wasted}</span> already had text</>}
      </div>
    </div>
  );
}

function Sorter({ t }: { t: number }) {
  const show = ramp(t, T.all, T.all + 0.6);
  const sorted = t >= T.sort;
  const fork = ramp(t, T.sort, T.sort + 0.7);
  // When each page leaves the pile, and when it reaches its reader.
  const leave = (i: number) => (sorted ? T.sort + 0.9 + i * 0.36 : T.all + 0.9 + i * 0.36);
  const arrive = (i: number) => leave(i) + 1.3;
  const paid = KINDS.map((_, i) => i).filter((i) => t >= arrive(i) && (!sorted || KINDS[i]));
  const bill = sorted ? ramp(t, T.sort + 0.3, T.sort + 0.7) : between(t, T.all + 0.3, T.sort, 0.3);
  const next = KINDS.findIndex((_, i) => t < leave(i) + 0.65);
  const up = next >= 0 && !KINDS[next];
  const track = { fill: "none", stroke: c.line2, strokeWidth: 8, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return show > 0 && (
    <div style={{ opacity: show }}>
      <Label x={120} y={120} opacity={1 - ramp(t, leave(9), leave(9) + 0.4) * (sorted ? 1 : 0)}>Ten patient files</Label>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <path {...track} d={`M345 450 H${FORK.x} L${VISION.x - 150} ${VISION.y}`} />
        <g opacity={fork}>
          <path {...track} d={`M${FORK.x} ${FORK.y} L${COPY.x - 150} ${COPY.y}`} />
          <path {...track} d={`M${COPY.x + 150} ${COPY.y} H1330`} />
          <path {...track} d={`M${VISION.x + 150} ${VISION.y} H1235 V330 H1330`} />
          <circle cx={FORK.x} cy={FORK.y} r={30} fill={c.bg3} stroke={c.blue} strokeWidth={5} />
          <line x1={FORK.x} y1={FORK.y} x2={FORK.x + 62} y2={FORK.y + (up ? -52 : 52)} stroke={c.blue} strokeWidth={9} strokeLinecap="round" />
        </g>
        {KINDS.map((scan, i) => {
          const from = leave(i);
          const biscuit = sorted && i === 9;
          const start = slot(i);
          const reader = sorted && !scan ? COPY : VISION;
          const first = Math.min(1, Math.max(0, (t - from) / 1.3));
          // After it has been read, a sorted page goes on to the search.
          const after = sorted ? Math.min(1, Math.max(0, (t - arrive(i) - 0.3) / 1.1)) : 0;
          const at = after > 0
            ? along(scan ? [VISION, { x: 1235, y: VISION.y }, { x: 1235, y: 330 }, { x: 1400, y: 330 }] : [COPY, { x: 1400, y: COPY.y }], after)
            : first > 0 ? along([start, FORK, reader], first) : start;
          const ready = sorted ? ramp(t, T.sort + 0.1 + i * 0.05, T.sort + 0.4 + i * 0.05) : 1;
          const gone = sorted ? 1 - ramp(after, 0.75, 0.95) : first < 1 ? 1 : 0;
          return <SmallPage key={i} {...at} scan={scan} lit={biscuit} opacity={ready * gone} />;
        })}
      </svg>
      {[{ at: COPY, name: "Copy the text", k: fork }, { at: VISION, name: "Vision model", k: 1 }].map((m) => (
        <div key={m.name} style={{ position: "absolute", left: m.at.x - 150, top: m.at.y - 62, width: 300, height: 124, boxSizing: "border-box", borderRadius: 18, border: `4px solid ${c.line2}`, background: c.line, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, fontWeight: 600, opacity: m.k }}>{m.name}</div>
      ))}
      <div style={{ position: "absolute", left: FORK.x - 150, width: 300, top: 520, textAlign: "center", fontSize: 30, color: c.blue, opacity: fork, transform: "translateX(-70px)" }}>Is there text?</div>
      <Bill opacity={bill} paid={paid} sorted={sorted} />
      <Search x={1340} y={130} w={460} opacity={fork} typed="penicillin allergy" none={1 - ramp(t, T.find - 0.1, T.find + 0.2)} found={ramp(t, T.find + 0.5, T.find + 1)} />
    </div>
  );
}

export function Scene({ t, ending }: SceneProps) {
  const typed = "penicillin allergy".slice(0, Math.round(ramp(t, 0.8, 2.8) * 18));
  return (
    <>
      <AbsoluteFill style={{ opacity: 1 - ramp(ending, 0, 0.5) }}>
        <Search x={120} y={250} w={720} opacity={ramp(t, 0.1, 0.6) * (1 - ramp(t, T.light - 0.3, T.light))} typed={typed} none={ramp(t, T.nothing, T.nothing + 0.3)} found={0} />
        <Sorter t={t} />
      </AbsoluteFill>
      <Pages t={t} ending={ending} />
    </>
  );
}
