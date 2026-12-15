// Bundle the same typefaces for every composition. No dependency on a font CDN at render time.
import { cancelRender, continueRender, delayRender } from "remotion";
import inter from "@fontsource-variable/inter/files/inter-latin-wght-normal.woff2";
import tight from "@fontsource-variable/inter-tight/files/inter-tight-latin-wght-normal.woff2";
import mono from "@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2";
import deva from "@fontsource-variable/noto-sans-devanagari/files/noto-sans-devanagari-devanagari-wght-normal.woff2";
import serif from "@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2";

if (!process.env.REMOTION_NO_FONTS && typeof document !== "undefined") {
  const handle = delayRender("Load bundled reel fonts");
  const faces = [
    new FontFace("Inter", "url(" + inter + ")", { weight: "100 900" }),
    new FontFace("Inter Tight", "url(" + tight + ")", { weight: "100 900" }),
    new FontFace("JetBrains Mono", "url(" + mono + ")", { weight: "100 800" }),
    new FontFace("Noto Sans Devanagari", "url(" + deva + ")", { weight: "100 900" }),
    new FontFace("Instrument Serif", "url(" + serif + ")", { weight: "400", style: "italic" }),
  ];
  Promise.all(faces.map((face) => face.load()))
    .then((loaded) => {
      loaded.forEach((face) => document.fonts.add(face));
      continueRender(handle);
    })
    .catch(cancelRender);
}
