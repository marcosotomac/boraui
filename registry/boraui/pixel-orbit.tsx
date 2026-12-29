"use client";

import { PixelScene, pixelChance, pixelNoise, type PixelBrush, type PixelSceneProps } from "./pixel-scene";

/** Space (2), stars (2), planet from dark to light (6), storm (2), ring (3), moon (3), ship, flame. */
export const orbitLooks = {
  Rust: ["#0d0b0c", "#1b1416", "#6a4f48", "#f4e6cf", "#170f11", "#3f1b1a", "#7e3023", "#bd5530", "#e78f4e", "#fbd191", "#fff1d0", "#a43f28", "#e9c795", "#a3704d", "#5a3830", "#d9cdb9", "#8f7f73", "#40373a", "#f6efe1", "#ffb648"],
  Sea: ["#080d0e", "#10201f", "#3d5f5a", "#e6f1e4", "#0a1415", "#0f3238", "#1a5a5c", "#35897c", "#7fbd97", "#d4ecc0", "#f7ffe9", "#23706a", "#d9e3c4", "#789c88", "#34564f", "#d8d4c4", "#86897c", "#343b39", "#f4f4e6", "#ff9a52"],
  Bone: ["#e9e2d4", "#ddd3c1", "#c2b49c", "#7d6d58", "#3a322b", "#66594b", "#94836e", "#bba88e", "#d9c9b0", "#f3e8d5", "#fffaf0", "#a08d74", "#8a755d", "#b7a489", "#d0c0a6", "#a2927c", "#75675a", "#4a4038", "#38302a", "#c4532f"],
} satisfies Record<string, string[]>;

export type PixelOrbitProps = Omit<PixelSceneProps, "colors" | "draw"> & {
  /** The planet you are passing. */
  look?: keyof typeof orbitLooks;
  /** Your own twenty colors. */
  colors?: readonly string[];
};

const globe = [4, 5, 6, 7, 8, 9], ship = ["    ss    ", "ssssssss  ", " sggsssssss", "ssssssss  ", "    ss    "];

function draw(b: PixelBrush) {
  const { w, h, t } = b, unit = h / 200;
  b.layer("space", b.x * -1, (s) => { for (let y = 0; y < h; y++) for (let x = 0; x < s.w; x++) { const cloud = pixelNoise(x / 70 + y / 90, y / 48 - x / 160) * 0.65 + pixelNoise(x / 24, y / 20 + 40) * 0.35; s.dot(x, y, s.sift(x, y, (cloud - 0.5) * 3) ? 1 : 0); } });
  for (const depth of [0, 1]) b.layer(`stars${depth}`, b.x * -(2 + depth * 3), (s) => { for (let i = 0; i < (w * h) / (depth ? 1500 : 480); i++) { const x = Math.round(pixelChance(i, 31 + depth) * s.w), y = Math.round(pixelChance(i, 33 + depth) * h); s.dot(x, y, depth || pixelChance(i, 36) > 0.8 ? 3 : 2); if (depth && pixelChance(i, 38) > 0.72) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) s.dot(x + dx, y + dy, 2); } });
  // The planet turns, and the light comes from the upper left
  const R = Math.min(h * 0.44, w * 0.42), cx = w * 0.72 + b.x * -6, cy = h * 0.69 + b.y * -2, tilt = -0.3, ct = Math.cos(tilt), st = Math.sin(tilt), ring = (front: boolean) => {
    for (let y = Math.floor(cy - R * 1.1); y < Math.min(h, cy + R * 1.1); y++) for (let x = Math.max(0, Math.floor(cx - R * 2.2)); x < w; x++) {
      const dx = x - cx, dy = y - cy, u = dx * ct + dy * st, v = (-dx * st + dy * ct) / 0.2, far = Math.hypot(u, v) / R; if (far < 1.3 || far > 2.05 || v > 0 !== front) continue;
      const gap = Math.abs(far - 1.68) < 0.025, band = pixelNoise(far * 34, 5), dust = pixelChance(Math.floor(u / 2) + Math.floor(t * 2), Math.floor(far * 60)); if (gap) continue;
      const shadow = !front && u > R * 0.12 && u < R * 1.25 && Math.abs(v) < R * 1.7; if (far > 1.92 && !b.sift(x, y, 0.55)) continue;
      b.dot(x, y, shadow ? 14 : band > 0.62 ? 12 : band > 0.34 || dust > 0.93 ? 13 : 14);
    }
  };
  ring(false);
  for (let y = Math.max(0, Math.floor(cy - R - 3)); y < h; y++) for (let x = Math.max(0, Math.floor(cx - R - 3)); x < Math.min(w, cx + R + 3); x++) {
    const nx = (x - cx) / R, ny = (y - cy) / R, d = nx * nx + ny * ny; if (d > 1) { if (d < 1.05 && nx + ny < -0.2 && b.sift(x, y, 0.42)) b.dot(x, y, 7); continue; }
    const nz = Math.sqrt(1 - d), lat = -nx * st + ny * ct, long = Math.atan2(nx * ct + ny * st, nz) * 2.2 + t * 0.045, curl = pixelNoise(long * 2.6, lat * 9) - 0.5, stripe = pixelNoise(3, lat * 13 + curl * 1.7) * 0.75 + pixelNoise(long * 4.5 + curl * 2, lat * 34) * 0.25;
    const light = -nx * 0.62 - ny * 0.66 + nz * 0.42, spot = Math.hypot((((long - 1.1) % 6.9) + 6.9) % 6.9 - 1, (lat + 0.32) * 5.2);
    b.shade(x, y, globe, Math.max(0, light * 0.98 + 0.04) * (0.68 + stripe * 0.48)); if (light > 0.05 && spot < 0.62) b.dot(x, y, spot < 0.24 ? 9 : spot > 0.5 || !b.sift(x, y, 0.6) ? 11 : 8);
    // The ring leaves its shadow
    const fall = lat + 0.17 + nx * 0.06; if (light > 0.2 && Math.abs(fall) < 0.028 && b.sift(x, y, 0.8)) b.dot(x, y, 5);
  }
  ring(true);
  // A moon, and a ship on its way to it
  const turn = t * 0.05 + 2.5, mx = w * 0.16 + Math.cos(turn) * w * 0.05 + b.x * -4, my = h * 0.72 + Math.sin(turn) * h * 0.06, m = Math.round(12 * unit + 1);
  for (let y = -m; y <= m; y++) for (let x = -m; x <= m; x++) { const d = (x * x + y * y) / (m * m); if (d > 1.04) continue; const light = (-x * 0.62 - y * 0.62) / m + Math.sqrt(Math.max(0, 1 - d)) * 0.42, hole = [[-0.35, -0.2, 0.26], [0.25, -0.5, 0.16], [0.1, 0.25, 0.22], [-0.45, 0.4, 0.13]].some(([a, c, q]) => Math.hypot(x / m - a, y / m - c) < q); b.shade(mx + x, my + y, [17, 16, 15], Math.max(0, light * 1.25 - (hole ? 0.32 : 0))); }
  const trip = (t * 5.5) % (w * 1.5), sx = trip - w * 0.2, sy = h * 0.46 - Math.sin((trip / (w * 1.5)) * Math.PI) * h * 0.1; for (let i = 0; i < 26; i++) if (b.sift(sx - i, sy + 2, 0.95 - i / 28)) b.dot(sx - 1 - i, sy + 2 + (pixelChance(i, Math.floor(t * 9)) > 0.82 ? 1 : 0), i < 9 ? 19 : 2); b.sprite(ship, sx, sy, { s: 18, g: 14 });
}

/** A planet with a ring, in pixels. It turns under its own storms while a small ship goes by. */
export function PixelOrbit({ look = "Rust", colors, ...props }: PixelOrbitProps) {
  return <PixelScene {...props} colors={colors ?? orbitLooks[look]} draw={draw} />;
}
