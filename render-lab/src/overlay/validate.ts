import type { Overlay, ReelProps } from "./types";

/** Problems that would make a render look wrong: two graphics in the same zone at once, or ones past the end. Empty = fine. */
export function overlayProblems(p: Pick<ReelProps, "overlays" | "durationSec" | "background">): string[] {
  const out: string[] = [];
  const hasPresenter = p.background.type === "video";
  const list = p.overlays.map((o, i) => ({ o, i, zone: o.zone ?? "top", end: o.at + (o.hold ?? 1.8) }));
  for (const a of list) {
    if (a.o.at < 0 || a.o.at > p.durationSec - 0.3) out.push(`overlay ${a.i} (${a.o.type}) starts at ${a.o.at}s, outside the reel`);
    if (hasPresenter && a.zone === "center") out.push(`overlay ${a.i} (${a.o.type}) uses the centre, which is where the presenter is`);
  }
  for (let x = 0; x < list.length; x += 1) {
    for (let y = x + 1; y < list.length; y += 1) {
      const a = list[x]!;
      const b = list[y]!;
      if (a.zone === b.zone && a.o.at < b.end && b.o.at < a.end) out.push(`overlays ${a.i} and ${b.i} are both in "${a.zone}" at the same time`);
    }
  }
  return out;
}

export type { Overlay };
