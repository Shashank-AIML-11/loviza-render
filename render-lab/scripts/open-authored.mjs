// Puts the drawing toolkit, which travels with the sealed job instead of being published, in its place. Usage: node scripts/open-authored.mjs props.json
import fs from "node:fs";
const file = process.argv[2];
const props = JSON.parse(fs.readFileSync(file, "utf8"));
const files = props.kitFiles && typeof props.kitFiles === "object" ? Object.entries(props.kitFiles) : [];
for (const [name, text] of files) {
  if (!/^(src\/authored\/[A-Za-z][\w-]*\.tsx?|scripts\/[a-z]+-authored\.mjs|scripts\/music-beats\.py|scripts\/reference-pacing\.mjs)$/.test(name) || typeof text !== "string") { console.log("unexpected file in the job"); process.exit(1); }
  fs.mkdirSync(name.slice(0, name.lastIndexOf("/")), { recursive: true });
  fs.writeFileSync(name, text);
}
delete props.kitFiles;
fs.writeFileSync(file, JSON.stringify(props));
console.log(files.length ? "toolkit ready" : "no toolkit in this job");
