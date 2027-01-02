import { AbsoluteFill, Composition, registerRoot } from "remotion";
import { Story, type SceneProps, type StoryProps } from "./kit";
import { silentCues, totalSeconds, type Script } from "./timing";

const size = { fps: 30, width: 1920, height: 1080 };

/** Registers one story, and a sheet of several moments for reviewing it without playing it. scripts/story.mjs calls this. */
export function register(script: Script, scene: React.FC<SceneProps>) {
  const One: React.FC<StoryProps> = (props) => <Story script={script} scene={scene} {...props} />;
  const Sheet: React.FC<{ at: number[] }> = ({ at }) => (
    <AbsoluteFill style={{ background: "#000" }}>
      {at.map((s, i) => (
        <div key={s} style={{ position: "absolute", left: (i % 2) * 970, top: Math.floor(i / 2) * 550, width: 960, height: 540, overflow: "hidden" }}>
          <div style={{ width: 1920, height: 1080, transform: "scale(.5)", transformOrigin: "0 0", position: "relative" }}>
            <One at={s} />
          </div>
        </div>
      ))}
    </AbsoluteFill>
  );
  registerRoot(() => (
    <>
      <Composition id="Story" {...size} durationInFrames={1} defaultProps={{} as StoryProps} component={One}
        calculateMetadata={({ props }) => ({ durationInFrames: Math.ceil(totalSeconds((props as StoryProps).voice?.cues ?? silentCues(script)) * size.fps) })} />
      <Composition id="Sheet" component={Sheet} durationInFrames={1} fps={size.fps} width={1930} height={1640} defaultProps={{ at: [1, 2, 3, 4, 5, 6] }} />
    </>
  ));
}
