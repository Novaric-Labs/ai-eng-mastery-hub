/**
 * A story's script. Each line is spoken from the moment `at` (seconds in the drawn
 * story). `caption` stays up until the next one. `land` holds the drawing at a
 * moment until its word is spoken. The last line is spoken over the title.
 */
export type Script = {
  title: string;
  tagline: string;
  end: number;
  lines: { at: number; say: string; caption?: string; land?: { word: string; at: number } }[];
};

/** One spoken line: when it plays in the video, and where it sits in the recording. `land` is when its key word is said. */
export type Cue = { start: number; length: number; from: number; to: number; land?: number };
export type Voice = { audioSrc: string; cues: Cue[] };

const span = ({ lines, end }: Script, i: number) => (lines[i + 1]?.at ?? end) - lines[i].at;

/** Without a voice, every line lasts as long as its drawing. */
export const silentCues = (script: Script): Cue[] =>
  script.lines.map((l, i) => ({ start: l.at, length: span(script, i), from: 0, to: 0 }));

export const totalSeconds = (cues: Cue[]) => cues[cues.length - 1].start + cues[cues.length - 1].length;

/** Video time to story time: a drawing plays at its own pace, then waits for the voice. */
export function storyTime(script: Script, now: number, cues: Cue[]) {
  let i = cues.length - 1;
  while (i > 0 && now < cues[i].start) i--;
  const play = (from: number, drawn: number, elapsed: number, length: number) =>
    from + Math.min(elapsed * Math.max(1, drawn / length), drawn - 0.001);
  const { at, land } = script.lines[i];
  const drawn = span(script, i);
  const elapsed = now - cues[i].start;
  const said = cues[i].land;
  if (!land || said === undefined) return play(at, drawn, elapsed, cues[i].length);
  return elapsed < said
    ? play(at, land.at - at, elapsed, said)
    : play(land.at, at + drawn - land.at, elapsed - said, cues[i].length - said);
}
