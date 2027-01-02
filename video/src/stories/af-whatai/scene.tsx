import { AbsoluteFill } from "remotion";
import { between, Bubble, c, display, fly, Label, mix, ramp, type SceneProps } from "../kit";

// A family photo album with one empty frame. The app fills the frame with a
// scene that often fits, and it looks as real as the photos beside it. Once
// Priya supplies the true detail, the right scene takes its place.

const T = { speech: 4, groom: 9.5, bowling: 11, empty: 13.5, usual: 17.5, real: 23.5, tell: 28.5, right: 32.7, land: 33.3, facts: 35.5 };
const ALBUM = { x: 780, y: 130, w: 1020, h: 680 };
/** The empty frame, measured from the corner of the album. */
const FRAME = { x: 555, y: 45, size: 440 };
const PHOTO = { x: 40, w: 420, h: 226 };
const WARN = "#b3312b"; // the kit's red, dark enough to read on paper

/* ---- the pictures ---- */
const Person = ({ x, y, h, color }: { x: number; y: number; h: number; color: string }) => (
  <g transform={`translate(${x} ${y}) scale(${h / 170})`}>
    <path d="M-34 0V-82Q-34 -112 0 -112Q34 -112 34 -82V0Z" fill={color} />
    <circle cy={-142} r={26} fill={color} />
  </g>
);

const Train = () => (
  <g>
    <rect x={-150} y={-90} width={300} height={170} rx={22} fill={c.dim} />
    {[-128, -38, 52].map((x) => <rect key={x} x={x} y={-62} width={76} height={62} rx={8} fill={c.bg2} />)}
    <rect x={-150} y={26} width={300} height={12} fill={c.bg2} />
    {[-95, 95].map((x) => <circle key={x} cx={x} cy={80} r={20} fill={c.bg} />)}
  </g>
);

const Rain = ({ now }: { now: number }) => (
  <g stroke={c.blue} strokeWidth={4} strokeLinecap="round">
    {Array.from({ length: 27 }, (_, i) => {
      const fall = (((i * 47) % 130) + now * 90) % 130;
      return <line key={i} x1={-190 + (i % 9) * 46} x2={-196 + (i % 9) * 46} y1={-70 + fall} y2={-48 + fall} opacity={Math.sin((fall / 130) * Math.PI)} />;
    })}
  </g>
);

const Couple = () => (
  <g>
    <Person x={-30} y={110} h={150} color={c.blue} />
    <Person x={34} y={110} h={138} color={c.text} />
    <path d="M-100 -62Q-92 -132 0 -138Q92 -132 100 -62Q75 -80 50 -62Q25 -80 0 -62Q-25 -80 -50 -62Q-75 -80 -100 -62Z" fill={c.blue} />
    <line x1={0} x2={0} y1={-66} y2={30} stroke={c.bg} strokeWidth={6} />
  </g>
);

/** Each part starts as a familiar idea on the left and ends up inside the frame. */
const PARTS = [
  { name: "A train", from: { x: 230, y: 250 }, small: 0.55, to: { x: 165, y: 255 }, big: 0.95 },
  { name: "Some rain", from: { x: 230, y: 455 }, small: 0.5, to: { x: 218, y: 78 }, big: 1 },
  { name: "One umbrella", from: { x: 230, y: 660 }, small: 0.62, to: { x: 320, y: 290 }, big: 1 },
];

function Bowling({ t, now, words }: { t: number; now: number; words: number }) {
  const roll = ramp(t, T.land + 0.6, T.land + 1.9);
  const fallen = ramp(t, T.land + 1.25, T.land + 1.8);
  return (
    <g clipPath="url(#frame)">
      <clipPath id="frame"><rect width={440} height={440} /></clipPath>
      <rect width={440} height={440} fill={c.line} />
      <rect y={345} width={440} height={95} fill={c.dim} />
      <rect y={345} width={440} height={8} fill={c.text} />
      <rect x={95} y={34} width={250} height={66} rx={12} fill={c.bg2} />
      <text x={220} y={79} textAnchor="middle" fontSize={36} fontWeight={600} fill={c.text} opacity={words}>Bowling</text>
      <Person x={60} y={345} h={170} color={c.blue} />
      <Person x={134} y={345} h={156} color={c.text} />
      {/* he lost: one pin stays up, and wobbles */}
      {[290, 325, 360, 395].map((x, i) => {
        const turn = i === 3 ? Math.sin(now * 9) * 7 * fallen * (1 - ramp(t, T.land + 2.4, T.land + 4.5)) : fallen * 82;
        return (
          <g key={x} transform={`translate(${x} 345) rotate(${turn})`} opacity={i === 3 ? 1 : 1 - ramp(t, T.land + 2.8, T.land + 3.4)}>
            <path d="M-9 0Q-20 -30 -7 -52Q-12 -78 0 -80Q12 -78 7 -52Q20 -30 9 0Z" fill={c.text} />
            <rect x={-8} y={-56} width={16} height={6} fill={c.line2} />
          </g>
        );
      })}
      <circle cx={mix(180, 480, roll)} cy={320} r={25} fill={c.bg} />
    </g>
  );
}

const Lake = () => (
  <g>
    <rect width={PHOTO.w} height={PHOTO.h} fill={c.blue} />
    <circle cx={335} cy={58} r={28} fill={c.text} />
    <path d="M0 140L90 62L170 140L250 84L330 140H420V150H0Z" fill={c.line2} />
    <rect y={140} width={PHOTO.w} height={86} fill={c.line} />
    <path d="M150 168H270L250 194H170Z" fill={c.text} />
    <path d="M206 160V84L256 160Z" fill={c.text} />
  </g>
);

const School = () => (
  <g>
    <rect width={PHOTO.w} height={PHOTO.h} fill={c.dim} />
    <rect y={190} width={PHOTO.w} height={36} fill={c.line2} />
    <path d="M150 92L265 30L380 92Z" fill={c.bg3} />
    <rect x={165} y={92} width={200} height={98} fill={c.line2} />
    <rect x={244} y={132} width={42} height={58} fill={c.bg2} />
    {[186, 306].map((x) => <rect key={x} x={x} y={112} width={38} height={34} fill={c.text} />)}
    <Person x={86} y={198} h={112} color={c.bg2} />
    <rect x={44} y={128} width={24} height={44} rx={8} fill={c.blue} />
  </g>
);

const Tag = ({ x, y, k, text, bad }: { x: number; y: number; k: number; text: string; bad?: boolean }) => (
  <g transform={`translate(${x} ${y})`} opacity={k}>
    <rect width={bad ? 148 : 158} height={48} rx={24} fill={bad ? WARN : c.bg} />
    <text x={bad ? 74 : 79} y={33} textAnchor="middle" fontSize={26} fontWeight={600} fill={c.text}>{text}</text>
  </g>
);

/* ---- the album ---- */
function Album({ t, now, ending }: SceneProps) {
  const show = ramp(t, 0.2, 0.9);
  const scale = mix(1, 600 / ALBUM.w, ending);
  const words = 1 - ending;
  // The station scene is built twice: first quickly, then again to show where it came from.
  const emptied = ramp(t, T.empty + 0.3, T.empty + 1.1);
  const bowling = ramp(t, T.right + 0.1, T.land);
  const station = (ramp(t, T.speech + 0.6, T.speech + 1.2) * (1 - emptied) + ramp(t, T.usual + 1.4, T.usual + 2.2)) * (1 - bowling);
  const wrong = between(t, T.bowling, T.empty + 0.6, 0.4);
  const tags = between(t, T.real + 1.2, T.tell + 0.4, 0.4);
  const madeUp = between(t, T.real + 2.6, T.tell + 0.4, 0.4);
  const waiting = between(t, T.empty + 0.9, T.usual + 2, 0.4) + between(t, 1.2, T.speech + 0.8, 0.4);
  const note = (k: number, text: string) => <text x={FRAME.x + 220} y={592} textAnchor="middle" fontSize={27} fill={c.paperDim} opacity={k * words}>{text}</text>;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      <g transform={`translate(${mix(ALBUM.x, 1200, ending)} ${mix(ALBUM.y, 300, ending)}) scale(${scale})`} opacity={show}>
        {/* cover, two pages and the fold */}
        <rect x={-14} y={-14} width={ALBUM.w + 14} height={ALBUM.h + 28} rx={18} fill={c.line2} />
        <rect width={500} height={ALBUM.h} rx={8} fill={c.paper} />
        <rect x={504} width={502} height={ALBUM.h} rx={8} fill={c.paper} />

        {[{ y: 36, text: "First day of school", art: <School /> }, { y: 356, text: "Summer at the lake", art: <Lake /> }].map((p) => (
          <g key={p.text} transform={`translate(${PHOTO.x} ${p.y})`}>
            <rect x={-8} y={-8} width={PHOTO.w + 16} height={PHOTO.h + 16} fill="#c3cde6" />
            {p.art}
            <text x={PHOTO.w / 2} y={PHOTO.h + 48} textAnchor="middle" fontSize={30} fill={c.bg} opacity={words}>{p.text}</text>
            <Tag x={14} y={14} k={tags} text="Real photo" />
          </g>
        ))}

        {/* the frame that needs a picture */}
        <g transform={`translate(${FRAME.x - 20} ${FRAME.y})`}>
          <rect x={-8} y={-8} width={456} height={456} fill="#c3cde6" />
          <rect width={440} height={440} fill="#dfe5f4" />
          <text x={220} y={250} textAnchor="middle" fontSize={110} fontFamily={display} fill={c.paperDim} opacity={waiting}>?</text>
          <g opacity={station}>
            <rect width={440} height={440} fill={c.line} />
            <rect y={345} width={440} height={95} fill={c.line2} />
            <rect y={345} width={440} height={8} fill={c.dim} />
          </g>
          <g opacity={bowling}><Bowling t={t} now={now} words={words} /></g>
          <rect x={-8} y={-8} width={456} height={456} fill="none" stroke={WARN} strokeWidth={10} opacity={Math.max(wrong, madeUp)} />
          <rect x={-8} y={-8} width={456} height={456} fill="none" stroke={c.yellow} strokeWidth={12} opacity={ramp(t, T.land, T.land + 0.5)} />
        </g>
        <text x={FRAME.x + 200} y={546} textAnchor="middle" fontSize={34} fontWeight={600} fill={c.bg} opacity={words}>How they met</text>
        <g transform="translate(-20 0)">
          {note(ramp(t, T.speech + 2.4, T.speech + 2.9) * (1 - emptied), "At the train station, in the rain")}
          {note(between(t, T.usual + 4.6, T.right, 0.4), "At the train station, in the rain")}
          {note(ramp(t, T.land + 0.3, T.land + 0.8), "At the bowling alley, where he lost")}
        </g>
      </g>

      {/* the parts of the station scene, on their way into the frame */}
      {PARTS.map((p, i) => {
        const home = { x: ALBUM.x + FRAME.x - 20 + p.to.x, y: ALBUM.y + FRAME.y + p.to.y };
        const first = ramp(t, T.speech + 0.9 + i * 0.5, T.speech + 1.6 + i * 0.5) * (1 - emptied);
        const card = ramp(t, T.usual + 0.2 + i * 0.5, T.usual + 0.7 + i * 0.5);
        const go = ramp(t, T.usual + 2.3 + i * 0.7, T.usual + 3.3 + i * 0.7);
        const again = t > T.usual;
        const at = again ? fly(p.from, home, go, 60) : { x: home.x, y: home.y + (1 - first) * (emptied ? 0 : -30) };
        return (
          <g key={p.name} transform={`translate(${at.x} ${at.y}) scale(${again ? mix(p.small, p.big, go) : p.big})`} opacity={(again ? card : first) * (1 - bowling)}>
            {i === 0 ? <Train /> : i === 1 ? <Rain now={now} /> : <Couple />}
          </g>
        );
      })}
      {madeUp > 0 && <Tag x={ALBUM.x + FRAME.x - 6} y={ALBUM.y + FRAME.y + 14} k={madeUp} text="Made up" bad />}
    </svg>
  );
}

/* ---- what is said, on the left ---- */
const Paper = ({ y, opacity, children }: { y: number; opacity: number; children: React.ReactNode }) => (
  <div style={{ position: "absolute", left: 0, top: y, width: 560, boxSizing: "border-box", opacity, background: c.paper, color: c.bg, borderRadius: 12, padding: "24px 32px 30px" }}>
    <div style={{ fontSize: 26, color: c.paperDim, marginBottom: 10 }}>The wedding speech</div>
    <div style={{ fontSize: 36, lineHeight: 1.35 }}>{children}</div>
  </div>
);

const Big = ({ opacity, children }: { opacity: number; children: React.ReactNode }) => (
  <div style={{ position: "absolute", left: 0, top: 230, width: 560, opacity, fontFamily: display, fontSize: 68, lineHeight: 1.2, fontWeight: 500, textWrap: "balance" } as React.CSSProperties}>{children}</div>
);

function Talk({ t }: { t: number }) {
  const start = 1 - ramp(t, T.empty - 0.1, T.empty + 0.3);
  const told = ramp(t, T.tell + 0.5, T.tell + 1);
  const typed = (text: string, a: number, b: number) => {
    const n = Math.round(ramp(t, a, b) * text.length);
    return <>{text.slice(0, n)}<span style={{ opacity: 0 }}>{text.slice(n)}</span></>;
  };
  return (
    <div style={{ position: "absolute", left: 120, top: 130, width: 560 }}>
      <Label x={0} y={0} opacity={ramp(t, 0.4, 0.9) * start}>Priya asks the app</Label>
      <Bubble y={46} mine opacity={ramp(t, 0.9, 1.4) * start}>Write a speech for my brother's wedding.</Bubble>
      <Paper y={210} opacity={ramp(t, T.speech - 0.2, T.speech + 0.3) * start}>
        {typed("“They met on a rainy platform, sharing one small umbrella.”", T.speech + 0.3, T.speech + 3)}
      </Paper>
      <Label x={0} y={478} opacity={ramp(t, T.groom + 0.3, T.groom + 0.7) * start}>Her brother</Label>
      <div style={{ position: "absolute", left: 0, top: 524, opacity: ramp(t, T.bowling - 0.3, T.bowling) * start, padding: "24px 30px", borderRadius: "22px 22px 22px 5px", border: `3px solid ${c.red}`, background: c.bg2, fontSize: 36, lineHeight: 1.3, whiteSpace: "nowrap", boxSizing: "border-box", width: 560 }}>
        “We met at a bowling alley!”
      </div>

      <Big opacity={between(t, T.empty + 0.6, T.usual, 0.4)}>How did they meet? Nobody told the app.</Big>

      <Label x={0} y={0} opacity={between(t, T.usual + 0.2, T.real, 0.4)}>Often found in love stories</Label>
      {PARTS.map((p, i) => (
        <div key={p.name} style={{ position: "absolute", left: 250, top: p.from.y - 130 - 28, fontSize: 42, opacity: between(t, T.usual + 0.2 + i * 0.5, T.usual + 2.5 + i * 0.7, 0.3) }}>{p.name}</div>
      ))}

      <Big opacity={between(t, T.real + 0.3, T.tell + 0.1, 0.4)}>Which of these pictures is made up?</Big>

      <Label x={0} y={0} opacity={ramp(t, T.tell + 0.4, T.tell + 0.9)}>Priya tells the app</Label>
      <div style={{ position: "absolute", right: 0, top: 46, maxWidth: 490, opacity: told, padding: "22px 28px", borderRadius: "22px 22px 5px 22px", background: c.line, border: `3px solid ${t < T.land ? c.yellow : c.line}`, fontSize: 36, lineHeight: 1.3 }}>
        They met at a bowling alley, and he lost.
      </div>
      <Paper y={260} opacity={ramp(t, T.facts - 0.2, T.facts + 0.3)}>
        {typed("“They met at a bowling alley, where he lost the game and won her heart.”", T.facts + 0.3, T.facts + 3.2)}
      </Paper>
    </div>
  );
}

export function Scene({ t, now, ending }: SceneProps) {
  return (
    <>
      <Album t={t} now={now} ending={ending} />
      <AbsoluteFill style={{ opacity: 1 - ending }}><Talk t={t} /></AbsoluteFill>
    </>
  );
}
