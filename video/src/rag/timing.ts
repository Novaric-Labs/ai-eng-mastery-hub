import narration from "./narration.json";

/** One spoken line: when it plays in the video, and where it sits in the recording. `land` is when its key word is said. */
export type Cue = { start: number; length: number; from: number; to: number; land?: number };
export type Voice = { audioSrc: string; cues: Cue[] };

const { lines, end } = narration;
const span = (i: number) => (lines[i + 1]?.at ?? end) - lines[i].at;

/** Without a voice, every line lasts as long as its drawing. */
export const silentCues: Cue[] = lines.map((l, i) => ({ start: l.at, length: span(i), from: 0, to: 0 }));

export const totalSeconds = (cues: Cue[]) => cues[cues.length - 1].start + cues[cues.length - 1].length;

/** Video time to story time: a drawing plays at its own pace, then waits for the voice. */
export function storyTime(now: number, cues: Cue[]) {
  let i = cues.length - 1;
  while (i > 0 && now < cues[i].start) i--;
  const play = (from: number, drawn: number, elapsed: number, length: number) =>
    from + Math.min(elapsed * Math.max(1, drawn / length), drawn - 0.001);
  const { at, land } = lines[i];
  const elapsed = now - cues[i].start;
  const said = cues[i].land;
  if (!land || said === undefined) return play(at, span(i), elapsed, cues[i].length);
  return elapsed < said
    ? play(at, land.at - at, elapsed, said)
    : play(land.at, at + span(i) - land.at, elapsed - said, cues[i].length - said);
}
