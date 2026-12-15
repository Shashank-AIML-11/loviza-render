// Reads the encrypted job data the app sent, hides every value from the logs, and hands them to the next steps.
// Both repos are public-safe this way: the run inputs only hold a ciphertext that cannot be read without RENDER_KEY.
import { createDecipheriv, createHash } from "node:crypto";
import { appendFileSync } from "node:fs";

const { PAYLOAD, RENDER_KEY, GITHUB_ENV } = process.env;
if (!PAYLOAD) {
  console.log("No job data: the built-in sample will be rendered.");
  process.exit(0);
}
try {
  if (!RENDER_KEY || !RENDER_KEY.trim()) throw new Error("no key");
  const key = createHash("sha256").update(RENDER_KEY.trim()).digest();
  const raw = Buffer.from(PAYLOAD, "base64url");
  const decipher = createDecipheriv("aes-256-gcm", key, raw.subarray(0, 12));
  decipher.setAuthTag(raw.subarray(12, 28));
  const data = JSON.parse(Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString("utf8"));
  const names = { props_url: "PROPS_URL", upload_path: "UPLOAD_PATH", upload_token: "UPLOAD_TOKEN", qa_path: "QA_PATH", qa_token: "QA_TOKEN", supabase_url: "SUPABASE_URL" };
  for (const [field, env] of Object.entries(names)) {
    const value = String(data[field] ?? "");
    if (!value) continue;
    if (/[\r\n]/.test(value)) throw new Error("bad value");
    console.log(`::add-mask::${value}`);
    appendFileSync(GITHUB_ENV, `${env}=${value}\n`);
  }
  console.log("Job data read.");
} catch {
  console.log("Could not read the job data. The RENDER_KEY in GitHub must be the same value as in the app.");
  process.exit(1);
}
