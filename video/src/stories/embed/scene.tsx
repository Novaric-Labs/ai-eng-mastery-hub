import { AbsoluteFill } from "remotion";
import { between, c, Chart, fly, Label, mix, Page, ramp, Star, Wrong, type Point, type SceneProps } from "../kit";

// A search that matches words fails. The help pages then become positions on a
// star chart, and the question lands beside its answer. A second model's map is
// the same chart turned round, so a position from one is wrong on the other.

const T = { nothing: 4.2, page: 6, numbers: 11, map: 16, groups: 19.5, ask: 23.5, other: 28, wrong: 31.5, again: 36 };
const HUB = { x: 1400, y: 480 };
const R = 350;
const TURN = 180;

const PAGES: { name: string; x: number; y: number }[] = [
  { name: "Missing or late deliveries", x: -165, y: -140 },
  { name: "Track an order", x: -225, y: 20 },
  { name: "Change a delivery address", x: 10, y: -225 },
  { name: "Gift card balance", x: 165, y: 135 },
  { name: "Request a refund", x: 15, y: 215 },
  { name: "Ways to pay", x: 225, y: -10 },
];
const QUESTION = { x: -262, y: -146 };

/** A place on the first model's map, turned towards its place on the second. */
const place = (p: Point, turned: number): Point => {
  const a = (turned * TURN * Math.PI) / 180;
  return { x: HUB.x + p.x * Math.cos(a) - p.y * Math.sin(a), y: HUB.y + p.x * Math.sin(a) + p.y * Math.cos(a) };
};

function Search({ t }: { t: number }) {
  const moved = ramp(t, T.numbers - 0.6, T.numbers + 0.6);
  const typed = "my parcel never came".slice(0, Math.round(ramp(t, 0.8, 2.6) * 20));
  const none = ramp(t, T.nothing, T.nothing + 0.35) * (1 - ramp(t, T.ask + 1.4, T.ask + 1.8));
  const right = ramp(t, T.ask + 1.8, T.ask + 2.3) * (1 - ramp(t, T.wrong + 0.9, T.wrong + 1.2)) + ramp(t, T.again + 2.3, T.again + 2.8);
  const wrong = between(t, T.wrong + 1.2, T.again + 2.3, 0.3);
  const result = (k: number, name: string, good: boolean) => (
    <div style={{ position: "absolute", left: 0, top: 124, width: 560, boxSizing: "border-box", opacity: k, padding: "24px 28px", borderRadius: 12, fontSize: 34, lineHeight: 1.3, background: good ? c.yellow : c.bg2, color: good ? c.onYellow : c.text, border: `2px solid ${good ? c.yellow : c.line2}`, fontWeight: good ? 600 : 400 }}>
      {good ? name : <Wrong k={ramp(t, T.wrong + 1.6, T.wrong + 2.2)}>{name}</Wrong>}
    </div>
  );
  return (
    <div style={{ position: "absolute", left: 120, top: 236, width: 560, transformOrigin: "0 0", transform: `translate(${mix(470, 0, moved)}px, ${mix(-60, 0, moved)}px) scale(${mix(1.3, 1, moved)})` }}>
      <Label x={0} y={-50} opacity={ramp(t, 0.2, 0.7)}>Help search</Label>
      <div style={{ opacity: ramp(t, 0.3, 0.8), height: 92, boxSizing: "border-box", borderRadius: 46, border: `2px solid ${c.blue}`, background: c.bg2, display: "flex", alignItems: "center", gap: 18, padding: "0 30px", fontSize: 34 }}>
        <svg width={30} height={30} viewBox="0 0 30 30" fill="none" stroke={c.blue} strokeWidth={3} strokeLinecap="round"><circle cx={13} cy={13} r={9} /><path d="M20 20l7 7" /></svg>
        {typed}
      </div>
      <div style={{ position: "absolute", left: 30, top: 134, opacity: none, fontSize: 34, color: c.red }}>No results</div>
      {result(right, "Missing or late deliveries", true)}
      {result(wrong, "Gift card balance", false)}
    </div>
  );
}

/** The help page, first held up under the empty results, then read into numbers. */
function HelpPage({ t }: { t: number }) {
  const show = ramp(t, T.page, T.page + 0.6);
  const out = ramp(t, T.map, T.map + 0.7);
  if (!show || out === 1) return null;
  const moved = ramp(t, T.numbers - 0.6, T.numbers + 0.6);
  const numbers = ["0.12", "-0.48", "0.91", "0.07", "-0.33", "0.58", "-0.15", "0.74", "0.26", "-0.62", "0.39", "-0.04"];
  return (
    <>
      <div style={{ position: "absolute", left: mix(590, 790, moved), top: mix(540, 250, moved) + (1 - show) * 24, width: 740, opacity: show * (1 - out), background: c.paper, color: c.bg, borderRadius: 12, padding: "28px 36px 32px", boxSizing: "border-box" }}>
        <div style={{ fontSize: 27, color: c.paperDim }}>Help page</div>
        <div style={{ marginTop: 6, fontSize: 44, fontWeight: 600 }}>Missing or late deliveries</div>
      </div>
      <div style={{ position: "absolute", left: 790, top: 450, width: 740, display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, opacity: 1 - out }}>
        {numbers.map((n, i) => (
          <div key={i} style={{ opacity: ramp(t, T.numbers + 1 + i * 0.13, T.numbers + 1.4 + i * 0.13), textAlign: "center", padding: "16px 0", borderRadius: 8, background: c.bg3, color: c.blue, fontSize: 32, fontVariantNumeric: "tabular-nums" }}>{n}</div>
        ))}
        <div style={{ gridColumn: "1 / -1", color: c.dim, fontSize: 27, opacity: ramp(t, T.numbers + 2.8, T.numbers + 3.3) }}>and hundreds more</div>
      </div>
    </>
  );
}

function Map({ t, now, ending }: SceneProps) {
  const show = ramp(t, T.map + 0.2, T.map + 1.2);
  const other = ramp(t, T.other, T.other + 1.4);
  const moveAsk = ramp(t, T.wrong, T.wrong + 1);
  const moveDocs = ramp(t, T.again, T.again + 1.8);
  const ask = ramp(t, T.ask, T.ask + 1.2);
  const grouped = between(t, T.groups, T.ask, 0.6);
  const star = ask < 1 ? fly({ x: 640, y: 282 }, place(QUESTION, 0), ask) : place(QUESTION, moveAsk);
  const near = ramp(t, T.ask + 1.2, T.ask + 1.8) * (1 - ramp(t, T.wrong - 0.1, T.wrong + 0.3)) + ramp(t, T.again + 1.9, T.again + 2.4);
  const bad = between(t, T.wrong + 1, T.again + 0.3, 0.4);
  const spots = PAGES.map((p) => place(p, moveDocs));
  const link = (k: number, to: Point, color: string) => k > 0 && (
    <line x1={star.x} y1={star.y} x2={mix(star.x, to.x, k)} y2={mix(star.y, to.y, k)} stroke={color} strokeWidth={4} />
  );
  const label = 1 - ending;
  return (
    <>
      <Label x={1050} y={62} opacity={show * label * (1 - other)}>The model's map</Label>
      <Label x={1050} y={62} opacity={other * label * (1 - moveDocs)}>The new model's map, laid over the old one</Label>
      <Label x={1050} y={62} opacity={moveDocs * label}>The new model's map</Label>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Chart {...HUB} r={R} now={now} opacity={show * (1 - ending * 0.5)} />
        {/* the second model's map: the same sky, turned half-way round */}
        <g opacity={other * (1 - moveDocs) * label}>
          <circle cx={HUB.x} cy={HUB.y} r={R + 14} fill="none" stroke={c.red} strokeWidth={3} strokeDasharray="14 12" transform={`rotate(${other * TURN} ${HUB.x} ${HUB.y})`} />
          {PAGES.map((p, i) => {
            const at = place(p, other);
            return <circle key={i} cx={at.x} cy={at.y} r={30} fill="none" stroke={c.red} strokeWidth={2.5} strokeDasharray="6 7" opacity={0.75} />;
          })}
        </g>
        {[-1, 1].map((side) => (
          <ellipse key={side} cx={HUB.x + side * 125} cy={HUB.y + side * 115} rx={262} ry={138} fill={c.line2} opacity={grouped * 0.6} transform={`rotate(-45 ${HUB.x + side * 125} ${HUB.y + side * 115})`} />
        ))}
        {link(near, spots[0], c.yellow)}
        {link(bad, spots[3], c.red)}
        {PAGES.map((p, i) => {
          const k = ramp(t, T.map + 0.3 + i * 0.18, T.map + 1.5 + i * 0.18);
          const at = k < 1 ? fly({ x: 1160, y: 400 }, spots[i], k) : spots[i];
          const lit = i ? 0 : near;
          return <Page key={p.name} {...at} opacity={Math.min(1, k * 3) * (i ? 1 - ending * 0.5 : 1)} scale={1.15 + lit * 0.2} color={lit > 0.5 ? c.yellow : c.dim} fill={lit > 0.5 ? c.yellowFill : c.bg3} />;
        })}
        <Star {...star} scale={2.2 * ramp(t, T.ask, T.ask + 0.3)} />
      </svg>
      {PAGES.map((p, i) => (
        <div key={p.name} style={{ position: "absolute", left: spots[i].x - 170, width: 340, top: spots[i].y + 34, textAlign: "center", fontSize: 24, color: !i && near > 0.5 ? c.yellow : c.dim, fontWeight: !i && near > 0.5 ? 600 : 400, opacity: ramp(t, T.map + 1.5 + i * 0.18, T.map + 2 + i * 0.18) * label }}>{p.name}</div>
      ))}
    </>
  );
}

export function Scene({ t, now, ending }: SceneProps) {
  return (
    <>
      <Map t={t} now={now} ending={ending} />
      <AbsoluteFill style={{ opacity: 1 - ending }}>
        <Search t={t} />
        <HelpPage t={t} />
      </AbsoluteFill>
    </>
  );
}
