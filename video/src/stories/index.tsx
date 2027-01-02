import { AbsoluteFill, Composition, registerRoot } from "remotion";
import { Story, type SceneProps, type StoryProps } from "./kit";
import { silentCues, totalSeconds, type Script } from "./timing";
import * as embed from "./embed/scene";
import embedScript from "./embed/script.json";
import * as memory from "./memory/scene";
import memoryScript from "./memory/script.json";
import * as rag from "./rag/scene";
import ragScript from "./rag/script.json";
import * as vecdb from "./vecdb/scene";
import vecdbScript from "./vecdb/script.json";

const fps = 30;
const size = { fps, width: 1920, height: 1080 };

/** One per module, named after it. */
const STORIES: Record<string, { script: Script; scene: React.FC<SceneProps> }> = {
  rag: { script: ragScript, scene: rag.Scene },
  embed: { script: embedScript, scene: embed.Scene },
  vecdb: { script: vecdbScript, scene: vecdb.Scene },
  memory: { script: memoryScript, scene: memory.Scene },
};

/** Several moments on one picture, for reviewing a story without playing it. */
const Sheet: React.FC<{ id: string; at: number[] }> = ({ id, at }) => (
  <AbsoluteFill style={{ background: "#000" }}>
    {at.map((s, i) => (
      <div key={s} style={{ position: "absolute", left: (i % 2) * 970, top: Math.floor(i / 2) * 550, width: 960, height: 540, overflow: "hidden" }}>
        <div style={{ width: 1920, height: 1080, transform: "scale(.5)", transformOrigin: "0 0", position: "relative" }}>
          <Story {...STORIES[id]} at={s} />
        </div>
      </div>
    ))}
  </AbsoluteFill>
);

registerRoot(() => (
  <>
    {Object.entries(STORIES).map(([id, story]) => (
      <Composition key={id} id={id} {...size} durationInFrames={1} defaultProps={{} as StoryProps}
        component={(props: StoryProps) => <Story {...story} {...props} />}
        calculateMetadata={({ props }) => ({ durationInFrames: Math.ceil(totalSeconds((props as StoryProps).voice?.cues ?? silentCues(story.script)) * fps) })} />
    ))}
    <Composition id="Sheet" component={Sheet} durationInFrames={1} fps={fps} width={1930} height={1640} defaultProps={{ id: "rag", at: [1, 2, 3, 4, 5, 6] }} />
  </>
));
