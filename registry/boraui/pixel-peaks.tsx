"use client";

import { PixelScene, pixelChance, pixelNoise, type PixelBrush, type PixelSceneProps } from "./pixel-scene";

/** Sky from the top down (6), sun, cloud (2), far range (2), snow (2), rock (3), hill (2), grass, lake. */
export const peakLooks = {
  Dawn: ["#2f4f63", "#567682", "#93a295", "#d8c19a", "#f0a878", "#e8805c", "#fff0c9", "#f9dcb4", "#d59a82", "#b98478", "#93686c", "#fff3de", "#b79aa0", "#b0644a", "#7c433f", "#4b2f3a", "#33302f", "#201f21", "#6f5a3c", "#3d5159"],
  Noon: ["#2f7f91", "#4c9aa3", "#79b6b3", "#a7cdbf", "#cfe0c9", "#e9ecd2", "#fffdf0", "#ffffff", "#bcd3cd", "#86a8a4", "#6b8f90", "#ffffff", "#a9c2c6", "#a88f6d", "#7d6b58", "#4f4a47", "#4d6b3a", "#2f4a2f", "#8fa653", "#2f6c74"],
  Night: ["#0d1413", "#131f1d", "#1b2d29", "#274039", "#36564a", "#4d6f5b", "#f2ecd0", "#3e5f52", "#22372f", "#2b463e", "#203731", "#d5ddc6", "#6b8478", "#3f544a", "#293a34", "#182421", "#121b18", "#0a100f", "#33473a", "#16302c"],
} satisfies Record<string, string[]>;

export type PixelPeaksProps = Omit<PixelSceneProps, "colors" | "draw"> & {
  /** The hour of the day. */
  look?: keyof typeof peakLooks;
  /** Your own twenty colors. */
  colors?: readonly string[];
};

const sky = [0, 1, 2, 3, 4, 5];
const llama = [["  d  ", " dd  ", "dcd  ", " cc    ", " cc    c", " cccccccc", " cccccccc", "  ccccccc", "  c c c c", "  c c c c", "  d d d d"], ["       ", "       ", "       ", "       ", "  cccccc", " cccccccc", "cccccccc", "cccccccc", "dc c c c", "d  c c c", "   d d d"]];

/** One mountain, lit from the left. A crooked ridge splits it in two, and the snow runs down the cracks. */
function mountain(b: PixelBrush, px: number, top: number, base: number, left: number, right: number, seed: number, snow: number) {
  let crest = px;
  for (let y = top; y < base; y++) {
    const d = y - top; crest += pixelNoise(seed + 40, d / 5) * 3.4 - 1.55 + (pixelChance(seed, d) - 0.5);
    const from = px - d * left - pixelNoise(seed + 1, d / 6) * Math.min(9, d * 0.6) - pixelNoise(seed + 2, d / 2.2) * 2.4, to = px + d * right + pixelNoise(seed + 3, d / 7) * Math.min(10, d * 0.6) + pixelNoise(seed + 4, d / 2.2) * 2.4;
    for (let x = Math.ceil(from); x <= to; x++) {
      const lit = x < crest, along = Math.abs(x - crest), crack = pixelNoise((x + (lit ? d * 0.75 : -d * 0.7)) / 7 + seed * 9, d / 26), fine = pixelNoise((x + (lit ? d : -d) * 0.8) / 2.6 + seed, d / 8);
      const white = snow * (0.62 + crack * 0.95) - Math.max(0, along - 3) * 0.16 > d || (crack > 0.63 && d < snow * 1.75 && fine > 0.42);
      const spur = crack > 0.56;
      b.dot(x, y, white ? (lit ? (crack < 0.3 && d > 4 ? 12 : 11) : crack > 0.7 && fine > 0.5 ? 11 : 12) : lit ? (spur ? 14 : fine > 0.86 ? 14 : 13) : spur ? 14 : fine > 0.9 ? 14 : 15);
    }
  }
}

function draw(b: PixelBrush) {
  const { w, h, t } = b, lake = Math.round(h * 0.78), unit = h / 200, sun = Math.round(w * 0.24), high = Math.round(h * 0.47);
  b.layer("sky", 0, (s) => {
    for (let y = 0; y < lake; y++) for (let x = 0; x < s.w; x++) { const near = Math.hypot(x - 16 - sun, (y - high) * 1.25) / (h * 0.62); s.shade(x, y, sky, (y / lake) * 0.86 + Math.max(0, 1 - near) * 0.34); }
    const r = Math.round(8 * unit + 2); for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) s.dot(sun + 16 + x, high + y, 6);
  });
  // Long flat clouds, bright on top
  for (const [i, [row, long, thick]] of ([[0.17, 74, 6], [0.27, 46, 4], [0.36, 92, 5], [0.09, 40, 3]] as const).entries()) for (const half of [0, 1]) {
    const span = w + 140, from = ((t * (0.9 + i * 0.45) + i * 97 + half * span * 0.53) % span) - 120, y0 = Math.round(h * row) + half * 7;
    for (let x = 0; x < long; x++) { const swell = Math.sin((x / long) * Math.PI) * thick * (0.55 + pixelNoise(x / 9 + i * 31 + half * 7) * 0.9), up = Math.round(swell), down = Math.round(swell * 0.3); for (let y = -up; y <= down; y++) if (y > -up + 1 || pixelChance(x, i) > 0.2) b.dot(from + x, y0 + y, y <= -up + Math.max(1, up * 0.45) ? 7 : 8); }
  }
  b.layer("far", b.x * -2, (s) => { const lift = (n: number) => lake - h * 0.17 - pixelNoise(n / 38, 3) * h * 0.17 - Math.abs(pixelNoise(n / 12, 9) - 0.5) * h * 0.08; for (let x = 0; x < s.w; x++) { const top = lift(x), up = lift(x + 4) < top; for (let y = Math.round(top); y < lake; y++) { const d = y - top, fold = pixelNoise((x + d * 0.9) / 9, d / 30 + 7); s.dot(x, y, d > h * 0.2 && s.sift(x, y, (d - h * 0.2) / (h * 0.16)) ? 8 : (up && d < 4) || fold > 0.5 ? 9 : 10); } } });
  b.layer("range", b.x * -5, (s) => {
    const at = (n: number) => 16 + w * n;
    mountain(s, at(0.97), lake - h * 0.4, lake, 0.95, 0.9, 5, 24 * unit); mountain(s, at(0.44), lake - h * 0.3, lake, 1.05, 1.1, 11, 13 * unit); mountain(s, at(0.7), lake - h * 0.56, lake, 0.78, 0.86, 3, 40 * unit); mountain(s, at(0.86), lake - h * 0.27, lake, 1.2, 1.15, 21, 7 * unit); mountain(s, at(0.55), lake - h * 0.19, lake, 1.3, 1.5, 31, 2);
  });
  b.layer("shore", b.x * -8, (s) => { for (let x = 0; x < s.w; x++) { const top = lake - 3 - pixelNoise(x / 26, 4) * 9 * unit - (x < s.w * 0.42 ? (1 - x / (s.w * 0.42)) * 15 * unit : 0); for (let y = Math.round(top); y < lake; y++) s.dot(x, y, y === Math.round(top) && pixelChance(x, 8) > 0.35 ? 18 : 16); } });
  // The lake keeps the mountain, broken in strips
  for (let y = lake; y < h; y++) { const deep = y - lake, wave = Math.sin(deep * 0.9 + t * 1.7) * (0.6 + deep * 0.07) + Math.sin(deep * 0.37 - t * 1.1) * 1.2; for (let x = 0; x < w; x++) { const color = b.at(Math.max(0, Math.min(w - 1, x + wave)), lake - 1 - deep * 1.45); const calm = pixelNoise((x + t * 3) / 22, deep / 1.4 + 50) > 0.7 - deep * 0.002; b.dot(x, y, calm || b.sift(x, y, 0.16 + deep / (h * 0.5)) ? 19 : color); } }
  b.box(0, lake, w, 1, 17);
  // The near bank, its grass, and who lives there
  const bank = (x: number) => h - h * 0.065 - pixelNoise(x / 30, 14) * h * 0.045 - Math.max(0, 1 - x / (w * 0.5)) * h * 0.07;
  b.layer("bank", b.x * -13, (s) => { for (let x = 0; x < s.w; x++) { const top = Math.round(bank(x - 16)); for (let y = top; y < h; y++) s.dot(x, y, 17); if (pixelChance(x, 2) > 0.28) s.dot(x, top, 18); } });
  const slide = Math.round(b.x * -13);
  for (let x = 1; x < w; x += 3) { const tall = 2 + pixelChance(x, 5) * 4, top = Math.round(bank(x)); for (let y = 0; y < tall; y++) b.dot(x + slide + (y > tall * 0.5 ? Math.round(Math.sin(t * 1.4 + x * 0.12) * 0.9) : 0), top - y, y > tall - 2 ? 18 : 17); }
  const herd = [[0.12, 0, false], [0.2, 1, false], [0.29, 0, true]] as const;
  for (const [i, [place, pose, flip]] of herd.entries()) { const x = Math.round(w * place), eats = pose === 1 || Math.sin(t * 0.32 + i * 2) > 0.82; b.sprite(llama[eats ? 1 : 0], x + slide, Math.round(bank(x + 5)) - 11, { c: 11, d: 14 }, flip); }
  // Condors
  for (const i of [0, 1]) { const x = ((t * (3.2 + i) + i * 60) % (w + 40)) - 20, y = h * (0.32 + i * 0.07) + Math.sin(t * 0.5 + i) * 5, wing = Math.round(Math.sin(t * (i ? 2.4 : 1.7)) * 1.4); for (let k = 1; k < 5; k++) { b.dot(x - k, y - (k > 2 ? wing : 0), 15); b.dot(x + k, y - (k > 2 ? wing : 0), 15); } b.box(x, y, 1, 2, 15); }
}

/** A high lake in the Andes, in pixels. The clouds pass, the water breaks the mountain in strips, and the llamas eat. */
export function PixelPeaks({ look = "Dawn", colors, ...props }: PixelPeaksProps) {
  return <PixelScene {...props} colors={colors ?? peakLooks[look]} draw={draw} />;
}
