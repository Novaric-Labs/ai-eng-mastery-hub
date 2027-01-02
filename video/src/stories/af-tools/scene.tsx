import type { ReactNode } from "react";
import { AbsoluteFill } from "remotion";
import { between, c, Label, mix, ramp, Wrong, type SceneProps } from "../kit";

// Two app windows turn into two vans. They have the same engine, but only one
// has tools in the back. Rosa's van is on the left and Ana's is on the right,
// where the video ends.

const T = { split: 1.8, chart: 4, cant: 6.2, blame: 8.6, fine: 11, vans: 12.4, engine: 14.2, open: 18.6, tools: 21.2, reads: 23.2, empty: 25, paste: 31.4, hook: 36.4, ask: 40.6, close: 43.4 };
const ROSA = 120, ANA = 1000, VAN_Y = 400;

const ROWS = [["Rent", 1150], ["Groceries", 520], ["Power", 140], ["Phone", 85]] as const;
const money = (n: number) => n.toLocaleString("en-US");

/** The sisters' spreadsheet, 380 wide and 274 high. */
function Sheet({ x, y, scale = 1, opacity }: { x: number; y: number; scale?: number; opacity: number }) {
  return opacity > 0 && (
    <div style={{ position: "absolute", left: x, top: y, width: 380, height: 274, boxSizing: "border-box", padding: "16px 24px", borderRadius: 10, border: `2px solid ${c.line2}`, background: c.paper, color: c.bg, opacity, transformOrigin: "0 0", transform: `scale(${scale})` }}>
      <div style={{ fontSize: 32, fontWeight: 600, marginBottom: 6 }}>Household budget</div>
      {ROWS.map(([name, cost]) => (
        <div key={name} style={{ display: "flex", justifyContent: "space-between", borderTop: "2px solid #c3cde6", fontSize: 32, lineHeight: "44px" }}>
          <span>{name}</span><span>{money(cost)}</span>
        </div>
      ))}
    </div>
  );
}

/** What Ana's app makes of it, 680 by 310. The text stays readable at 0.8 scale. */
function Spending({ x, y, scale = 1, grow, opacity }: { x: number; y: number; scale?: number; grow: (i: number) => number; opacity: number }) {
  return opacity > 0 && (
    <svg width={680} height={310} style={{ position: "absolute", left: x, top: y, opacity, transformOrigin: "0 0", transform: `scale(${scale})` }}>
      <line x1={0} x2={680} y1={260} y2={260} stroke={c.line2} strokeWidth={3} />
      {ROWS.map(([name, cost], i) => {
        const h = (cost / 1150) * 210 * grow(i);
        return (
          <g key={name} textAnchor="middle" fontSize={31}>
            <rect x={25 + i * 170} y={260 - h} width={120} height={h} rx={6} fill={c.blue} />
            <text x={85 + i * 170} y={248 - h} fill={c.text} opacity={grow(i)}>{money(cost)}</text>
            <text x={85 + i * 170} y={298} fill={c.dim}>{name}</text>
          </g>
        );
      })}
    </svg>
  );
}

/** A chat bubble inside an 800 wide column. */
function Say({ x, y, mine, opacity, children }: { x: number; y: number; mine?: boolean; opacity: number; children: ReactNode }) {
  return opacity > 0 && (
    <div style={{ position: "absolute", left: x, top: y, width: 800, display: "flex", justifyContent: mine ? "flex-end" : "flex-start", opacity }}>
      <div style={{ maxWidth: 640, boxSizing: "border-box", padding: "18px 26px", borderRadius: 22, [mine ? "borderBottomRightRadius" : "borderBottomLeftRadius"]: 5, background: mine ? c.line : c.bg2, border: `2px solid ${mine ? c.line : c.line2}`, fontSize: 34, lineHeight: 1.3 }}>{children}</div>
    </div>
  );
}

/* ---- the van, drawn in its own 800 by 402 box ---- */
const HOOKS = [105, 280, 455];
const TOOLS: { name: string; art: (color: string) => ReactNode }[] = [
  { name: "Web search", art: (s) => <><circle cx={-8} cy={-8} r={34} /><ellipse cx={-8} cy={-8} rx={14} ry={34} /><path d="M-42 -8H26M17 17L42 42" /><path d="M17 17L42 42" strokeWidth={11} stroke={s} /></> },
  { name: "Calculator", art: (s) => <><rect x={-32} y={-44} width={64} height={88} rx={8} /><rect x={-20} y={-32} width={40} height={18} rx={3} fill={s} />{[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={-16 + (i % 3) * 16} cy={6 + Math.floor(i / 3) * 20} r={3.5} fill={s} />)}</> },
  { name: "File reader", art: () => <><path d="M-34 -44H10L30 -24V44H-34Z" /><path d="M10 -44V-24H30M-20 -8H14M-20 8H14M-20 24H2" /></> },
];

type VanProps = {
  x: number; y: number; scale?: number; opacity?: number;
  /** 0 is an app window, 1 is a van. */
  shape: number; engine: number; engineLit: number; open: number;
  tools?: { show: number; lit: number; lift: number }[];
  names?: number; empty?: number;
};

function Van({ x, y, scale = 1, opacity = 1, shape, engine, engineLit, open, tools, names = 1, empty = 0 }: VanProps) {
  const top = mix(-270, 0, shape), w = mix(800, 560, shape), h = mix(690, 340, shape);
  const cab = ramp(shape, 0.7, 1);
  const outline = cab > 0.5 ? c.blue : c.line2;
  const engineColor = engineLit > 0.5 ? c.yellow : c.blue;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
      <rect x={0} y={top} width={w} height={h} rx={20} fill={c.bg2} stroke={outline} strokeWidth={4} />
      <g opacity={cab}>
        <path d="M560 60H682Q708 60 718 84L754 176L786 190Q800 196 800 212V340H560Z" fill={c.bg2} stroke={outline} strokeWidth={4} strokeLinejoin="round" />
        <path d="M588 88H680L716 170H588Z" fill={c.line} />
        {/* the cargo space, its hooks, and the shutter that rolls up */}
        <rect x={24} y={24} width={512} height={262} rx={8} fill={c.bg} />
        <path d="M44 56H516" stroke={c.line2} strokeWidth={6} strokeLinecap="round" />
        {HOOKS.map((hx, i) => {
          const tool = tools?.[i];
          const color = tool && tool.lit > 0.5 ? c.yellow : c.blue;
          return (
            <g key={hx}>
              <path d={`M${hx} 56V76a8 8 0 0 0 16 0`} fill="none" stroke={c.line2} strokeWidth={5} strokeLinecap="round" />
              {tool && (
                <g opacity={tool.show}>
                  <g transform={`translate(${hx} ${138 + (1 - tool.show) * 24 + (1 - names) * 18 - tool.lift * 8}) scale(${1 + tool.lift * 0.16})`} fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">{TOOLS[i].art(color)}</g>
                  <text x={hx} y={238} textAnchor="middle" fontSize={28} fill={color} opacity={names}>{TOOLS[i].name}</text>
                </g>
              )}
            </g>
          );
        })}
        <text x={280} y={186} textAnchor="middle" fontSize={34} fill={c.dim} opacity={empty}>No tools</text>
        <g>
          <rect x={24} y={24} width={512} height={262 * (1 - open)} rx={8} fill={c.bg3} />
          {[0, 1, 2, 3, 4, 5].map((i) => <line key={i} x1={24} x2={536} y1={24 + (i + 1) * 40 * (1 - open)} y2={24 + (i + 1) * 40 * (1 - open)} stroke={c.line2} strokeWidth={2} opacity={1 - open} />)}
        </g>
        <g opacity={engine}>
          <path d="M640 204V192M672 204V192M704 204V192" stroke={engineColor} strokeWidth={8} strokeLinecap="round" />
          <rect x={602} y={204} width={166} height={74} rx={10} fill={c.bg} stroke={engineColor} strokeWidth={4} />
          <text x={685} y={252} textAnchor="middle" fontSize={33} fill={engineColor}>AI model</text>
        </g>
        {[140, 670].map((wx) => <g key={wx}><circle cx={wx} cy={350} r={50} fill={c.bg} stroke={outline} strokeWidth={5} /><circle cx={wx} cy={350} r={18} fill={c.line2} /></g>)}
      </g>
    </g>
  );
}

/** The opening: one file, two apps, two results. */
function Windows({ t }: { t: number }) {
  const show = 1 - ramp(t, T.vans - 0.4, T.vans);
  const k = ramp(t, T.split, T.split + 1.1);
  const file = ramp(t, 0.3, 0.8);
  return show > 0 && (
    <AbsoluteFill style={{ opacity: show }}>
      <Sheet x={mix(732, ROSA + 210, k)} y={mix(300, 170, k)} scale={mix(1.2, 1, k)} opacity={file} />
      <Sheet x={mix(732, ANA + 210, k)} y={mix(300, 170, k)} scale={mix(1.2, 1, k)} opacity={file} />
      <Spending x={ANA + 60} y={482} opacity={ramp(t, T.chart, T.chart + 0.4)} grow={(i) => ramp(t, T.chart + 0.4 + i * 0.25, T.chart + 1.1 + i * 0.25)} />
      <Say x={ROSA + 40} y={500} opacity={ramp(t, T.cant, T.cant + 0.4)}>I <Wrong k={ramp(t, T.cant + 0.6, T.cant + 1.2)}>can't open</Wrong> this file.</Say>
      <Say x={ROSA - 40} y={640} mine opacity={ramp(t, T.blame + 0.3, T.blame + 0.7) * (1 - ramp(t, T.fine - 0.3, T.fine))}>Did I do something wrong?</Say>
      <div style={{ position: "absolute", left: ROSA + 40, width: 720, top: 658, textAlign: "right", fontSize: 38, fontWeight: 600, color: c.yellow, opacity: ramp(t, T.fine + 0.2, T.fine + 0.6) }}>Rosa did nothing wrong.</div>
    </AbsoluteFill>
  );
}

/** Both engines are the same kind, so a line joins them. */
function SameEngine({ t }: { t: number }) {
  const k = ramp(t, T.engine + 1.2, T.engine + 2.4);
  const show = 1 - ramp(t, T.open - 0.3, T.open + 0.1);
  const [a, b, mid] = [ROSA + 685, ANA + 685, 1245];
  return show > 0 && k > 0 && (
    <AbsoluteFill style={{ opacity: show }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {[a, b].map((x) => <path key={x} d={`M${mid} 300H${x}V448`} fill="none" stroke={c.yellow} strokeWidth={4} pathLength={1} strokeDasharray={`${k} 1`} />)}
      </svg>
      <div style={{ position: "absolute", left: mid - 400, width: 800, top: 228, textAlign: "center", fontSize: 40, fontWeight: 600, color: c.yellow, opacity: ramp(t, T.engine + 1.2, T.engine + 1.7) }}>The same AI model</div>
    </AbsoluteFill>
  );
}

/** Rosa's file finds nothing to open it, so she pastes the numbers in. */
function RosaTries({ t }: { t: number }) {
  const into = between(t, T.empty + 1.5, T.empty + 3.7, 0.8);
  const file = between(t, T.empty + 0.5, T.paste + 0.2, 0.4);
  const dimmed = 1 - ramp(t, T.hook, T.hook + 0.6) * 0.65;
  return (
    <AbsoluteFill style={{ opacity: dimmed }}>
      <Sheet x={mix(ROSA, ROSA + 147, into)} y={mix(110, 465, into)} scale={mix(0.8, 0.7, into)} opacity={file} />
      <div style={{ position: "absolute", left: 470, top: 130, width: 430, fontSize: 34, lineHeight: 1.35, opacity: between(t, T.empty + 3.8, T.paste + 0.2, 0.4) }}>
        “We can talk about your budget, but I <Wrong k={ramp(t, T.empty + 4.3, T.empty + 4.9)}>can't open</Wrong> this file.”
      </div>
      <Say x={ROSA} y={80} mine opacity={ramp(t, T.paste + 0.5, T.paste + 0.9)}>Rent 1,150. Groceries 520.<br />Power 140. Phone 85.</Say>
      <Say x={ROSA} y={224} opacity={ramp(t, T.paste + 2.2, T.paste + 2.6)}>Rent and groceries cost the most.</Say>
    </AbsoluteFill>
  );
}

/** Ana's file goes through the reader. Later, a sum goes wrong until she asks for the calculator. */
function AnaTries({ t }: { t: number }) {
  const read = ramp(t, T.reads, T.reads + 0.8);
  const swap = T.ask - 0.3;
  const first = (a: number) => ramp(t, a, a + 0.4) * (1 - ramp(t, swap - 0.3, swap));
  return (
    <>
      <Sheet x={mix(ANA + 250, ANA + 400, read)} y={mix(110, 490, read)} scale={mix(0.8, 0.3, read)} opacity={ramp(t, T.open + 0.8, T.open + 1.2) * (1 - ramp(t, T.reads + 0.5, T.reads + 0.8))} />
      <Spending x={ANA + 128} y={84} scale={0.8} opacity={between(t, T.reads + 1, T.hook + 0.2, 0.3)} grow={(i) => ramp(t, T.reads + 1 + i * 0.12, T.reads + 1.6 + i * 0.12)} />
      <Say x={ANA} y={80} mine opacity={first(T.hook + 0.5)}>What do we spend in a year?</Say>
      <Say x={ANA} y={190} opacity={first(T.hook + 1.5)}>You spend <Wrong k={ramp(t, T.hook + 2, T.hook + 2.5)}>$22,470</Wrong> a year.</Say>
      <div style={{ position: "absolute", left: ANA + 4, top: 290, fontSize: 30, color: c.red, opacity: first(T.hook + 2.4) }}>The calculator wasn't used</div>
      <Say x={ANA} y={80} mine opacity={ramp(t, T.ask, T.ask + 0.4)}>Please use the calculator.</Say>
      <Say x={ANA} y={190} opacity={ramp(t, T.ask + 1.5, T.ask + 1.9)}>1,895 × 12 = <b>$22,740</b> a year</Say>
    </>
  );
}

export function Scene({ t, ending }: SceneProps) {
  const label = 1 - ending;
  const shape = ramp(t, T.vans, T.vans + 1.2);
  const appear = ramp(t, 0, 0.5);
  const engine = ramp(t, T.engine, T.engine + 0.5);
  const engineLit = between(t, T.engine, T.open, 0.3);
  const common = { shape, engine, engineLit };
  const labelY = mix(78, 348, shape);
  const using = ramp(t, T.ask + 0.5, T.ask + 1) * label;
  const tools = TOOLS.map((_, i) => {
    const at = T.open + 0.9 + i * 0.35; // hung up one after another
    const named = T.tools + i * 0.7;
    const reading = i === 2 ? between(t, T.reads, T.reads + 1.6, 0.3) + between(t, T.paste + 3, T.hook, 0.3) : 0;
    // the file reader lights up again for "an app that has the right tool"
    const calc = i === 1 ? using : 0;
    return { show: ramp(t, at, at + 0.4), lit: between(t, named, named + 0.7, 0.15) + reading + calc, lift: reading + calc };
  });
  const dimmed = 1 - ramp(t, T.hook, T.hook + 0.6) * 0.65;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Van {...common} x={ROSA} y={VAN_Y} opacity={appear * dimmed * label} open={ramp(t, T.empty, T.empty + 0.8)} empty={ramp(t, T.empty + 0.7, T.empty + 1.1) * (1 - ramp(t, T.empty + 1.4, T.empty + 1.7)) + ramp(t, T.empty + 3.8, T.empty + 4.2)} />
        <Van {...common} x={mix(ANA, 1200, ending)} y={mix(VAN_Y, 340, ending)} scale={mix(1, 0.75, ending)} opacity={appear} open={ramp(t, T.open, T.open + 0.8)} tools={tools} names={label} />
      </svg>
      <AbsoluteFill style={{ opacity: label }}>
        <Label x={ROSA} y={labelY} opacity={appear * dimmed}>Rosa's app</Label>
        <Label x={ANA} y={labelY} opacity={appear * (1 - ramp(ending, 0, 0.2))}>Ana's app</Label>
        <Windows t={t} />
        <SameEngine t={t} />
        <RosaTries t={t} />
        <AnaTries t={t} />
      </AbsoluteFill>
    </>
  );
}
