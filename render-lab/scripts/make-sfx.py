# Generates the small sound effects used by the studio reel (public/sfx/*.wav). Run: python3 scripts/make-sfx.py
import numpy as np, wave, os
SR = 22050
out = os.path.join(os.path.dirname(__file__), "..", "public", "sfx")
os.makedirs(out, exist_ok=True)
rng = np.random.default_rng(7)

def save(name, x, peak=0.85):
    x = x / (np.max(np.abs(x)) + 1e-9) * peak
    with wave.open(os.path.join(out, name + ".wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype("<i2").tobytes())

def lowpass_sweep(n, f0, f1):
    # noise through a one-pole low-pass whose cutoff sweeps f0 -> f1
    noise = rng.standard_normal(n)
    y = np.zeros(n); a_prev = 0.0
    for i in range(n):
        f = f0 + (f1 - f0) * (i / n)
        a = 1 - np.exp(-2 * np.pi * f / SR)
        a_prev += a * (noise[i] - a_prev)
        y[i] = a_prev
    return y

# whoosh: rising filtered noise, soft attack, quick tail
n = int(0.55 * SR); t = np.linspace(0, 1, n)
env = np.sin(np.pi * np.clip(t * 1.15, 0, 1)) ** 1.6
save("whoosh", lowpass_sweep(n, 300, 5200) * env)

# pop: short falling sine with fast decay
n = int(0.14 * SR); t = np.arange(n) / SR
f = 900 - 5200 * t
save("pop", np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 34))

# tick: tiny keyboard click
n = int(0.035 * SR); t = np.arange(n) / SR
save("tick", (rng.standard_normal(n) * 0.6 + np.sin(2 * np.pi * 2200 * t)) * np.exp(-t * 160), 0.7)

# ding: two soft bell partials
n = int(0.5 * SR); t = np.arange(n) / SR
save("ding", (np.sin(2 * np.pi * 1318 * t) + 0.5 * np.sin(2 * np.pi * 1976 * t)) * np.exp(-t * 9), 0.7)

# slam: low thump for price strike / hard cut
n = int(0.28 * SR); t = np.arange(n) / SR
save("slam", np.sin(2 * np.pi * np.cumsum(140 - 300 * t) / SR) * np.exp(-t * 14) + rng.standard_normal(n) * np.exp(-t * 60) * 0.25)
