import { AbsoluteFill, Composition, registerRoot } from "remotion";
import { RagPreface } from "./RagPreface";
import { silentCues, totalSeconds, type Voice } from "./timing";

const fps = 30;

/** Several moments on one picture, for reviewing the video without playing it. */
const Sheet: React.FC<{ at: number[] }> = ({ at }) => (
  <AbsoluteFill style={{ background: "#000" }}>
    {at.map((s, i) => (
      <div key={s} style={{ position: "absolute", left: (i % 2) * 970, top: Math.floor(i / 2) * 550, width: 960, height: 540, overflow: "hidden" }}>
        <div style={{ width: 1920, height: 1080, transform: "scale(.5)", transformOrigin: "0 0", position: "relative" }}>
          <RagPreface at={s} />
        </div>
      </div>
    ))}
  </AbsoluteFill>
);

registerRoot(() => (
  <>
    <Composition id="RagPreface" component={RagPreface} durationInFrames={1} fps={fps} width={1920} height={1080}
      calculateMetadata={({ props }) => ({ durationInFrames: Math.ceil(totalSeconds((props as { voice?: Voice }).voice?.cues ?? silentCues) * fps) })} />
    <Composition id="Sheet" component={Sheet} durationInFrames={1} fps={fps} width={1930} height={1640} defaultProps={{ at: [1, 2, 3, 4, 5, 6] }} />
  </>
));
