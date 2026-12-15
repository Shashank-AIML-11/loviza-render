// Turns a green-screen presenter clip into a transparent webm the reel can place over its scenes.
// Usage: node scripts/key-presenter.mjs props.json
// If props.presenter is { url, key: "green" }: downloads the clip, keys the green out (with despill), keeps the voice as
// public/presenter-voice.mp3, and rewrites props.presenter to { src: "presenter.webm", keyed: true } and props.voiceSrc.
import fs from "node:fs";
import { execFileSync } from "node:child_process";

const file = process.argv[2];
if (!file || !fs.existsSync(file)) { console.log("no props file, nothing to key"); process.exit(0); }
const props = JSON.parse(fs.readFileSync(file, "utf8"));
const p = props.presenter;
if (!p || !p.url || p.key !== "green") { console.log("no green-screen presenter in props, nothing to key"); process.exit(0); }

fs.mkdirSync("public", { recursive: true });
execFileSync("curl", ["-fsSL", p.url, "-o", "presenter-raw.mp4"], { stdio: "inherit" });
export function keyArgs(input, output) {
  return ["-v", "error", "-y", "-i", input, "-an",
    "-vf", "chromakey=color=0x00ff00:similarity=0.14:blend=0.07,despill=type=green:mix=0.6:expand=0.2,format=yuva420p",
    "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-b:v", "0", "-crf", "30", "-auto-alt-ref", "0", output];
}
execFileSync("ffmpeg", keyArgs("presenter-raw.mp4", "public/presenter.webm"), { stdio: "inherit" });
try {
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", "presenter-raw.mp4", "-vn", "-c:a", "libmp3lame", "-q:a", "3", "public/presenter-voice.mp3"], { stdio: "inherit" });
  props.voiceSrc = "presenter-voice.mp3";
} catch { console.log("presenter clip has no audio track"); }
props.presenter = { src: "presenter.webm", keyed: true };
fs.writeFileSync(file, JSON.stringify(props));
console.log("keyed presenter ready");
