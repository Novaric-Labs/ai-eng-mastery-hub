import { AbsoluteFill, random } from "remotion";
import { between, c, Chart, fly, Label, Meter, mix, Page, ramp, Star, type Point, type SceneProps } from "../kit";

// The passages are a sky of dots around the question. First every dot is
// checked in turn. Then links appear, and the search hops along them.

const T = { all: 4, links: 9.5, hop: 14.5, fast: 20, miss: 22.4, measure: 25, lose: 30, rebuild: 34 };
const HUB = { x: 1400, y: 480 };
const R = 350;
const QUESTION = { x: HUB.x + 70, y: HUB.y + 60 };
const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

const DOTS: Point[] = (() => {
  const out: Point[] = [];
  for (let i = 0; out.length < 150 && i < 9000; i++) {
    const a = random(`va${i}`) * Math.PI * 2;
    const r = Math.sqrt(random(`vr${i}`)) * (R - 16);
    const p = { x: HUB.x + Math.cos(a) * r, y: HUB.y + Math.sin(a) * r };
    if (dist(p, QUESTION) > 34 && out.every((q) => dist(p, q) > 38)) out.push(p);
  }
  return out;
})();
const LINKS = DOTS.flatMap((p, i) =>
  DOTS.map((q, j) => ({ j, d: dist(p, q) })).filter(({ j }) => j !== i).sort((a, b) => a.d - b.d).slice(0, 3)
    .map(({ j }) => [Math.min(i, j), Math.max(i, j)] as const),
).filter(([a, b], i, all) => all.findIndex(([x, y]) => x === a && y === b) === i);
/** The ten closest dots. The quick search misses the eighth. */
const TEN = DOTS.map((p, i) => ({ i, d: dist(p, QUESTION) })).sort((a, b) => a.d - b.d).slice(0, 10).map(({ i }) => i);
const MISSED = TEN[7];
/** From the far edge, always step to the linked dot that is closest to the question. */
const PATH = (() => {
  const next = DOTS.map((_, i) => LINKS.flatMap(([a, b]) => (a === i ? [b] : b === i ? [a] : [])));
  const walk = (from: number) => {
    const path = [from];
    for (;;) {
      const at = path[path.length - 1];
      const best = next[at].reduce((m, n) => (dist(DOTS[n], QUESTION) < dist(DOTS[m], QUESTION) ? n : m), at);
      if (best === at) return path;
      path.push(best);
    }
  };
  return DOTS.map((_, i) => walk(i)).filter((p) => p[p.length - 1] === TEN[0] && !p.includes(MISSED))
    .sort((a, b) => dist(DOTS[b[0]], QUESTION) - dist(DOTS[a[0]], QUESTION))[0];
})();

const Row = ({ name, value, color = c.text, opacity }: { name: string; value: string; color?: string; opacity: number }) => (
  <div style={{ opacity, display: "flex", justifyContent: "space-between", alignItems: "baseline", padding: "20px 0", borderBottom: `2px solid ${c.line}`, fontSize: 32 }}>
    <span style={{ color: c.dim }}>{name}</span>
    <b style={{ color, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>{value}</b>
  </div>
);

function Panel({ t }: { t: number }) {
  const checked = ramp(t, T.all + 0.2, T.links - 0.6);
  const slow = between(t, T.all, T.links, 0.4);
  const link = between(t, T.links + 0.3, T.hop, 0.4);
  const lost = between(t, T.lose + 1, T.rebuild, 0.4);
  const quick = between(t, T.hop, T.measure, 0.4);
  const compare = between(t, T.measure, T.lose, 0.4);
  const hopped = ramp(t, T.hop + 0.3, T.fast - 1);
  const box = (k: number, title: string, children: React.ReactNode) => k > 0 && (
    <div style={{ position: "absolute", left: 120, top: 440, width: 640, opacity: k }}>
      <div style={{ fontSize: 38, fontWeight: 600, marginBottom: 18 }}>{title}</div>
      {children}
    </div>
  );
  return (
    <>
      {box(slow, "Check every passage", <>
        <Row name="Passages checked" value={Math.round(checked * 50_000_000).toLocaleString("en-US")} opacity={1} />
        <div style={{ marginTop: 44 }}><Meter k={checked} label="Waiting time" color={checked > 0.6 ? c.red : c.blue} /></div>
      </>)}
      {box(link, "Link each one to its neighbors", <Row name="Links per passage" value="A handful" opacity={1} />)}
      {box(quick, "Follow the links", <>
        <Row name="Passages checked" value={hopped > 0.02 ? "A few thousand" : "0"} opacity={1} />
        <div style={{ marginTop: 44 }}><Meter k={hopped * 0.05} label="Waiting time" /></div>
      </>)}
      {box(compare, "The ten closest passages", <>
        <Row name="Exact search found" value="10" opacity={ramp(t, T.measure + 0.5, T.measure + 0.9)} />
        <Row name="The index found" value="9" opacity={ramp(t, T.measure + 1.3, T.measure + 1.7)} />
        <Row name="So it finds" value="90%" color={c.yellow} opacity={ramp(t, T.measure + 2.3, T.measure + 2.8)} />
      </>)}
      {box(lost, "The index is damaged", <Row name="Passages left" value="None" color={c.red} opacity={1} />)}
    </>
  );
}

/** Where the text really lives. */
function Originals({ t }: { t: number }) {
  const show = ramp(t, T.rebuild, T.rebuild + 0.7);
  return show > 0 && (
    <div style={{ position: "absolute", left: 120, top: 290 + (1 - show) * 20, width: 640, height: 330, boxSizing: "border-box", opacity: show, borderRadius: 16, border: `2px solid ${c.yellow}`, background: c.bg2, padding: "30px 36px" }}>
      <div style={{ fontSize: 38, fontWeight: 600 }}>Your main database</div>
      <div style={{ marginTop: 6, fontSize: 28, color: c.dim }}>The original text and its permissions</div>
      <svg width={560} height={130} style={{ marginTop: 34, overflow: "visible" }}>
        {Array.from({ length: 9 }, (_, i) => <Page key={i} x={24 + i * 62} y={50} scale={1.3} color={c.yellow} fill={c.yellowFill} />)}
      </svg>
    </div>
  );
}

function Sky({ t, now, ending }: SceneProps) {
  const show = ramp(t, 0.2, 1.2);
  const sweep = ramp(t, T.all + 0.2, T.links - 0.6);
  const links = ramp(t, T.links + 0.3, T.links + 2.6);
  const steps = PATH.length - 1;
  const hop = ramp(t, T.hop + 0.3, T.fast - 1) * steps;
  const tenOn = ramp(t, T.fast, T.fast + 0.6);
  const missOn = ramp(t, T.miss, T.miss + 0.3);
  const gone = ramp(t, T.lose + 0.8, T.lose + 2.4);
  const back = ramp(t, T.rebuild + 0.9, T.rebuild + 4);
  const linkFade = links * (1 - gone) + ramp(t, T.rebuild + 3.4, T.rebuild + 4.6);
  const result = tenOn * (1 - ramp(t, T.lose, T.lose + 0.6));
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      <Chart {...HUB} r={R} now={now} opacity={show * (1 - ending * 0.3)} />
      <g stroke={c.line2} strokeWidth={2}>
        {LINKS.map(([a, b], i) => {
          const k = Math.min(1, Math.max(0, links * 1.6 - random(`l${i}`) * 0.6));
          return k > 0 && <line key={i} x1={DOTS[a].x} y1={DOTS[a].y} x2={mix(DOTS[a].x, DOTS[b].x, k)} y2={mix(DOTS[a].y, DOTS[b].y, k)} opacity={linkFade * 0.9} />;
        })}
      </g>
      {DOTS.map((p, i) => {
        const order = i / DOTS.length;
        const checked = sweep > order && t < T.links + 0.4;
        const inTen = TEN.includes(i);
        const on = inTen && i !== MISSED ? result : 0;
        const drop = Math.min(1, Math.max(0, gone * 1.5 - random(`g${i}`) * 0.5));
        const k = Math.min(1, Math.max(0, back * 1.5 - random(`b${i}`) * 0.5));
        const alive = k > 0 ? 1 : 1 - drop;
        const at = k > 0 ? fly({ x: 700, y: 540 }, p, k, 50) : { x: p.x, y: p.y + drop * 90 };
        return <circle key={i} cx={at.x} cy={at.y} r={(checked ? 8 : 6.5) + on * 4} fill={on > 0.5 ? c.yellow : checked ? c.blue : c.dim}
          opacity={show * alive * (result && !inTen ? 1 - result * 0.55 : 1) * (1 - ending * 0.25)} />;
      })}
      {/* the hops */}
      {PATH.slice(1).map((n, i) => {
        const k = Math.min(1, Math.max(0, hop - i));
        const a = DOTS[PATH[i]], b = DOTS[n];
        return k > 0 && <line key={n} x1={a.x} y1={a.y} x2={mix(a.x, b.x, k)} y2={mix(a.y, b.y, k)} stroke={c.yellow} strokeWidth={5} strokeLinecap="round" opacity={1 - ramp(t, T.measure, T.measure + 0.6)} />;
      })}
      {t > T.hop && <circle cx={DOTS[PATH[0]].x} cy={DOTS[PATH[0]].y} r={13} fill="none" stroke={c.yellow} strokeWidth={4} opacity={between(t, T.hop, T.fast, 0.3)} />}
      <circle cx={DOTS[MISSED].x} cy={DOTS[MISSED].y} r={mix(40, 17, missOn)} fill="none" stroke={c.red} strokeWidth={4} opacity={missOn * (1 - ramp(t, T.lose, T.lose + 0.6))} />
      <Star {...QUESTION} scale={2.2 * ramp(t, 1.8, 2.4)} />
    </svg>
  );
}

export function Scene({ t, now, ending }: SceneProps) {
  const asked = between(t, 1.5, T.lose + 0.6, 0.5);
  return (
    <>
      <Sky t={t} now={now} ending={ending} />
      <AbsoluteFill style={{ opacity: 1 - ending }}>
        <Label x={1050} y={70} opacity={ramp(t, 0.4, 1) * (1 - ramp(t, T.links, T.links + 0.5))}>50 million passages</Label>
        <Label x={1050} y={70} opacity={ramp(t, T.links + 0.2, T.links + 0.8)}>The vector index</Label>
        <Label x={120} y={186} opacity={asked}>Question</Label>
        <div style={{ position: "absolute", left: 120, top: 230, width: 620, fontSize: 48, lineHeight: 1.25, fontWeight: 600, textWrap: "balance", opacity: asked } as React.CSSProperties}>Can I return a gift without a receipt?</div>
        <Panel t={t} />
        <Originals t={t} />
      </AbsoluteFill>
    </>
  );
}
