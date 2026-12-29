"use client";

import { PixelScene, pixelChance, pixelNoise, type PixelBrush, type PixelSceneProps } from "./pixel-scene";

/** Air from the top down (5), light, four rows of trees from far to near (2 each), ground (2), stream (3), firefly, deer (2). */
export const pineLooks = {
  Mist: ["#5f7f74", "#7d988a", "#9fb29f", "#c4cbb1", "#e6e0c0", "#fbf3d3", "#86a08f", "#75917f", "#58786a", "#486658", "#2f4d42", "#3f6350", "#14251f", "#25402f", "#1a2c22", "#5d7a45", "#4f7468", "#a9c0ab", "#eef0d6", "#fff3b0", "#8a5a38", "#4a3022"],
  Embers: ["#2b2024", "#50302e", "#8a4732", "#c96f3e", "#f1ab5c", "#ffdc94", "#a05a3d", "#854735", "#64372f", "#4c2b29", "#33201f", "#5a3327", "#140e10", "#2f1c19", "#1c1314", "#7a4a2a", "#5b3a35", "#c97a48", "#ffe0a0", "#ffe08a", "#c98a55", "#5e3524"],
  Moon: ["#0c1514", "#11201d", "#182d28", "#234038", "#355a4c", "#d9e8c4", "#1f3a33", "#19302b", "#152823", "#11211d", "#0d1a17", "#1c342c", "#060c0b", "#122019", "#08100d", "#26402f", "#14302c", "#4f7f6c", "#cfe6c2", "#e9ff9a", "#3d4a3f", "#1c2621"],
} satisfies Record<string, string[]>;

export type PixelPinesProps = Omit<PixelSceneProps, "colors" | "draw"> & {
  /** The air between the trees. */
  look?: keyof typeof pineLooks;
  /** Your own twenty-two colors. */
  colors?: readonly string[];
};

const deer = [["  a a a  ", "  aaa a  ", "    aa   ", "   ccc   ", "  cccc   ", "    cc     ", "    ccccccc ", "    cccccccc", "    cccccccd", "     cccccc ", "     c c  c c", "     c c  c c", "     d d  d d"], ["", "", "", "", "     ccccc  ", "    ccccccc ", "    cccccccc", "   ccccccccd", "  cc cccccc ", " ccc c c  c c", "ccc  c c  c c", "aaa  d d  d d", " a          "]];

/** A pine: tiers that hang, wider as they go down, with the light on one side. */
function pine(b: PixelBrush, x: number, foot: number, tall: number, seed: number, dark: number, light: number) {
  const wide = tall * 0.25, tiers = Math.max(4, Math.round(tall / 9)), trunk = Math.max(1, Math.round(tall / 34));
  b.box(x - Math.floor(trunk / 2), foot - tall * 0.12, trunk, tall * 0.12 + 1, dark);
  for (let y = 0; y < tall * 0.92; y++) {
    const at = y / (tall * 0.92), tier = (at * tiers) % 1, half = Math.max(0.4, wide * at ** 0.86 * (0.52 + tier * 0.55)), left = Math.round(half + (pixelChance(y, seed) - 0.5) * half * 0.34), right = Math.round(half + (pixelChance(y, seed + 1) - 0.5) * half * 0.34);
    for (let i = -left; i <= right; i++) { const edge = i < -left * (0.1 + tier * 0.55) && tier < 0.8; b.dot(x + i, foot - tall + y, edge && pixelChance(i, y + seed) > 0.24 ? light : dark); }
  }
}

function draw(b: PixelBrush) {
  const { w, h, t } = b, unit = h / 200, sun = Math.round(w * 0.6), ground = Math.round(h * 0.8), clearing = (n: number) => Math.min(1, Math.abs(n - 0.52) / 0.42);
  b.layer("air", 0, (s) => { for (let y = 0; y < h; y++) for (let x = 0; x < s.w; x++) s.shade(x, y, [0, 1, 2, 3, 4, 5], (y / ground) * 0.62 + Math.max(0, 1 - Math.hypot((x - 16 - sun) * 0.8, y - h * 0.5) / (h * 0.62)) * 0.5); const r = Math.round(9 * unit + 1); for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.7) s.dot(16 + sun + x, h * 0.47 + y, 5); });
  const rows = [[6, 7, 0.36, 6, 1.5], [8, 9, 0.52, 10, 4], [10, 11, 0.72, 17, 8]] as const;
  rows.forEach(([light, dark, tall, gap, move], depth) => {
    b.layer(`row${depth}`, b.x * -move, (s) => { for (let i = 0, x = -4; x < s.w + 10; i++) { const n = clearing(x / s.w), size = h * tall * (0.42 + n * 0.5 + pixelChance(i, depth + 5) * 0.26); pine(s, Math.round(x), ground + depth * 3 * unit, size, i * 13 + depth * 101, depth === 2 ? 10 : dark, depth === 2 ? 11 : light); x += gap * unit * (0.6 + pixelChance(i, depth + 9) * 0.9) + (depth === 2 ? (1 - n) * 40 : 0); } });
    // Mist that crawls between the rows
    for (let y = Math.round(ground - 34 * unit); y < ground + 6; y++) for (let x = 0; x < w; x++) { const here = pixelNoise((x + t * (2.4 + depth * 1.6) + depth * 90) / 34, (y + depth * 17) / 8) * (1 - Math.abs((y - ground + 11 * unit) / (24 * unit))); if (here > 0.3 && b.sift(x, y, (here - 0.3) * (2.6 - depth * 0.7))) b.dot(x, y, depth === 0 ? 4 : depth === 1 ? 3 : 2); }
  });
  // Light comes down between the trunks
  for (let i = 0; i < 4; i++) { const x0 = sun - 46 * unit + i * 25 * unit, wide = (4 + (i % 2) * 5) * unit, power = 0.24 + Math.sin(t * 0.5 + i * 1.7) * 0.1; for (let y = Math.round(h * 0.3); y < ground; y++) for (let k = 0; k < wide; k++) { const x = Math.round(x0 - (y - h * 0.3) * 0.42 + k); if (b.sift(x, y, power * (1 - (y - h * 0.3) / (h * 0.62)))) b.dot(x, y, 4); } }
  for (let x = 0; x < w; x++) b.box(x, ground - 1 - pixelNoise(x / 7, 77) * 5, 1, 7, 14);
  // The ground, and a stream that comes to you
  const bend = (y: number) => { const d = (y - ground) / (h - ground); return { mid: w * 0.54 + Math.sin(d * 3.1) * w * 0.07 - d * w * 0.05 + b.x * -(8 + d * 5), half: (4 + d ** 1.4 * w * 0.13) }; };
  for (let y = ground; y < h; y++) { const { mid, half } = bend(y), d = (y - ground) / (h - ground); for (let x = 0; x < w; x++) { const off = x - mid + (pixelNoise(y / 3, x > mid ? 1 : 2) - 0.5) * 7; if (Math.abs(off) < half) { const run = pixelNoise((x - mid) / (3 + d * 6), (y - t * 9) / 2.6); b.dot(x, y, run > 0.78 && Math.abs(off) < half * 0.7 ? 18 : run > 0.52 ? 17 : 16); } else b.dot(x, y, Math.abs(off) < half + 1.6 ? 13 : pixelNoise(x / 9, y / 3) > 0.66 && pixelChance(x, y) > 0.35 ? 15 : 14); } }
  for (let i = 0; i < 16; i++) { const d = pixelChance(i, 61), y = ground + 3 + d * (h - ground - 4), { mid, half } = bend(y), x = mid + (pixelChance(i, 62) > 0.5 ? 1 : -1) * (half + pixelChance(i, 63) * 5), r = 1 + d * 3; for (let k = 0; k < r; k++) b.box(x - r + k, y - k, (r - k) * 2 + 1, 1, k > r - 2 ? 15 : 13); }
  const looks = Math.sin(t * 0.35) > -0.35 ? 0 : 1; b.sprite(deer[looks], Math.round(w * 0.38 + b.x * -10), ground - 5, { c: 20, d: 21, a: 21 });
  b.layer("near", b.x * -15, (s) => { for (const [n, tall] of [[-0.01, 1.02], [0.1, 0.78], [0.17, 0.5], [0.83, 0.56], [0.9, 0.86], [1.01, 1.06]]) pine(s, Math.round(16 + n * w), h + 8, h * tall, Math.round(n * 1000) + 7, 12, 13); for (let x = 0; x < s.w; x++) { const n = Math.abs(((x - 16) / w) * 2 - 1), top = h - Math.max(0, n - 0.42) * h * 0.16 - pixelChance(x, 91) * 3 * n; for (let y = Math.round(top); y < h; y++) s.dot(x, y, 12); } });
  for (let i = 0; i < 22; i++) { const x = w * pixelChance(i, 41) + Math.sin(t * 0.6 + i * 2) * 9, y = h * (0.52 + pixelChance(i, 42) * 0.42) + Math.cos(t * 0.8 + i) * 5, glow = Math.sin(t * (1 + pixelChance(i, 43)) + i * 3); if (glow > 0) b.dot(x, y, 19); if (glow > 0.75) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (b.sift(x + dx, y + dy, 0.6)) b.dot(x + dx, y + dy, 19); }
}

/** A clearing between pines, in pixels. The mist crawls, the stream runs, and a deer looks up. */
export function PixelPines({ look = "Mist", colors, ...props }: PixelPinesProps) {
  return <PixelScene {...props} colors={colors ?? pineLooks[look]} draw={draw} />;
}
