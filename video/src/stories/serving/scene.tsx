import { between, c, fly, Label, mix, Page, ramp, type Point, type SceneProps } from "../kit";

// People with screens, then the reason most of those screens stay blank: a chip's
// memory, seen as a floor. The model takes a fixed part of it, and every
// conversation covers more tiles with notes as it gets longer.

const T = { launch: 3.8, look: 10, notes: 16.2, full: 23, limit: 29.9, bits: 31.6, chip: 33.4, busy: 35.2 };
const ROOM = { x: 120, y: 170, w: 1120, h: 620 };
const COLS = 7;
const ANSWERS = ["It ends in May.", "Yes, you can.", "Ninety days.", "See page 12.", "No, it can't."];

const tile = (col: number, row: number): Point => ({ x: 644 + col * 88, y: 270 + row * 140 });
const queue = (i: number): Point => ({ x: 1345 + (i % 5) * 96, y: 270 + Math.floor(i / 5) * 140 });

/** Where a person ends up in the room: the first seven, then those who fit once the notes are shorter, then the rest. */
const home = (i: number) => (i < 7 ? tile(i, 3) : i < 14 ? tile(i - 7, 1) : tile(i - 14, 2));
const enters = (i: number) => (i < 5 ? T.notes + 0.2 + i * 0.15 : i < 7 ? T.full + 1.6 + (i - 5) * 0.2 : (i < 14 ? T.limit + 0.5 + (i - 7) * 0.06 : T.bits + 0.5 + (i - 14) * 0.06));

const Person = ({ color }: { color: string }) => (
  <g fill={color} stroke={c.bg} strokeWidth={5} paintOrder="stroke">
    <path d="M-27 32C-27 8 -15 -2 0 -2C15 -2 27 8 27 32Z" />
    <circle cy={-20} r={15} />
  </g>
);

/** A screen above someone's head. Blank ones only show waiting dots. */
function Screen({ i, t, now }: { i: number; t: number; now: number }) {
  const small = ramp(t, T.launch, T.launch + 0.7);
  const answer = i < 5 ? 1 - ramp(t, T.launch - 0.2, T.launch + 0.1) : 0;
  const result = ramp(t, T.launch + 2.6, T.launch + 3.1);
  const blank = i >= 7;
  return (
    <g>
      <rect x={-62} y={-132} width={124} height={80} rx={8} fill={c.bg2} stroke={blank && result > 0.5 ? c.red : c.blue} strokeWidth={2.5} />
      {i < 5 && <text y={-87} textAnchor="middle" fontSize={15} fill={c.text} opacity={answer * ramp(t, 0.5 + i * 0.35, 0.8 + i * 0.35)}>{ANSWERS[i]}</text>}
      {blank || result < 0.5
        ? [0, 1, 2].map((d) => <circle key={d} cx={(d - 1) * 18} cy={-92} r={4.5} fill={c.dim} opacity={small * (0.3 + 0.6 * Math.max(0, Math.sin(now * 5 - d)))} />)
        : [0, 1, 2].map((l) => <line key={l} x1={-42} x2={l === 2 ? 8 : 42} y1={-112 + l * 20} y2={-112 + l * 20} stroke={c.text} strokeWidth={5} strokeLinecap="round" opacity={result} />)}
    </g>
  );
}

function People({ t, now }: { t: number; now: number }) {
  const small = ramp(t, T.launch, T.launch + 0.9);
  const screens = 1 - ramp(t, T.look, T.look + 0.3);
  return (
    <>
      {Array.from({ length: 20 }, (_, i) => {
        const demo = i < 5;
        // In front of their screens: a row of five, then two rows of ten.
        const crowd = { x: 195 + (i % 10) * 170, y: i < 10 ? 330 : 690 };
        const first = demo ? { x: mix(360 + i * 300, crowd.x, small), y: mix(580, crowd.y, small) } : crowd;
        const shown = demo ? ramp(t, 0.1 + i * 0.12, 0.5 + i * 0.12) : ramp(t, T.launch + 0.5 + i * 0.05, T.launch + 0.9 + i * 0.05) * screens;
        // Waiting at the edge of the room, then inside it.
        const spot = queue(demo ? i : i < 7 ? i : i - 7);
        const back = demo ? 1 : between(t, T.full + (i < 7 ? 0.6 : 2.4 + (i - 7) * 0.08), 99, 0.4);
        const toSpot = demo ? ramp(t, T.look + 0.2, T.look + 1.2) : t > T.look + 1 ? 1 : 0;
        const go = ramp(t, enters(i), enters(i) + 0.9);
        const wait = { x: mix(first.x, spot.x, toSpot), y: mix(first.y, spot.y, toSpot) };
        const at = go > 0 ? fly(wait, home(i), go, 30) : wait;
        const scale = mix(demo ? mix(2, 1.25, small) : 1.25, 1, toSpot);
        const opacity = t < T.look + 1 ? shown : back;
        const stuck = i >= 7 && t > T.full && go < 0.5;
        return opacity > 0 && (
          <g key={i} transform={`translate(${at.x} ${at.y}) scale(${scale})`} opacity={opacity}>
            {screens > 0 && <g opacity={screens}><Screen i={i} t={t} now={now} /></g>}
            <Person color={stuck ? c.red : c.blue} />
            <g opacity={screens * ramp(t, T.launch + 1.3 + i * 0.05, T.launch + 1.6 + i * 0.05)}>
              {[6, 3, 0].map((d) => <Page key={d} x={44 + d} y={10 - d} scale={0.8} color={c.paperDim} fill={c.paper} />)}
            </g>
          </g>
        );
      })}
    </>
  );
}

/** One tile covered with notes. */
const Sheet = ({ at, k }: { at: Point; k: number }) => k > 0 && (
  <g transform={`translate(${at.x} ${at.y + (1 - k) * 30})`} opacity={k}>
    <rect x={-39} y={-64} width={78} height={128} rx={5} fill={c.paper} />
    {[-48, -34, -20, -6, 8, 22, 36, 50].map((y, i) => <line key={y} x1={-28} x2={i % 3 === 2 ? 8 : 28} y1={y} y2={y} stroke={c.dim} strokeWidth={3} strokeLinecap="round" />)}
  </g>
);

/** The memory: the model on the left, and free tiles beside it. */
function Floor({ now, free }: { now: number; free: (col: number, row: number) => number }) {
  return (
    <>
      <rect x={ROOM.x} y={ROOM.y} width={ROOM.w} height={ROOM.h} rx={16} fill={c.bg2} stroke={c.line2} strokeWidth={3} />
      {Array.from({ length: COLS * 4 }, (_, i) => {
        const [col, row] = [i % COLS, Math.floor(i / COLS)];
        const at = tile(col, row);
        const k = free(col, row);
        return (
          <g key={i}>
            <rect x={at.x - 39} y={at.y - 64} width={78} height={128} rx={5} fill={c.bg} stroke={c.line} strokeWidth={2} />
            <rect x={at.x - 39} y={at.y - 64} width={78} height={128} rx={5} fill={c.yellowFill} stroke={c.yellow} strokeWidth={4} opacity={k} />
          </g>
        );
      })}
      <rect x={150} y={206} width={425} height={548} rx={14} fill={c.line} stroke={c.blue} strokeWidth={3} />
      {[300, 660].map((y) => [255, 470].map((x) => (
        <g key={`${x}${y}`} transform={`translate(${x} ${y})`} stroke={c.blue} strokeWidth={3} fill={c.bg3}>
          <circle r={66} />
          <g transform={`rotate(${now * 50})`} strokeWidth={9} strokeLinecap="round">
            {[0, 60, 120].map((a) => <line key={a} y1={-44} y2={44} transform={`rotate(${a})`} />)}
          </g>
        </g>
      )))}
    </>
  );
}

/** What the notes are, before there are too many of them. */
function NotesCard({ t }: { t: number }) {
  const show = between(t, T.notes + 1.5, T.full + 0.4, 0.4);
  const line = (from: number) => ramp(t, T.notes + from, T.notes + from + 0.4);
  return show > 0 && (
    <div style={{ position: "absolute", left: 1290, top: 250, width: 510, boxSizing: "border-box", opacity: show, background: c.paper, color: c.bg, borderRadius: 12, padding: "30px 36px 36px", fontSize: 34, lineHeight: 1.35 }}>
      <div style={{ fontSize: 27, color: c.paperDim }}>Notes on one short chat</div>
      <div style={{ marginTop: 16, opacity: line(2) }}>They asked when it ends.</div>
      <div style={{ marginTop: 10, opacity: line(3) }}>It ends in May.</div>
      <div style={{ marginTop: 10, opacity: line(4) }}>They said thanks.</div>
    </div>
  );
}

export function Scene({ t, now, ending }: SceneProps) {
  const room = ramp(t, T.look + 0.9, T.look + 1.6);
  const limit = ramp(t, T.limit, T.limit + 0.5);
  const bits = ramp(t, T.bits, T.bits + 0.5);
  const second = ramp(t, T.chip, T.chip + 0.6) * (1 - ramp(ending, 0, 0.25));
  const busy = (n: number) => ramp(t, T.busy + 0.3 + n * 0.14, T.busy + 0.7 + n * 0.14);
  /** How much of a tile is covered with somebody's notes. */
  const notes = (col: number, row: number) => {
    const long = ramp(t, T.full + 0.3 + (col > 4 ? 1.9 : 0) + (3 - row) * 0.35, T.full + 0.7 + (col > 4 ? 1.9 : 0) + (3 - row) * 0.35);
    const arrived = (i: number) => ramp(t, enters(i) + 0.5, enters(i) + 0.9);
    if (row === 3) return arrived(col);
    if (row === 2) return long * (1 - bits) + (col < 6 ? arrived(14 + col) : 0);
    return long * (1 - limit) + arrived(7 + col) * (row ? 1 : 1 - bits);
  };
  const waiting = t < T.limit + 0.9 ? 13 : t < T.bits + 0.9 ? 6 : 0;
  // At the end, the labels and the second chip go first, and then the room moves into their place.
  const away = ramp(ending, 0.25, 1);
  const label = 1 - ramp(ending, 0, 0.25);
  const size = mix(1, 600 / ROOM.w, away);
  const same = ramp(t, T.look + 3, T.look + 3.5);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(${mix(0, 1200 - ROOM.x * size, away)} ${mix(0, 470 - 480 * size, away)}) scale(${size})`}>
          <g opacity={room}>
            <Floor now={now} free={(col, row) => (row === 0 ? busy(col) : row === 2 && col === 6 ? busy(7) : 0)} />
            {Array.from({ length: COLS * 4 }, (_, i) => <Sheet key={i} at={tile(i % COLS, Math.floor(i / COLS))} k={notes(i % COLS, Math.floor(i / COLS))} />)}
          </g>
          <People t={t} now={now} />
        </g>
        {/* the same room again, smaller, with the same model in it */}
        {second > 0 && (
          <g opacity={second} transform="translate(1235.4 262) scale(.455)">
            <Floor now={now} free={(col, row) => busy(2 + col + (3 - row))} />
          </g>
        )}
      </svg>
      <Label x={120} y={112} opacity={room * label}>The chip's memory</Label>
      <div style={{ position: "absolute", left: 150, top: mix(452, 428, same), width: 425, textAlign: "center", fontSize: 46, fontWeight: 600, opacity: room * label }}>The model</div>
      <div style={{ position: "absolute", left: 150, top: 494, width: 425, textAlign: "center", fontSize: 30, color: t < T.notes ? c.yellow : c.dim, opacity: same * label }}>Always the same size</div>
      <Label x={1317} y={112} opacity={between(t, T.look + 1.2, T.notes + 0.2, 0.3)}>The five people from the demo</Label>
      <NotesCard t={t} />
      <div style={{ position: "absolute", left: 1297, top: 112, fontSize: 27, color: waiting ? c.red : c.dim, opacity: between(t, T.full + 2.4, T.chip - 0.1, 0.3) }}>Waiting: {waiting}</div>
      <Label x={1290} y={280} opacity={second}>A second chip</Label>
    </>
  );
}
