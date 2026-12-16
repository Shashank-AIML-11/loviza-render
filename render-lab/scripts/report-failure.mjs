// Last step of a job that brought its own drawing code and did not finish: tells the app at once, so nobody waits for a file that will never come.
// A report already sent by an earlier step (it names the exact faults) is left alone. Usage: node scripts/report-failure.mjs props.json
import fs from "node:fs";
import { createClient } from "@supabase/supabase-js";
const read = (f) => (fs.existsSync(f) ? fs.readFileSync(f, "utf8") : "");
const { report } = JSON.parse(read(process.argv[2]) || "{}");
if (!report?.path || !report?.token || !process.env.SUPABASE_URL) { console.log("No report to send"); process.exit(0); }
if (/sent \d+ faults back/.test(read("/tmp/own.log"))) { console.log("Already reported"); process.exit(0); }
const qa = read("out/qa.txt");
const faults = qa.startsWith("FAIL") ? qa.split("\n").slice(1).filter((l) => l && !/^(duration=|LUFS=|t=|median )/.test(l)).slice(0, 8) : [];
const problems = faults.length ? faults : ["the job stopped before the file was finished"];
const { error } = await createClient(process.env.SUPABASE_URL, "anon-not-needed").storage.from("content-media").uploadToSignedUrl(report.path, report.token, new Blob([JSON.stringify({ ok: false, problems })], { type: "application/json" }), { contentType: "application/json", upsert: false });
console.log(error ? "Report not sent (one may exist already)" : "Reported to the app");
