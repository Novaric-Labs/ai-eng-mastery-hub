// Animated, narrated prefaces. Everything stays in out/stories/ and public/stories/.
//   node scripts/story.mjs embed --sheets                     review pictures, every 2.5 seconds
//   node scripts/story.mjs embed                              silent video
//   node scripts/story.mjs embed --test-voice                 tones instead of speech; no key, no cost
//   node --env-file=.env scripts/story.mjs embed --voice      ElevenLabs narration
import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { ensureBrowser, renderMedia, renderStill, selectComposition } from "@remotion/renderer";

const ROOT = path.resolve(fileURLToPath(import.meta.url), "../..");
const PUB = path.join(ROOT, "public", "stories");
const out = (f) => path.join(ROOT, "out", "stories", f);
const story = process.argv[2];
const read = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, "src", "stories", f), "utf8"));
const has = (flag) => process.argv.includes(flag);
const { lines, end } = read(`${story}/script.json`);
const narrator = read("voice.json");
const text = lines.map((l) => l.say).join(" ");
fs.mkdirSync(PUB, { recursive: true });
fs.mkdirSync(out(""), { recursive: true });

/** Character start and end times become one cue per line. A drawing may run up to 1.25x to keep up. */
function toCues(starts, ends, cutNear = (s) => s - 0.05) {
  let char = 0;
  const first = lines.map((l) => { const c = char; char += l.say.length + 1; return c; });
  let start = 0;
  return lines.map((l, i) => {
    const from = i ? cutNear(starts[first[i]]) : 0;
    const to = i + 1 < lines.length ? cutNear(starts[first[i + 1]]) : ends[ends.length - 1] + 0.2;
    const drawn = ((lines[i + 1]?.at ?? end) - l.at) / 1.25;
    const length = Math.max(to - from, drawn) + (i + 1 < lines.length ? 0 : 1.5);
    // A touch early, so the picture has finished changing as the word is heard.
    const land = l.land && Math.max(0.1, starts[first[i] + l.say.lastIndexOf(l.land.word)] - from - 0.15);
    const cue = { start, length, from, to, land };
    start += length;
    return cue;
  });
}

/** The reported times can be a little late, so cut in the last real silence before each line. */
function silenceFinder(mp3) {
  const wav = mp3.replace(/mp3$/, "wav");
  execFileSync(process.execPath, [path.join(ROOT, "node_modules", "@remotion", "cli", "remotion-cli.js"), "ffmpeg", "-v", "error", "-y", "-i", mp3, "-ac", "1", "-ar", "16000", wav], { cwd: ROOT });
  const file = fs.readFileSync(wav);
  fs.rmSync(wav);
  const data = file.indexOf("data") + 8, step = 160; // 10 ms
  const quiet = (n, level) => {
    let sum = 0;
    for (let i = n * step; i < (n + 1) * step; i++) sum += file.readInt16LE(data + i * 2) ** 2;
    return Math.sqrt(sum / step) < level;
  };
  return (start) => {
    const near = Math.round(start * 100);
    // About -60 dB, or -52 dB where the speaker barely pauses.
    for (const level of [33, 82]) for (let n = near + 5; n > near - 60; n--) if ([0, 1, 2, 3, 4].every((k) => quiet(n - k, level))) return (n - 1) / 100;
    throw new Error(`No silence near ${start.toFixed(2)} s in the recording.`);
  };
}

/** Saved after the first call, so rendering again costs nothing unless the words, voice or settings change. */
async function narrate() {
  const key = process.env.ELEVENLABS_API_KEY;
  const voice = narrator.id;
  const body = JSON.stringify({ text, model_id: narrator.model, voice_settings: narrator.settings });
  const id = crypto.createHash("sha256").update(voice + body).digest("hex").slice(0, 12);
  const mp3 = path.join(PUB, `${id}.mp3`), json = path.join(PUB, `${id}.json`);
  if (!fs.existsSync(json)) {
    if (!key) throw new Error("ELEVENLABS_API_KEY is empty in video/.env.");
    console.log(`asking ElevenLabs for ${text.length} characters`);
    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}/with-timestamps?output_format=mp3_44100_128`, {
      method: "POST", headers: { "xi-api-key": key, "content-type": "application/json" }, body,
    });
    if (!res.ok) throw new Error(`ElevenLabs ${res.status}: ${(await res.text()).slice(0, 300)}`);
    const data = await res.json();
    fs.writeFileSync(mp3, Buffer.from(data.audio_base64, "base64"));
    fs.writeFileSync(json, JSON.stringify(data.alignment));
  } else console.log("using the saved recording");
  const a = JSON.parse(fs.readFileSync(json, "utf8"));
  if (a?.characters.join("") !== text) throw new Error(`The timings in ${json} do not match the script.`);
  return { audioSrc: `stories/${id}.mp3`, cues: toCues(a.character_start_times_seconds, a.character_end_times_seconds, silenceFinder(mp3)) };
}

/** 14 characters a second, with a different tone for each line and silence after it. */
function testVoice() {
  const starts = [], ends = [];
  let t = 0;
  for (const ch of text) { starts.push(t); t += ch === "." ? 0.35 : 1 / 14; ends.push(t); }
  const cues = toCues(starts, ends);
  const rate = 44100, wav = Buffer.alloc(44 + Math.ceil((t + 0.5) * rate) * 2);
  wav.write("RIFF", 0); wav.writeUInt32LE(wav.length - 8, 4); wav.write("WAVEfmt ", 8); wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22); wav.writeUInt32LE(rate, 24); wav.writeUInt32LE(rate * 2, 28);
  wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34); wav.write("data", 36); wav.writeUInt32LE(wav.length - 44, 40);
  cues.forEach((c, i) => {
    for (let n = Math.ceil((c.from + 0.05) * rate); n < (c.to - 0.3) * rate; n++) wav.writeInt16LE(Math.round(8000 * Math.sin((2 * Math.PI * (300 + i * 100) * n) / rate)), 44 + n * 2);
  });
  fs.writeFileSync(path.join(PUB, `${story}-test.wav`), wav);
  return { audioSrc: `stories/${story}-test.wav`, cues };
}

const stamp = (s) => new Date(Math.round(s * 1000)).toISOString().slice(11, 23);
const mode = has("--voice") ? "voice" : has("--test-voice") ? "test" : "silent";
const voice = mode === "voice" ? await narrate() : mode === "test" ? testVoice() : undefined;
const inputProps = voice ? { voice } : {};
const name = mode === "voice" ? story : `${story}-${mode}`;
if (voice) {
  fs.writeFileSync(out(`${name}.json`), JSON.stringify(voice, null, 1));
  fs.writeFileSync(out(`${name}.en.vtt`), "WEBVTT\n\n" + voice.cues.map((c, i) => `${stamp(c.start)} --> ${stamp(c.start + c.to - c.from)}\n${lines[i].say}\n`).join("\n"));
}

await ensureBrowser();
// Each story is bundled alone, so several can render at once and a broken one can't stop the rest.
const entryPoint = out(`${story}.entry.tsx`);
fs.writeFileSync(entryPoint, `import { register } from "../../src/stories/index";
import { Scene } from "../../src/stories/${story}/scene";
import script from "../../src/stories/${story}/script.json";
register(script, Scene);
`);
const port = 3100 + (crypto.createHash("sha256").update(story).digest().readUInt16BE(0) % 3000);
const serveUrl = await bundle({ entryPoint,
  enableCaching: false,
  ignoreRegisterRootWarning: true,
  // Fonts travel inside the bundle, so no frame has to wait for them to download.
  webpackOverride: (config) => ({
    ...config,
    module: { ...config.module, rules: config.module.rules.map((r) => (r.test instanceof RegExp && r.test.test("a.woff2") ? { test: r.test, type: "asset/inline" } : r)) },
  }),
});
if (has("--sheets")) {
  const given = process.argv.find((a) => a.startsWith("--at="))?.slice(5).split(",").map(Number);
  const moments = given ?? Array.from({ length: Math.ceil(end / 2.5) }, (_, i) => Math.min(end - 0.1, i * 2.5 + 1.5));
  const sheets = Array.from({ length: Math.ceil(moments.length / 6) }, (_, i) => moments.slice(i * 6, i * 6 + 6));
  for (const [i, at] of sheets.entries()) {
    const inputProps = { at };
    const composition = await selectComposition({ serveUrl, port, id: "Sheet", inputProps });
    await renderStill({ composition, serveUrl, port, inputProps, output: out(`${story}-sheet${i + 1}.jpg`), imageFormat: "jpeg", jpegQuality: 85 });
  }
} else {
  const composition = await selectComposition({ serveUrl, port, id: "Story", inputProps });
  await renderMedia({ composition, serveUrl, port, inputProps, codec: "h264", muted: !voice, crf: 18, outputLocation: out(`${name}.mp4`) });
  console.log(`${name}.mp4: ${(composition.durationInFrames / composition.fps).toFixed(1)} s`);
}
