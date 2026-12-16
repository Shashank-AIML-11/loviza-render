#!/usr/bin/env python3
"""Listen to a reel without ears: loudness, silences, what the voice says (speech-to-text) and a spectrogram picture.

usage: python3 audio-check.py video.mp4 [outdir] [language]   (language: en | hi | auto)
Needs: ffmpeg, sherpa-onnx, numpy; model folder in $WHISPER_DIR (default /tmp/asr/sherpa-onnx-whisper-tiny).
"""
import json, os, re, subprocess, sys, wave
import numpy as np

src = sys.argv[1]
out = sys.argv[2] if len(sys.argv) > 2 else "/tmp/audio-check"
lang = sys.argv[3] if len(sys.argv) > 3 else "auto"
props = sys.argv[4] if len(sys.argv) > 4 else ""
os.makedirs(out, exist_ok=True)

def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)

# 1. loudness and peaks
r = run(["ffmpeg", "-hide_banner", "-nostats", "-i", src, "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"])
t = r.stderr
def grab(pat):
    m = re.findall(pat, t)
    return float(m[-1]) if m else None
loud = {"integrated_LUFS": grab(r"I:\s+(-?[\d.]+) LUFS"), "range_LU": grab(r"LRA:\s+(-?[\d.]+) LU"), "true_peak_dBTP": grab(r"Peak:\s+(-?[\d.]+) dBFS")}

# 2. silences (voice-over should not leave long dead air)
r = run(["ffmpeg", "-hide_banner", "-nostats", "-i", src, "-vn", "-af", "silencedetect=noise=-38dB:d=0.7", "-f", "null", "-"])
sil = [(float(a), float(b)) for a, b in zip(re.findall(r"silence_start: ([\d.]+)", r.stderr), re.findall(r"silence_end: ([\d.]+)", r.stderr))]
dur = float(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", src]).stdout.strip() or 0)

# 3. 16k mono wav for speech-to-text and band analysis
wav = os.path.join(out, "mono16k.wav")
run(["ffmpeg", "-y", "-v", "error", "-i", src, "-vn", "-ac", "1", "-ar", "16000", wav])
with wave.open(wav) as w:
    x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
sr = 16000

# 4. band energy per second: voice band (150-3400 Hz) vs low (below 80 Hz, music bass / sfx thump) vs high (above 5 kHz)
def band(sig, lo, hi):
    f = np.fft.rfftfreq(len(sig), 1 / sr); s = np.abs(np.fft.rfft(sig)) ** 2
    return float(s[(f >= lo) & (f < hi)].sum() + 1e-12)
timeline = []
for s0 in range(0, int(len(x) / sr)):
    seg = x[s0 * sr:(s0 + 1) * sr]
    if len(seg) < sr: break
    # A man's voice itself sounds at 85 to 180 Hz: only what lies below any voice is music or thump.
    v, l, h = band(seg, 150, 3400), band(seg, 30, 80), band(seg, 5000, 8000)
    rms = float(np.sqrt((seg ** 2).mean()) + 1e-9)
    timeline.append({"s": s0, "dB": round(20 * np.log10(rms), 1), "voice_vs_bass_dB": round(10 * np.log10(v / l), 1)})

# 5. what is said
words = ""
segs = []
try:
    import sherpa_onnx
    d = os.environ.get("WHISPER_DIR", "/tmp/asr/sherpa-onnx-whisper-tiny")
    rec = sherpa_onnx.OfflineRecognizer.from_whisper(
        encoder=f"{d}/tiny-encoder.int8.onnx", decoder=f"{d}/tiny-decoder.int8.onnx", tokens=f"{d}/tiny-tokens.txt",
        language="" if lang == "auto" else lang, task="transcribe", num_threads=4)
    step = 25 * sr
    for i in range(0, len(x), step):
        st = rec.create_stream(); st.accept_waveform(sr, x[i:i + step]); rec.decode_stream(st)
        segs.append({"at": i // sr, "text": st.result.text.strip()})
    words = " ".join(s["text"] for s in segs)
except Exception as e:
    words = f"(speech-to-text unavailable: {e})"

# 6. picture of the sound: waveform loudness line + spectrogram
spec = os.path.join(out, "spectrogram.png")
run(["ffmpeg", "-y", "-v", "error", "-i", src, "-vn", "-lavfi", "showspectrumpic=s=1400x420:legend=1:scale=log", spec])

report = {"file": os.path.basename(src), "duration_s": round(dur, 1), "loudness": loud,
          "dead_air_over_0.7s": [{"from": a, "to": b} for a, b in sil],
          "heard": segs, "per_second": timeline[:200]}
json.dump(report, open(os.path.join(out, "report.json"), "w"), indent=1, ensure_ascii=False)

# verdict in plain words
notes = []
I = loud["integrated_LUFS"]
if I is None: notes.append("no audio track found")
else:
    if I < -23: notes.append(f"too quiet ({I} LUFS; reels should sit near -14 to -16)")
    elif I > -10: notes.append(f"too loud ({I} LUFS)")
    else: notes.append(f"loudness ok ({I} LUFS)")
    if (loud["true_peak_dBTP"] or -99) > -1: notes.append("peaks touch 0 dB: clipping risk")
long_gaps = [g for g in sil if g[1] - g[0] > 1.5]
if long_gaps: notes.append(f"{len(long_gaps)} stretch(es) of dead air over 1.5 s: " + ", ".join(f"{a:.1f}-{b:.1f}s" for a, b in long_gaps))
vb = [p["voice_vs_bass_dB"] for p in timeline if p["dB"] > -45]
if vb and np.median(vb) < 0: notes.append("bass/music is louder than the voice band: voice may be buried")
# does the voice say what the captions show? (share of caption words that the speech-to-text also heard)
if props and os.path.exists(props) and not words.startswith("("):
    try:
        cap = [re.sub(r"[^a-z0-9\u0900-\u097f]", "", w["w"].lower()) for w in json.load(open(props)).get("words", [])]
        cap = [c for c in cap if len(c) > 2]
        heard = set(re.sub(r"[^a-z0-9\u0900-\u097f ]", "", words.lower()).split())
        if cap:
            share = sum(1 for c in cap if c in heard) / len(cap)
            notes.append(f"voice matches captions: {share:.0%} of caption words heard" + (" (low: wrong voice, wrong language or a mismatch)" if share < 0.5 else ""))
    except Exception as e:
        notes.append(f"caption match skipped: {e}")
if words.startswith("(") or not words.strip(): notes.append("no speech heard in the audio")
res = json.dumps({"verdict": notes, "heard_text": words, "report": os.path.join(out, "report.json"), "spectrogram": spec}, indent=1, ensure_ascii=False)
open(os.path.join(out, "verdict.txt"), "w").write(res)
print(res)
