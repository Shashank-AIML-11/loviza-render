// Offline verification only. Profile, media and feedback stay outside version control.
import { readFileSync, mkdtempSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { resolve, join } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";

const folder = resolve(process.argv[2] || "_diag/eval");
const json = (path) => JSON.parse(readFileSync(join(folder, path), "utf8"));
const report = json("report.json");
const keys = ["apple", "cafe", "jaipur", "coaching", "saas"];
const dimensions = {
  brandConsistency: 9,
  visualDesign: 8.5,
  originality: 8.5,
  copywriting: 9,
  videoQuality: 8.5,
};
const seen = new Set();
const gate = fileURLToPath(new URL("./qa-gate.mjs", import.meta.url));
let revision;
let planned = 0,
  usable = 0;
for (const key of keys) {
  const brand = report.find((r) => r.key === key);
  assert(
    brand && brand.planned > 0 && brand.pieces.length <= brand.planned,
    key + " missing or invalid",
  );
  if (key === "apple") assert.match(brand.brand.trim(), /^apple dental(?: clinic)?$/i);
  const count = brand.pieces.filter((p) => p.usable === true).length;
  assert(count / brand.planned >= 0.7, key + " copy gate failed");
  planned += brand.planned;
  usable += count;
  const review = json(key + "/review.json");
  assert.equal(review.brand, brand.brand);
  assert.equal(review.environment, "staging");
  revision ??= review.commit;
  assert.equal(review.commit, revision, "all packages must use one staging revision");
  assert.match(review.commit, /^[a-f0-9]{40}$/);
  assert(review.reviewer?.trim() && review.notes?.trim(), key + " needs human review");
  assert(
    review.client?.source?.trim() &&
      Number.isFinite(review.client.rating) &&
      review.client.rating >= 9 &&
      review.client.rating <= 10,
    key + " needs verified client feedback",
  );
  for (const [name, min] of Object.entries(dimensions)) {
    const score = review.scores[name];
    assert(Number.isFinite(score) && score >= min && score <= 10, key + " failed " + name);
  }
  for (const check of [
    "logo",
    "claims",
    "legibility",
    "continuity",
    "voiceSync",
    "musicBalance",
    "assetRights",
  ])
    assert.equal(review.checks[check], true, key + " missing " + check);
  const dir = join(folder, key);
  for (const file of ["reel.mp4", "poster.png", "copy.txt"]) {
    const bytes = readFileSync(join(dir, file));
    const hash = createHash("sha256").update(bytes).digest("hex");
    assert(bytes.length && !seen.has(hash), key + " empty or duplicate " + file);
    assert.equal(review.sha256[file], hash, key + " reviewed file changed");
    seen.add(hash);
  }
  const props = json(key + "/props.json");
  assert(
    props.durationSec >= 12 && props.width === 1080 && props.height === 1920 && props.words?.length,
    key + " missing timed vertical reel",
  );
  const cwd = mkdtempSync(join(tmpdir(), "brand-eval-"));
  try {
    execFileSync(
      "ffmpeg",
      ["-v", "error", "-xerror", "-i", join(dir, "poster.png"), "-f", "null", "-"],
      { cwd },
    );
    execFileSync(process.execPath, [gate, join(dir, "reel.mp4"), join(dir, "props.json")], {
      cwd,
      stdio: "inherit",
    });
    console.log(key, "evidence checks passed");
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
}
assert(usable / planned >= 0.8, "Overall copy gate failed");
console.log(
  "Five evidence packages passed. Reviewer identity and feedback provenance require independent verification.",
);
