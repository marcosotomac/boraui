"use client";

import { PixelScene, pixelChance, pixelNoise, type PixelBrush, type PixelSceneProps } from "./pixel-scene";

/** Sky from the top down (6), sun, cloud (2), three hills (2 each), mist, stone (3), train (3), smoke (2), near leaves (2). */
export const viaductLooks = {
  Golden: ["#4e6f73", "#87998a", "#c9bb8e", "#efc27a", "#f69d58", "#e8744a", "#fff2c4", "#ffe2ae", "#db9a72", "#b7766a", "#9d625f", "#7a5348", "#63433f", "#5a5634", "#40402b", "#f3cf9c", "#d8a878", "#a06f58", "#5f413f", "#7a2a20", "#ffe59a", "#2a2022", "#fff1d6", "#cfa88c", "#241f1c", "#5e5a2c"],
  Winter: ["#8fa7ab", "#a6b9b8", "#bccac5", "#d2dad0", "#e6e6d8", "#f3ecdb", "#fffaf0", "#ffffff", "#c4cfcb", "#a9b9b8", "#94a7a7", "#e4e9e2", "#c1ccc8", "#f5f5ec", "#cfd8d2", "#f0efe4", "#c9c0b2", "#968c82", "#5c5753", "#a63a26", "#ffd98a", "#2c2a2b", "#ffffff", "#c9cfcb", "#3c4442", "#eef0e8"],
  Late: ["#14191a", "#1f2a2a", "#33403a", "#5a5a46", "#8f6f4c", "#c98a50", "#f5e4b8", "#6f6349", "#3c4239", "#33403a", "#29342f", "#26302a", "#1d2622", "#1c2720", "#141c18", "#6d6248", "#6e604d", "#453d35", "#262322", "#5e241b", "#ffcf72", "#0c0e0e", "#a89c80", "#5a5546", "#090c0b", "#1f2a20"],
} satisfies Record<string, string[]>;

export type PixelViaductProps = Omit<PixelSceneProps, "colors" | "draw"> & {
  /** The season and the hour. */
  look?: keyof typeof viaductLooks;
  /** Your own twenty-six colors. */
  colors?: readonly string[];
};

const engine = ["  kk              ", "  kk        rrrrrr", " kkkk  k    rwwrwr", "  kk  kkk   rwwrwr", "rrrrrrrrrrrrrrrrrr", "rrrrrrrrrrrrrrrrrr", "krrrrrrrrrrrrrrrrr", " kkkkkkkkkkkkkkkk ", " kSk kSk kSk kSk  "], coach = ["  kkkkkkkkkkkkkkkkkk  ", " rrrrrrrrrrrrrrrrrrrr ", " rwwrwwrwwrwwrwwrwwrr ", " rwwrwwrwwrwwrwwrwwrr ", " rrrrrrrrrrrrrrrrrrrr ", " rrrrrrrrrrrrrrrrrrrr ", "kkkkkkkkkkkkkkkkkkkkkk", "  kSk kk      kk kSk  "];

function draw(b: PixelBrush) {
  const { w, h, t } = b, unit = h / 200, deck = Math.round(h * 0.6), sun = { x: Math.round(w * 0.7), y: Math.round(h * 0.43) };
  b.layer("sky", 0, (s) => { for (let y = 0; y < h; y++) for (let x = 0; x < s.w; x++) s.shade(x, y, [0, 1, 2, 3, 4, 5], (y / (h * 0.66)) * 0.8 + Math.max(0, 1 - Math.hypot(x - 16 - sun.x, (y - sun.y) * 1.2) / (h * 0.6)) * 0.3); const r = Math.round(13 * unit); for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.7) s.dot(16 + sun.x + x, sun.y + y, 6); });
  for (const [i, [row, long]] of ([[0.13, 90], [0.24, 60], [0.33, 120], [0.42, 80]] as const).entries()) for (const half of [0, 1]) { const span = w + 170, from = ((t * (1.2 + i * 0.4) + i * 71 + half * span * 0.5) % span) - 130, y0 = Math.round(h * row); for (let x = 0; x < long; x++) { const swell = Math.sin((x / long) * Math.PI) * (3 + pixelNoise(x / 11, i * 7 + half) * 6) * (1 - i * 0.12); for (let y = 0; y < swell; y++) b.dot(from + x, y0 - y, y > swell * 0.55 ? 7 : 8); } }
  const hills = [[0.5, 0.15, 60, 9, 10, 2], [0.62, 0.14, 44, 11, 12, 4]] as const;
  hills.forEach(([base, tall, long, light, dark, move], i) => b.layer(`hill${i}`, b.x * -move, (s) => { for (let x = 0; x < s.w; x++) { const lift = (n: number) => h * base - pixelNoise(n / long, i + 3) * h * tall - pixelNoise(n / 9, i + 8) * 3, top = lift(x), up = lift(x + 5) < top; for (let y = Math.round(top); y < h; y++) { const fold = pixelNoise((x + y * 0.8) / 13, y / 21 + i * 9); s.dot(x, y, up && y < top + 3 ? light : fold > 0.55 + (y - top) / (h * 0.7) ? light : dark); } } }));
  // Fields down in the valley, with their hedges
  b.layer("valley", b.x * -6, (s) => { for (let x = 0; x < s.w; x++) { const side = Math.abs((x / s.w) * 2 - 1), top = h * 0.86 - side ** 2.2 * h * 0.24 - pixelNoise(x / 20, 12) * 7; for (let y = Math.round(top); y < h; y++) { const strip = Math.floor((x * 0.5 + y * 2.2) / 17), line = Math.floor(x * 0.5 + y * 2.2) % 17 === 0; s.dot(x, y, line || y < top + 1.5 ? 14 : pixelChance(strip, 4) > 0.5 || (strip + x + y) % 4 === 0 ? 13 : 14); } } });
  const river = (y: number) => w * 0.47 + Math.sin(y / 9) * 9 + b.x * -6; for (let y = Math.round(h * 0.87); y < h; y++) { const half = 2 + (y - h * 0.87) * 0.34; for (let x = -half; x < half; x++) b.dot(river(y) + x, y, pixelNoise((x + y) / 4, y - Math.floor(t * 4)) > 0.7 ? 6 : 4); }
  // The mist of the valley goes behind the arches
  const fog = (from: number, to: number, power: number, seed: number) => { for (let y = Math.round(from); y < to; y++) for (let x = 0; x < w; x++) { const n = pixelNoise((x + t * (2 + seed)) / 42 + seed * 5, (y + seed * 9) / 9), edge = Math.sin(((y - from) / (to - from)) * Math.PI); if (b.sift(x, y, (n * edge - 0.24) * power)) b.dot(x, y, 15); } };
  fog(h * 0.6, h * 0.9, 2.2, 1);

  // The viaduct: tall arches of cut stone, lit from the right
  const span = Math.round(38 * unit), pier = Math.round(9 * unit), first = Math.round(w * 0.5) - span * 12;
  b.layer("stone", b.x * -9, (s) => { for (let x = 0; x < s.w; x++) { const at = (((x - 16 - first) % span) + span) % span, open = at - pier, room = span - pier, bottom = h * 0.92 - Math.abs(((x - 16) / w) * 2 - 1) ** 2.2 * h * 0.27; for (let y = deck; y < bottom; y++) {
    const arch = open >= 0 ? Math.sqrt(Math.max(0, (room / 2) ** 2 - (open - room / 2 + 0.5) ** 2)) : 0, crown = deck + 7 * unit + room / 2 - arch; if (open >= 0 && y > crown) { if (y < crown + 2 * unit && open > room * 0.5) s.dot(x, y, 18); continue; }
    const course = Math.floor((y - deck) / 4), joint = (y - deck) % 4 === 3 || (x + (course % 2) * 4) % 8 === 0, lit = at > pier * 0.62 && at < pier, rim = open >= 0 && y > crown - 2.2; s.dot(x, y, y < deck + 2 ? 16 : rim ? 16 : lit ? 16 : at < pier * 0.28 && y > deck + 10 * unit ? 18 : joint && pixelChance(x, y) > 0.3 ? 18 : 17); } } s.box(0, deck - 2, s.w, 2, 17); for (let x = 0; x < s.w; x += 6) s.box(x, deck - 4, 4, 2, 16); s.box(0, deck + 4 * unit, s.w, 1, 18); });
  // The train goes over it, and its smoke stays behind
  const loop = w + 420, x0 = w + 30 - ((t * 15 + w * 0.62) % loop), top = deck - 13;
  for (let i = 0; i < 34; i++) { const age = i * 0.42 + ((t * 2.4) % 1) * 0.42, x = x0 + 3 + i * 6.3 - ((t * 15) % 6.3), y = top - 3 - age * 3.4 - Math.sin(i * 1.7) * 2, r = 1.6 + age * 0.62; for (let dy = -Math.ceil(r); dy <= r; dy++) for (let dx = -Math.ceil(r); dx <= r; dx++) if (Math.hypot(dx, dy) <= r && b.sift(x + dx, y + dy, 1.25 - age / 11)) b.dot(x + dx, y + dy, dy < -r * 0.1 ? 22 : 23); }
  const ink = { r: 19, w: 20, k: 21, S: 18 }; b.sprite(engine, x0, top, ink); for (let i = 0; i < 6; i++) b.sprite(coach, x0 + 18 + i * 22, top + 1, ink);
  b.layer("wall", b.x * -9, (s) => { for (let x = 0; x < s.w; x++) if (x % 6 < 4) s.box(x, deck - 4, 1, 2, 16); s.box(0, deck - 2, s.w, 1, 16); });
  fog(h * 0.78, h * 0.99, 1.5, 3);
  b.layer("leaves", b.x * -15, (s) => { for (let x = 0; x < s.w; x++) { const side = Math.abs(((x - 16) / w) * 2 - 1), top = h * 1.02 - Math.max(0, side - 0.3) ** 1.4 * h * 0.42 - pixelNoise(x / 8, 17) * 10 * unit * side - pixelChance(x, 18) * 2; for (let y = Math.round(top); y < h; y++) s.dot(x, y, y < top + 4 && pixelChance(x, y) > 0.55 ? 25 : pixelNoise(x / 4, y / 3) > 0.76 ? 25 : 24); } });
}

/** A train over a stone viaduct, in pixels. The smoke hangs in the air and the mist fills the valley. */
export function PixelViaduct({ look = "Golden", colors, ...props }: PixelViaductProps) {
  return <PixelScene {...props} colors={colors ?? viaductLooks[look]} draw={draw} />;
}
