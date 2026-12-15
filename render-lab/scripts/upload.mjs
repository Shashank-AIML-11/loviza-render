// Uploads the finished reel to the app's storage with the one-time ticket the app gave this run.
import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "node:fs";
const { SUPABASE_URL, UPLOAD_PATH, UPLOAD_TOKEN, QA_PATH, QA_TOKEN } = process.env;
if (!SUPABASE_URL || !UPLOAD_PATH || !UPLOAD_TOKEN) { console.log("No upload ticket; skipping upload."); process.exit(0); }
const supabase = createClient(SUPABASE_URL, "anon-not-needed");
// Upload the contact sheet first. The app treats the finished MP4 appearing as the signal that QA evidence is ready.
if (QA_PATH && QA_TOKEN) {
  const qa = await supabase.storage.from("content-media").uploadToSignedUrl(QA_PATH, QA_TOKEN, readFileSync("out/qa-sheet.jpg"), { contentType: "image/jpeg", upsert: true });
  if (qa.error) { console.error("QA sheet upload failed:", qa.error.message); process.exit(1); }
  console.log("Uploaded QA evidence", QA_PATH);
}
const { error } = await supabase.storage.from("content-media").uploadToSignedUrl(UPLOAD_PATH, UPLOAD_TOKEN, readFileSync("out/reel.mp4"), { contentType: "video/mp4", upsert: true });
if (error) { console.error("Upload failed:", error.message); process.exit(1); }
console.log("Uploaded", UPLOAD_PATH);
