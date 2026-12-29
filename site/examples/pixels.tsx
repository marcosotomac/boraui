"use client";

import { useState, type ComponentType, type ReactNode } from "react";
import { PixelCity, type PixelCityProps } from "../../registry/boraui/pixel-city";
import { PixelHarbor, type PixelHarborProps } from "../../registry/boraui/pixel-harbor";
import { PixelOrbit, type PixelOrbitProps } from "../../registry/boraui/pixel-orbit";
import { PixelPeaks, type PixelPeaksProps } from "../../registry/boraui/pixel-peaks";
import { PixelPines, type PixelPinesProps } from "../../registry/boraui/pixel-pines";
import { PixelScene, pixelNoise, type PixelBrush } from "../../registry/boraui/pixel-scene";
import { PixelViaduct, type PixelViaductProps } from "../../registry/boraui/pixel-viaduct";
import type { Examples } from "./shared";
import "./pixels.css";

type Scene<Look> = ComponentType<{ look?: Look; children?: ReactNode }>;
/** The scene where it belongs: behind the first screen of a page. */
function Cover<Look extends string>({ of: Scene, looks, light = [], title, text, action, side }: { of: Scene<Look>; looks: Look[]; /** The looks that need dark letters. */ light?: Look[]; title: string; text: string; action: string; side?: boolean }) {
  const [look, set] = useState(looks[0]);
  return (
    <div className="px" data-ink={light.includes(look) ? "dark" : undefined} data-side={side || undefined}>
      <Scene look={look}>
        <div className="px__say"><h3>{title}</h3><p>{text}</p><button type="button">{action}</button></div>
        <div className="px__looks" role="group" aria-label="Look">{looks.map((one) => <button key={one} type="button" aria-pressed={one === look} onClick={() => set(one)}>{one}</button>)}</div>
      </Scene>
    </div>
  );
}
/** The other looks, next to each other. */
const Strip = <Look extends string>({ of: Scene, looks }: { of: Scene<Look>; looks: Look[] }) => <div className="px-strip">{looks.map((look) => <div key={look}><Scene look={look} /></div>)}</div>;

const fish = [["  oo   ", "ooooo o", "okoooooo", "ooooo o", "  oo   "], ["  ww  ", "wwwww w", "wkwwwww", "wwwww w"]];
/** A scene of your own: a tank, two dozen lines. */
function tank(b: PixelBrush) {
  const { w, h, t } = b;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const ray = pixelNoise((x + y * 0.55) / 15 + t * 0.12, 2); b.shade(x, y, [0, 1, 2, 3], (y / h) * -0.55 + 0.7 + (ray > 0.55 ? (1 - y / h) * 0.34 : 0)); }
  for (let x = 0; x < w; x++) { const top = h - 9 - pixelNoise(x / 18, 5) * 10; for (let y = Math.round(top); y < h; y++) b.dot(x, y, y < top + 1.5 ? 5 : b.sift(x, y, 0.2) ? 5 : 4); }
  for (let i = 0; i < w / 11; i++) { const x = i * 11 + (i % 3) * 3, tall = h * (0.12 + pixelNoise(i, 8) * 0.34); for (let y = 0; y < tall; y++) { const sway = Math.sin(t * 1.1 + y * 0.13 + i) * (y / tall) * 5; b.dot(x + sway, h - 9 - y, 7); b.dot(x + 1 + sway, h - 9 - y, 6); if (y % 5 === i % 5) b.box(x + sway + (y % 2 ? 2 : -2), h - 9 - y, 2, 2, 7); } }
  for (let i = 0; i < 9; i++) { const back = i % 2 === 1, way = (t * (5 + (i % 4) * 2.4) + i * 61) % (w + 30), x = back ? w + 10 - way : way - 15; b.sprite(fish[i % 2], x, h * (0.18 + (i * 0.083) % 0.56) + Math.sin(t + i) * 4, { o: 8, w: 9, k: 4 }, !back); }
  for (let i = 0; i < 14; i++) { const up = (t * 13 + i * 31) % h, x = w * (i % 2 ? 0.24 : 0.71) + Math.sin(up * 0.12 + i) * 4; b.dot(x, h - 12 - up, 9); if (i % 3 === 0) { b.dot(x + 1, h - 12 - up, 9); b.dot(x, h - 13 - up, 9); } }
}

const peaks: NonNullable<PixelPeaksProps["look"]>[] = ["Dawn", "Noon", "Night"], harbor: NonNullable<PixelHarborProps["look"]>[] = ["Watch", "Dusk", "Fog"], orbit: NonNullable<PixelOrbitProps["look"]>[] = ["Rust", "Sea", "Bone"], city: NonNullable<PixelCityProps["look"]>[] = ["Rain", "Sunset", "Paper"], pines: NonNullable<PixelPinesProps["look"]>[] = ["Mist", "Embers", "Moon"], viaduct: NonNullable<PixelViaductProps["look"]>[] = ["Golden", "Winter", "Late"];
export const pixels: Examples = {
  "pixel-peaks": [["Behind a headline", <Cover of={PixelPeaks} looks={peaks} title="See the whole range" text="Every project of the company, from up here." action="Start climbing" side />], ["Three hours of the same day", <Strip of={PixelPeaks} looks={peaks} />]],
  "pixel-harbor": [["Behind a headline", <Cover of={PixelHarbor} looks={harbor} light={["Fog"]} title="Somebody stays up" text="Alerts that wake a person only when they should." action="Take the first watch" side />], ["Three kinds of night", <Strip of={PixelHarbor} looks={harbor} />]],
  "pixel-city": [["Behind a headline", <Cover of={PixelCity} looks={city} light={["Paper"]} title="Open all night" text="The kitchen closes. The orders keep coming in." action="Open yours" />], ["With and without rain", <Strip of={PixelCity} looks={city} />]],
  "pixel-pines": [["Behind a headline", <Cover of={PixelPines} looks={pines} light={["Mist"]} title="A quiet place to think" text="One page, one idea, nobody typing next to you." action="Write something" />], ["Mist, fire and moon", <Strip of={PixelPines} looks={pines} />]],
  "pixel-orbit": [["Behind a headline", <Cover of={PixelOrbit} looks={orbit} light={["Bone"]} title="Small crew, long trips" text="Plan the next ten years with six people." action="Join the crew" side />], ["Three planets", <Strip of={PixelOrbit} looks={orbit} />]],
  "pixel-viaduct": [["Behind a headline", <Cover of={PixelViaduct} looks={viaduct} light={["Golden", "Winter"]} title="Every Friday, on time" text="Releases that leave the station when they said." action="See the timetable" />], ["Three seasons", <Strip of={PixelViaduct} looks={viaduct} />]],
  "pixel-scene": [["A tank, in two dozen lines", <div className="px"><PixelScene colors={["#0b2f33", "#125056", "#1f7a7c", "#5fb3a4", "#1f2320", "#b89b6c", "#1d5a40", "#2f8a55", "#ef7f3d", "#f7efd8"]} draw={tank} /></div>]],
};
