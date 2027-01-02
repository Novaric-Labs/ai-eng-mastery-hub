import { AbsoluteFill } from "remotion";
import { between, c, display, Label, mix, ramp, type SceneProps } from "../kit";

// Requests go right, money slides out through a door to the customer, and
// replies come back on the lower lane. The same story runs twice: first without
// a label, when the door opens twice, and then with one, when it opens once.

const T = { ask: 0.6, send: 3, pay: 5.6, lost: 8.8, retry: 9.8, again: 13, twice: 15.9, silence: 17.3, label: 20.3, first: 24.7, second: 29.1, shut: 34, answer: 35.4, order: 39.1, end: 43.8 };
const SHOP = { x: 120, w: 370 };
const BANK = { x: 910, y: 190, w: 290, h: 600 };
const BUYER = { x: 1480, y: 190, w: 320, h: 600 };
const SEND = 500;
const REPLY = 690;
const DOOR = BANK.x + BANK.w;

/** Each request: when it leaves, when it arrives, and whether it has a label. */
const TRIES = [
  { from: T.send, to: T.pay, tag: false },
  { from: T.retry + 1, to: T.again, tag: false },
  { from: T.first, to: T.first + 1.5, tag: true },
  { from: T.second + 2.3, to: T.second + 4, tag: true },
];
/** Each time money goes out. The first two belong to the run without a label. */
const PAYMENTS = [
  { at: T.pay + 0.4, gone: T.label, y: 350 },
  { at: T.again + 0.4, gone: T.label, y: 490 },
  { at: T.first + 1.8, gone: 99, y: 350 },
];
/** Each reply. Only the last one reaches the shop. */
const REPLIES = [
  { at: T.pay + 1.5, lost: T.lost - 0.3 },
  { at: T.second - 0.3, lost: T.second + 1 },
  { at: T.answer + 0.2, lost: 0 },
];

/** The refund's label. `ink` fades its text when the picture gets too small to read. */
const Tag = ({ children, style, ink = 1 }: { children: string; style?: React.CSSProperties; ink?: number }) => (
  <span style={{ display: "inline-block", padding: "5px 16px", borderRadius: 8, background: c.yellow, color: c.onYellow, fontSize: 27, lineHeight: "34px", fontWeight: 600, whiteSpace: "nowrap", ...style }}><span style={{ opacity: ink }}>{children}</span></span>
);
const Card = ({ x, y, w, h, color = c.line2, children }: { x: number; y: number; w: number; h: number; color?: string; children?: React.ReactNode }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, boxSizing: "border-box", borderRadius: 16, border: `3px solid ${color}`, background: c.bg2 }}>{children}</div>
);

type Line = { from: number; to: number; text: string; color?: string };
/** A text that changes over time, with a short gap between two texts. */
const Status = ({ t, lines, top = 84 }: { t: number; lines: Line[]; top?: number }) => (
  <>
    {lines.map((l) => (
      <div key={l.from} style={{ position: "absolute", left: 30, top, fontSize: 32, lineHeight: 1.3, whiteSpace: "pre", color: l.color ?? c.text, opacity: between(t, l.from, l.to, 0.25) }}>{l.text}</div>
    ))}
  </>
);

function Shop({ t }: { t: number }) {
  const name = { position: "absolute", left: 30, top: 26, fontFamily: display, fontSize: 36, fontWeight: 600 } as const;
  const tag = ramp(t, T.label + 1.2, T.label + 1.7);
  const arrow = ramp(t, T.ask + 1, T.ask + 1.6);
  return (
    <div style={{ opacity: ramp(t, 0, 0.5) }}>
      <Label x={SHOP.x} y={132}>Shoe store</Label>
      <Card x={SHOP.x} y={190} w={SHOP.w} h={190}>
        <div style={name}>The model asks</div>
        <div style={{ position: "absolute", left: 30, top: 92, fontSize: 32, whiteSpace: "nowrap", opacity: ramp(t, T.ask, T.ask + 0.5) }}>“Refund $80 to Kim.”</div>
      </Card>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: arrow }} fill="none" stroke={c.blue} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round">
        <path d={`M${SHOP.x + SHOP.w / 2} 390v36m-12-12l12 12l12-12`} />
      </svg>
      <Card x={SHOP.x} y={440} w={SHOP.w} h={350}>
        <div style={name}>Your code acts</div>
        <Status t={t} lines={[
          { from: T.send - 0.5, to: T.pay, text: "Sends the refund" },
          { from: T.pay + 0.3, to: T.lost + 0.3, text: "Waits for a reply" },
          { from: T.lost + 0.6, to: T.retry + 0.9, text: "Hears nothing", color: c.red },
          { from: T.retry + 1.2, to: T.label - 0.1, text: "Tries again" },
          { from: T.label + 0.5, to: T.first - 0.1, text: "Labels the refund" },
          { from: T.first + 0.2, to: T.second + 1, text: "Sends the refund" },
          { from: T.second + 1.3, to: T.answer + 1.3, text: "Tries again" },
          { from: T.answer + 1.6, to: 99, text: "Gets the answer" },
        ]} />
        <Tag style={{ position: "absolute", left: 30, top: 160 + (1 - tag) * 16, opacity: tag }}>Refund 5520</Tag>
      </Card>
    </div>
  );
}

/** The requests on the upper lane and the replies on the lower one. */
function Lanes({ t }: { t: number }) {
  const start = SHOP.x + SHOP.w + 20;
  const lanes = ramp(t, 1.4, 2);
  return (
    <>
      <Label x={SHOP.x + SHOP.w + 50} y={132} opacity={between(t, T.label + 0.4, T.order, 0.3)}>Once more, with a label</Label>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: lanes }} stroke={c.line} strokeWidth={4} strokeDasharray="4 14" strokeLinecap="round">
        <line x1={start} x2={BANK.x - 16} y1={SEND} y2={SEND} />
        <line x1={start} x2={BANK.x - 16} y1={REPLY} y2={REPLY} />
      </svg>
      {TRIES.map(({ from, to, tag }, i) => {
        const k = ramp(t, from + 0.3, to);
        const o = ramp(t, from, from + 0.3) * (1 - ramp(t, to - 0.25, to));
        return o > 0 && (
          <div key={i} style={{ position: "absolute", left: mix(start, BANK.x - 236, k), top: SEND - 62, width: 220, height: tag ? 142 : 116, boxSizing: "border-box", borderRadius: 10, background: c.paper, color: c.bg, textAlign: "center", opacity: o }}>
            <div style={{ marginTop: 12, fontSize: 26, color: c.paperDim }}>{i % 2 ? "Second try" : "First try"}</div>
            <div style={{ fontSize: 34, lineHeight: "42px", fontWeight: 600 }}>Refund $80</div>
            {tag && <Tag style={{ marginTop: 6 }}>Refund 5520</Tag>}
          </div>
        );
      })}
      {/* the outline of the reply that never arrived: the payment did happen */}
      <div style={{ position: "absolute", left: 613, top: REPLY - 32, width: 174, height: 64, boxSizing: "border-box", borderRadius: 10, border: `3px dashed ${c.red}`, background: c.bg, textAlign: "center", fontSize: 32, lineHeight: "58px", opacity: between(t, T.silence + 0.7, T.label, 0.4) }}>$80 paid</div>
      {REPLIES.map(({ at, lost }, i) => {
        // A lost reply stops halfway, drops and fades. The last one goes all the way.
        const drop = lost ? ramp(t, lost, lost + 0.4) : 0;
        const k = lost ? ramp(t, at, lost) * 0.5 : ramp(t, at, at + 1.3);
        const o = ramp(t, at, at + 0.25) * (lost ? 1 - ramp(t, lost, lost + 0.4) : 1 - ramp(t, at + 1.2, at + 1.5));
        const x = mix(BANK.x - 190, start, k);
        return (
          <div key={i}>
            {o > 0 && <div style={{ position: "absolute", left: x, top: REPLY - 32 + drop * 30, transform: `rotate(${drop * -14}deg)`, width: 174, height: 64, borderRadius: 10, background: c.paper, color: c.bg, textAlign: "center", fontSize: 32, lineHeight: "64px", fontWeight: 600, opacity: o }}>$80 paid</div>}
            {lost > 0 && (
              <div style={{ position: "absolute", left: start, width: BANK.x - 20 - start, top: REPLY + 38, textAlign: "center", fontSize: 32, color: c.red, opacity: between(t, lost + 0.5, i ? T.answer : T.label, 0.3) }}>The reply is lost</div>
            )}
          </div>
        );
      })}
    </>
  );
}

/** The payment company, with its door and the labels it remembers. */
function Bank({ t, ending }: { t: number; ending: number }) {
  const show = ramp(t, 1, 1.6);
  const open = PAYMENTS.reduce((sum, p) => sum + between(t, p.at - 0.4, p.at + 1.2, 0.4), 0);
  const kept = ramp(t, T.first + 2.6, T.first + 3.1);
  const match = ramp(t, T.second + 4, T.second + 4.4) * (1 - ending);
  const shut = between(t, T.shut, T.order, 0.3);
  const gate = { y: SEND - 90, h: 180 };
  return (
    <div style={{ opacity: show }}>
      <Label x={BANK.x} y={132} opacity={1 - ending}>Payment company</Label>
      <Card x={BANK.x} y={BANK.y} w={BANK.w} h={BANK.h} color={c.blue}>
        <div style={{ position: "absolute", left: 30, top: 26, fontSize: 28, lineHeight: 1.3, color: c.dim, opacity: ramp(t, T.first + 2.2, T.first + 2.6) * (1 - ending) }}>Already paid</div>
        <Tag ink={1 - ending} style={{ position: "absolute", left: 30, top: 84, opacity: kept, boxShadow: `0 0 0 ${match * 5}px ${c.bg2}, 0 0 0 ${match * 9}px ${c.yellow}` }}>Refund 5520</Tag>
        <Status t={t} top={450} lines={[
          { from: T.pay, to: T.retry, text: "Pays $80" },
          { from: T.again, to: T.label, text: "Pays again", color: c.red },
          { from: T.first + 1.5, to: T.second + 1, text: "New label,\nso it pays" },
          { from: T.second + 4.2, to: T.order, text: "Same label,\nso it won't pay" },
        ]} />
      </Card>
      {/* the door slides up when money goes out */}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <rect x={DOOR - 18} y={gate.y} width={36} height={gate.h} fill={c.bg} stroke={c.blue} strokeWidth={3} />
        <rect x={DOOR - 18} y={gate.y} width={36} height={gate.h * (1 - Math.min(1, open) * 0.88)} rx={3} fill={shut > 0.5 || ending > 0.5 ? c.yellow : c.blue} />
      </svg>
      <div style={{ position: "absolute", left: DOOR + 40, top: SEND - 22, fontSize: 32, color: c.yellow, fontWeight: 600, whiteSpace: "nowrap", opacity: shut * (1 - ending) }}>Stays shut</div>
    </div>
  );
}

const Money = ({ x, y, opacity, bad }: { x: number; y: number; opacity: number; bad: boolean }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 190, height: 120, opacity }}>
    <svg width={190} height={120} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <rect x={2} y={2} width={186} height={116} rx={10} fill={c.paper} stroke={bad ? c.red : c.paper} strokeWidth={bad ? 7 : 2} />
      <path d="M6 8L95 52L184 8" fill="none" stroke={c.paperDim} strokeWidth={3} />
    </svg>
    <div style={{ position: "absolute", left: 0, right: 0, top: 58, textAlign: "center", fontSize: 40, lineHeight: "50px", fontWeight: 600, color: c.bg }}>$80</div>
  </div>
);

function Buyer({ t, ending }: { t: number; ending: number }) {
  const total: Line[] = [
    { from: 2.2, to: PAYMENTS[0].at + 1.2, text: "$0" },
    { from: PAYMENTS[0].at + 1.5, to: T.twice - 0.2, text: "$80" },
    { from: T.twice, to: T.label, text: "$160", color: c.red },
    { from: T.label + 0.4, to: PAYMENTS[2].at + 1.2, text: "$0" },
    { from: PAYMENTS[2].at + 1.5, to: 99, text: "$80" },
  ];
  return (
    <div style={{ opacity: ramp(t, 1.6, 2.2) }}>
      <Label x={BUYER.x} y={132} opacity={1 - ending}>Kim, the customer</Label>
      <Card {...BUYER} x={BUYER.x} y={BUYER.y} w={BUYER.w} h={BUYER.h}>
        <div style={{ position: "absolute", left: 30, top: 26, fontSize: 28, color: c.dim, opacity: 1 - ending }}>Money received</div>
        {total.map((l) => (
          <div key={l.from} style={{ position: "absolute", left: 30, top: 60, fontFamily: display, fontSize: 64, lineHeight: "74px", fontWeight: 600, color: l.color ?? c.text, opacity: between(t, l.from, l.to, 0.25) }}>{l.text}</div>
        ))}
      </Card>
      {PAYMENTS.map(({ at, gone, y }, i) => {
        const k = ramp(t, at, at + 1.3);
        const o = ramp(t, at, at + 0.2) * (1 - ramp(t, gone, gone + 0.4));
        return o > 0 && <Money key={i} x={mix(DOOR + 18, BUYER.x + 65, k)} y={mix(SEND - 60, y, ramp(t, at + 0.5, at + 1.3))} opacity={o} bad={i === 1 && t > T.twice} />;
      })}
    </div>
  );
}

/** One order with two honest refunds, so the order's own number would be the wrong label. */
function Order({ t }: { t: number }) {
  const show = ramp(t, T.order + 0.4, T.order + 0.9);
  const rows = [{ what: "Running shoes, returned Monday", tag: "Refund 5520" }, { what: "Sandals, returned Friday", tag: "Refund 5581" }];
  return show > 0 && (
    <div style={{ position: "absolute", left: 120, top: 120 + (1 - show) * 30, width: 700, height: 690, boxSizing: "border-box", borderRadius: 14, background: c.paper, color: c.bg, opacity: show }}>
      <div style={{ position: "absolute", left: 50, top: 42, fontSize: 30, color: c.paperDim }}>One order</div>
      <div style={{ position: "absolute", left: 50, top: 82, fontSize: 50, fontWeight: 600 }}>Order 881</div>
      {rows.map(({ what, tag }, i) => (
        <div key={tag} style={{ position: "absolute", left: 50, right: 50, top: 190 + i * 230, paddingTop: 34, borderTop: "2px solid #c3cde6", opacity: ramp(t, T.order + 0.7 + i * 1.1, T.order + 1.1 + i * 1.1) }}>
          <div style={{ fontSize: 36 }}>{what}</div>
          <Tag style={{ marginTop: 24, fontSize: 36, lineHeight: "48px", padding: "8px 24px" }}>{tag}</Tag>
        </div>
      ))}
    </div>
  );
}

export function Scene({ t, ending }: SceneProps) {
  // At the end, the door and the customer shrink to the right of the title.
  const small = mix(1, 0.66, ending);
  const away = ramp(t, T.order, T.order + 0.35);
  return (
    <>
      <AbsoluteFill style={{ transformOrigin: `${BUYER.x + BUYER.w}px 490px`, transform: `scale(${small})` }}>
        <Bank t={t} ending={ending} />
        <Buyer t={t} ending={ending} />
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: 1 - ending }}>
        <AbsoluteFill style={{ opacity: 1 - away }}>
          <Shop t={t} />
          <Lanes t={t} />
        </AbsoluteFill>
        <Order t={t} />
      </AbsoluteFill>
    </>
  );
}
