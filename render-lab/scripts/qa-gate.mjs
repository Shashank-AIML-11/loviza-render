// Quality gate for a finished reel. Usage: node scripts/qa-gate.mjs out/reel.mp4 [props.json]
// Exits 1 (so the upload is skipped and the app uses its fallback reel) if the file is the wrong length, has no sound
// when it should, or any sampled frame is black or blank. Writes out/qa.txt either way so a review can read why.
import fs from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";

const [file, propsFile] = process.argv.slice(2);
const problems = [];
const notes = [];
const props =
  propsFile && fs.existsSync(propsFile) ? JSON.parse(fs.readFileSync(propsFile, "utf8")) : null;

const probe = JSON.parse(
  execFileSync("ffprobe", [
    "-v",
    "error",
    "-show_entries",
    "format=duration:stream=codec_type,width,height,duration",
    "-of",
    "json",
    file,
  ]).toString(),
);
const duration = Number(probe.format?.duration ?? 0);
const hasAudio = (probe.streams ?? []).some((s) => s.codec_type === "audio");
notes.push(`duration=${duration.toFixed(2)}s audio=${hasAudio}`);

if (props?.durationSec && Math.abs(duration - props.durationSec) > 1.2)
  problems.push(`length ${duration.toFixed(1)}s, expected about ${props.durationSec}s`);
if (props && (props.voiceSrc || props.musicSrc || props.presenter) && !hasAudio)
  problems.push("no audio track");

// Decode the entire file. Downscale only after decode so corrupt frames fail the gate.
const video = probe.streams.find((s) => s.codec_type === "video");
const audio = probe.streams.find((s) => s.codec_type === "audio");
if (!video || !Number.isFinite(duration) || duration <= 0) problems.push("invalid video stream");
if (
  props?.width &&
  props?.height &&
  (video?.width !== props.width || video?.height !== props.height)
)
  problems.push("unexpected frame dimensions");
const narrated = !!(props?.voiceSrc || props?.voices?.length || props?.words?.length);
if (narrated && !audio) problems.push("missing narration track");
if (audio && Math.abs(Number(audio.duration) - Number(video?.duration)) > 0.55)
  problems.push("audio/video duration mismatch");
const words = props?.words ?? [];
for (const [i, word] of words.entries()) {
  if (
    !Number.isFinite(word.s) ||
    !Number.isFinite(word.e) ||
    word.e <= word.s ||
    word.s < 0 ||
    word.e > duration + 0.12 ||
    word.s < words[i - 1]?.s
  ) {
    problems.push("invalid caption timing at word " + (i + 1));
    break;
  }
}
const args = [
  "-hide_banner",
  "-nostats",
  "-xerror",
  "-i",
  file,
  "-vf",
  "scale=320:-2,blackdetect=d=0.28:pix_th=0.04,freezedetect=n=-55dB:d=2.8",
];
if (audio) args.push("-af", "silencedetect=n=-45dB:d=0.45,ebur128=peak=true");
const result = spawnSync("ffmpeg", [...args, "-f", "null", "-"], {
  encoding: "utf8",
  timeout: 180000,
  maxBuffer: 16 * 1024 * 1024,
});
const log = result.stderr ?? "";
if (result.status !== 0) problems.push("full decode failed or timed out");
for (const match of log.matchAll(/(black_start|freeze_start)[:= ]+([\d.]+)/g))
  problems.push(match[1] + " at " + match[2]);
if (audio) {
  const summary = log.split("Summary:").at(-1);
  const loudness = Number(summary.match(/I:\s+(-?[\d.]+) LUFS/)?.[1]);
  const peak = Number(summary.match(/Peak:\s+(-?[\d.]+) dBFS/)?.[1]);
  notes.push("LUFS=" + loudness + " dBTP=" + peak);
  if (
    !Number.isFinite(loudness) ||
    loudness < -26 ||
    loudness > -9 ||
    !Number.isFinite(peak) ||
    peak > 0
  )
    problems.push("unsafe or missing audio levels");
  for (const [, end, len] of log.matchAll(/silence_end: ([\d.]+) \| silence_duration: ([\d.]+)/g)) {
    const start = Number(end) - Number(len);
    if (
      (narrated && Number(len) > 1.5 && Number(end) < duration - 0.1) ||
      words.some((w) => w.s >= start && w.e <= Number(end))
    )
      problems.push("dead air or silent captions at " + start.toFixed(2));
  }
}
if (narrated && fs.existsSync("out/audio/verdict.txt")) {
  const analysis = JSON.parse(fs.readFileSync("out/audio/verdict.txt", "utf8"));
  for (const note of analysis.verdict) {
    if (/low: wrong voice|voice may be buried|no speech heard/.test(note)) problems.push(note);
  }
} else if (narrated) {
  const missing = "Speech analysis unavailable; manual voice review required";
  if (process.env.GITHUB_WORKFLOW === "render-lab" || process.env.REQUIRE_SPEECH_QA === "1")
    problems.push(missing);
  else notes.push(missing);
}

// Measure broad composition changes independently of encoder noise or a pulsing logo.
if (duration >= 6 && video) {
  const sample = spawnSync(
    "ffmpeg",
    [
      "-v",
      "error",
      "-i",
      file,
      "-an",
      "-vf",
      "fps=2,scale=36:64:flags=area,format=gray",
      "-f",
      "rawvideo",
      "-",
    ],
    { timeout: 90000, maxBuffer: 8 * 1024 * 1024 },
  );
  const size = 36 * 64;
  const buf = sample.stdout;
  if (sample.status !== 0 || !buf || buf.length < size * 3)
    problems.push("motion analysis unavailable");
  else {
    // Compare across the reel so a fade at the opening cannot make a single poster pass.
    // Cap the sample count for long videos. Both position and luminance must be nearly static.
    const frames = [];
    const step = Math.max(1, Math.ceil(buf.length / (size * 64)));
    for (let offset = 0; offset + size <= buf.length; offset += step * size) {
      const pixels = buf.subarray(offset, offset + size);
      const bins = new Uint16Array(16);
      for (const value of pixels) bins[value >> 4]++;
      frames.push({ pixels, bins });
    }
    const changes = [],
      histograms = [];
    for (const [index, x] of frames.entries())
      for (const y of frames.slice(index + 1)) {
        let changed = 0;
        for (let i = 0; i < size; i++) if (Math.abs(x.pixels[i] - y.pixels[i]) > 18) changed++;
        changes.push(changed / size);
        histograms.push(x.bins.reduce((n, v, i) => n + Math.abs(v - y.bins[i]), 0) / (2 * size));
      }
    const median = (values) => values.sort((a, b) => a - b)[Math.floor(values.length / 2)];
    const area = median(changes),
      tone = median(histograms);
    notes.push(
      "median changed area=" +
        (100 * area).toFixed(1) +
        "% tone shift=" +
        (100 * tone).toFixed(1) +
        "%",
    );
    // A post's own picture with music is one picture on purpose.
    const onePicture = Array.isArray(props?.images) && props.images.length === 1 && Number(props.secondsPerSlide) > 0;
    if (area < 0.15 && tone < 0.065 && !onePicture)
      problems.push("static composition: replace poster with distinct visual beats");
  }
}

const frames = 7;
for (let i = 0; i < frames; i += 1) {
  const t = Math.max(0.2, (duration * (i + 0.5)) / frames);
  let out = "";
  try {
    out = execFileSync(
      "ffmpeg",
      [
        "-v",
        "error",
        "-ss",
        String(t),
        "-i",
        file,
        "-frames:v",
        "1",
        "-vf",
        "signalstats,metadata=print:file=-",
        "-f",
        "null",
        "-",
      ],
      { encoding: "utf8" },
    );
  } catch {
    problems.push(`could not read a frame at ${t.toFixed(1)}s`);
    continue;
  }
  const num = (k) =>
    Number((out.match(new RegExp(`lavfi.signalstats.${k}=([0-9.]+)`)) ?? [])[1] ?? NaN);
  const yavg = num("YAVG"),
    ymin = num("YMIN"),
    ymax = num("YMAX");
  if (![yavg, ymin, ymax].every(Number.isFinite)) problems.push("frame statistics unavailable");
  notes.push(`t=${t.toFixed(1)} YAVG=${yavg} range=${ymax - ymin}`);
  if (Number.isFinite(yavg) && yavg < 6) problems.push(`black frame at ${t.toFixed(1)}s`);
  if (Number.isFinite(ymin) && ymax - ymin < 18) problems.push(`blank frame at ${t.toFixed(1)}s`);
}
fs.mkdirSync("out", { recursive: true });
fs.writeFileSync(
  "out/qa.txt",
  `${problems.length ? "FAIL" : "PASS"}\n${notes.join("\n")}\n${problems.join("\n")}\n`,
);
console.log(fs.readFileSync("out/qa.txt", "utf8"));
process.exit(problems.length ? 1 : 0);
