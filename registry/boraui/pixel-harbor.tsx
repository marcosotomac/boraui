"use client";

import { PixelScene, pixelChance, pixelNoise, type PixelBrush, type PixelSceneProps } from "./pixel-scene";

/** Sky from the top down (5), star, moon (2), sea (3), glitter, rock (2), tower (3), lamp, beam, cloud, hull. */
export const harborLooks = {
  Watch: ["#0c1312", "#12201f", "#1b3230", "#2b4a45", "#456a5e", "#e8e2c4", "#fbf3d5", "#d9cda2", "#0f2322", "#1b3a38", "#2f5a53", "#f0e2ae", "#0b1110", "#2a3a35", "#efe6cf", "#a79f8c", "#c4492d", "#ffd77a", "#7d8f6b", "#24403c", "#6b2f22"],
  Dusk: ["#3a2d3c", "#6b3f49", "#a9554c", "#dc7f52", "#f4b36f", "#ffe9c2", "#fff0c4", "#ffd58c", "#3b2c3b", "#6a434d", "#b1604f", "#ffdc9a", "#1d1820", "#4a3440", "#fbe6cb", "#b98d80", "#a8352a", "#fff2b8", "#f9cf8a", "#8b4a4c", "#1f2a30"],
  Fog: ["#7f908c", "#93a29b", "#a8b3a9", "#bdc4b6", "#d0d3c3", "#d7dacb", "#eceadb", "#dcdccb", "#51665f", "#6b8078", "#8b9c91", "#dfe0cf", "#2f3f3a", "#4d5f57", "#f4f1e4", "#a8ada0", "#b24a33", "#fff0b0", "#e3dfc0", "#b2bcb0", "#33433f"],
} satisfies Record<string, string[]>;

export type PixelHarborProps = Omit<PixelSceneProps, "colors" | "draw"> & {
  /** The light it is painted in. */
  look?: keyof typeof harborLooks;
  /** Your own twenty-one colors. */
  colors?: readonly string[];
};

const boat = ["      w      ", "      ww     ", "     lwww    ", "     lwww    ", "    llwwww   ", "    llwwww   ", "   lllwwwww  ", "   lllwwwww  ", "  llllwwwwww ", "      h      ", "hhhhhhhhhhhhh", " hhhhhhhhhhh ", "  hhhhhhhhh  "];

function draw(b: PixelBrush) {
  const { w, h, t } = b, sea = Math.round(h * 0.7), unit = h / 200, moon = { x: Math.round(w * 0.27 + b.x * -1), y: Math.round(h * 0.4) }, r = Math.round(13 * unit + 1);
  b.layer("sky", b.x * -1, (s) => {
    for (let y = 0; y < sea; y++) for (let x = 0; x < s.w; x++) s.shade(x, y, [0, 1, 2, 3, 4], (y / sea) ** 1.5 * 0.96 + Math.max(0, 1 - Math.hypot(x - 16 - w * 0.27, y - moon.y) / (h * 0.42)) * 0.3);
    for (let i = 0; i < (w * h) / 620; i++) { const x = pixelChance(i, 1) * s.w, y = pixelChance(i, 2) ** 1.5 * sea * 0.82; s.dot(x, y, pixelChance(i, 3) > 0.45 ? 5 : 3); }
  });
  for (let i = 0; i < 7; i++) if (Math.sin(t * (1 + i * 0.3) + i * 2) > 0.5) { const x = Math.round(w * pixelChance(i, 11)), y = Math.round(sea * 0.6 * pixelChance(i, 12)); b.dot(x, y, 5); b.dot(x - 1, y, 3); b.dot(x + 1, y, 3); b.dot(x, y - 1, 3); b.dot(x, y + 1, 3); }
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.7) { const mark = Math.hypot(x + r * 0.3, y - r * 0.25) < r * 0.28 || Math.hypot(x - r * 0.4, y + r * 0.3) < r * 0.2 || Math.hypot(x - r * 0.15, y - r * 0.6) < r * 0.16; b.dot(moon.x + x, moon.y + y, mark || (x + y > r * 0.95 && b.sift(x, y, 0.5)) ? 7 : 6); }
  // Thin clouds that cross the moon
  for (const [i, [row, long]] of ([[0.37, 86], [0.46, 120], [0.24, 64], [0.55, 96]] as const).entries()) { const span = w + 180, from = ((t * (1.1 + i * 0.35) + i * 130) % span) - 140, y0 = Math.round(h * row); for (let x = 0; x < long; x++) { const thick = Math.sin((x / long) * Math.PI) * (2.2 + pixelNoise(x / 12, i) * 3); for (let y = 0; y < thick; y++) b.dot(from + x, y0 - y + Math.round(pixelNoise(x / 20, i + 4) * 3), 19); } }

  // The sea: rows that get longer as they come closer, and the road of the moon
  for (let y = sea; y < h; y++) { const deep = (y - sea) / (h - sea), long = 5 + deep * 26, row = y - sea, drift = Math.sin(t * 0.7 + row * 0.8) * (2 + deep * 6) + t * (row % 2 ? 1.4 : -1.1); for (let x = 0; x < w; x++) { const swell = pixelNoise((x + drift) / long, row / 1.7 + Math.floor(t * 0.6) * 0), road = Math.abs(x - moon.x) / (3 + deep * w * 0.16), spark = pixelNoise((x - drift * 1.6) / (2 + deep * 7), row + Math.floor(t * 5) * 13); b.dot(x, y, road < 1 && spark > 0.36 + road * 0.5 ? 11 : road < 1.7 && spark > 0.52 + road * 0.16 ? 10 : swell > 0.71 - (1 - deep) * 0.1 ? 10 : swell > 0.44 ? 9 : 8); } }
  b.box(0, sea, w, 1, 10);

  // The lighthouse, on its rock
  const foot = { x: Math.round(w * 0.79 + b.x * -7), y: Math.round(sea + 5 * unit) }, tall = Math.round(h * 0.4), head = foot.y - tall - 14 * unit, turn = t * 0.85, lean = Math.cos(turn), front = Math.sin(turn);
  for (const side of [1, -1]) { const reach = lean * side, far = Math.abs(reach) * w * 0.95, way = Math.sign(reach); if (far < 6) continue; for (let i = 5; i < far; i++) { const wide = 1.5 + i * 0.085, x = foot.x + way * i; if (x < 0 || x >= w) break; for (let y = -Math.ceil(wide); y <= wide; y++) { const py = Math.round(head + y + i * 0.02), power = (1 - Math.abs(y) / wide) ** 0.7 * (1 - i / far) * (side * front > 0 ? 1 : 0.62); if (py < sea && b.sift(x, py, power * 0.95)) b.dot(x, py, i < 26 && power > 0.6 ? 17 : 18); } } }
  b.layer("rock", b.x * -7, (s) => { const mid = 16 + Math.round(w * 0.79); for (let x = 0; x < s.w; x++) { const off = (x - mid) / (w * 0.2), top = sea + 15 * unit - (1 - Math.min(1, Math.abs(off) ** 1.7)) * 17 * unit - pixelNoise(x / 6, 21) * 6 * unit - Math.max(0, (x - mid) / (w * 0.22)) ** 0.8 * 18 * unit; if (Math.abs(off) > 1 && x < mid) continue; for (let y = Math.round(top); y < sea + 17 * unit + pixelNoise(x / 4, 5) * 3; y++) { const chip = pixelNoise((x + y) / 5, (y - x * 0.4) / 4); s.dot(x, y, y - top < 2 || (chip > 0.62 && x < mid + w * 0.06) ? 13 : 12); } } });
  for (let y = 0; y <= tall; y++) { const half = (4.6 + (y / tall) * 4.4) * unit, py = foot.y - 7 * unit - tall + y, band = Math.floor((y / tall) * 5) % 2 === 1; for (let x = -Math.round(half); x <= Math.round(half); x++) { const dark = x > half * 0.25; b.dot(foot.x + x, py, band ? (dark ? 20 : 16) : dark ? 15 : 14); } }
  const cap = foot.y - 7 * unit - tall, glass = Math.round(4 * unit), g = Math.round(6.5 * unit);
  b.box(foot.x - g, cap - 1, g * 2 + 1, 2, 12); b.box(foot.x - glass, cap - 9 * unit, glass * 2 + 1, 8 * unit, 17); b.box(foot.x + glass - 1, cap - 9 * unit, 1, 8 * unit, 12); b.box(foot.x - glass, cap - 9 * unit, 1, 8 * unit, 12);
  for (let y = 0; y < 5 * unit; y++) { const half = Math.round(glass + 1.5 - y * 0.95); if (half >= 0) b.box(foot.x - half, cap - 9 * unit - y, half * 2 + 1, 1, y < 1 ? 20 : 16); } b.box(foot.x, cap - 17 * unit, 1, 3 * unit, 12);
  for (const n of [0.3, 0.62]) b.box(foot.x - 1, cap + tall * n, 2, 3 * unit, 12); b.box(foot.x - 2, foot.y - 13 * unit, 3, 6 * unit, 12);
  if (front > 0.93) { const flare = Math.round((front - 0.93) * 260 * unit); for (let y = -flare; y <= flare; y++) for (let x = -flare * 2; x <= flare * 2; x++) { const far = Math.hypot(x / 2, y) / flare; if (far < 1 && b.sift(foot.x + x, head + y, (1 - far) * 0.9)) b.dot(foot.x + x, head + y, 17); } }
  // Foam at the rock, and somebody on the way home
  for (let x = Math.round(w * 0.57); x < w; x++) if (pixelNoise(x / 5 + Math.floor(t * 2) * 3, 8) > 0.5) b.dot(x + slideOf(b), sea + 17 * unit + Math.round(Math.sin(x * 0.3 + t * 2)), 11);
  const bx = Math.round(((t * 1.5 + w * 0.42) % (w + 40)) - 20), by = Math.round(sea + 12 * unit + Math.sin(t * 1.3) * 1.2);
  if (bx < w * 0.6) { b.sprite(boat, bx, by - 12, { w: 14, l: 15, h: 20 }); for (let i = 0; i < 6; i++) b.sprite([boat[10 - i]], bx + Math.round(Math.sin(t * 3 + i) * 1), by + 2 + i, { w: 15, l: 10, h: 8 }); }
}
const slideOf = (b: PixelBrush) => Math.round(b.x * -7);

/** A harbor at night, in pixels. The lighthouse turns, the moon leaves a road on the water, and a boat comes home. */
export function PixelHarbor({ look = "Watch", colors, ...props }: PixelHarborProps) {
  return <PixelScene {...props} colors={colors ?? harborLooks[look]} draw={draw} />;
}
