import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const gate = fileURLToPath(new URL("./qa-gate.mjs", import.meta.url));
const tone = "sine=frequency=440";
for (const [name, video, audio, expected] of [
  ["speech evidence missing", "testsrc2", tone, /Speech analysis unavailable/],
  ["poster with opening fade", "smptebars=duration=8,fade=in:d=0.5", tone, /static composition/],
  ["moving picture", "testsrc2", tone, null],
  ["missing audio", "testsrc2", null, /missing narration/],
  ["silent mix", "testsrc2", "anullsrc", /unsafe or missing/],
  ["frozen picture", "smptebars", tone, /freeze_start/],
  [
    "black interval",
    "testsrc2=duration=4,drawbox=color=black:t=fill:enable='between(t,1,1.4)'",
    tone,
    /black_start/,
  ],
]) {
  test(name, (t) => {
    const cwd = mkdtempSync(join(tmpdir(), "reel-test-"));
    t.after(() => rmSync(cwd, { recursive: true, force: true }));
    const durationSec = name === "poster with opening fade" ? 8 : 4;
    writeFileSync(join(cwd, "props.json"), JSON.stringify({ voices: [{ at: 0 }], durationSec }));
    execFileSync(
      "ffmpeg",
      [
        "-v",
        "error",
        "-f",
        "lavfi",
        "-i",
        video,
        ...(audio ? ["-f", "lavfi", "-i", audio] : []),
        "-t",
        String(durationSec),
        "-pix_fmt",
        "yuv420p",
        "clip.mp4",
      ],
      { cwd },
    );
    const r = spawnSync(process.execPath, [gate, "clip.mp4", "props.json"], {
      cwd,
      encoding: "utf8",
      env: {
        ...process.env,
        GITHUB_WORKFLOW: "fixture",
        REQUIRE_SPEECH_QA: name === "speech evidence missing" ? "1" : "0",
      },
    });
    assert.equal(r.status, expected ? 1 : 0, r.stdout + r.stderr);
    if (expected) assert.match(r.stdout, expected);
  });
}
