"use client";

import { PixelScene, pixelChance, pixelNoise, type PixelBrush, type PixelSceneProps } from "./pixel-scene";

/** Sky from the top down (4), glow, far tower (2), tower (2), warm and cold window, near tower (2), near window, street, train (2), signal, rain, two signs. */
export const cityLooks = {
  Rain: ["#101414", "#1a2221", "#28332f", "#3c463c", "#6b5d45", "#232d2b", "#55543f", "#192120", "#2c3835", "#f0b85c", "#8fb0a0", "#0d1111", "#1f2827", "#ffd88a", "#0a0d0d", "#b9502f", "#ffe3a3", "#ff5a36", "#6f8379", "#f07a43", "#7cc4a8"],
  Sunset: ["#4b3a46", "#8c4f4e", "#d3764f", "#f6b26b", "#ffd99a", "#a9604f", "#ffcf85", "#653f49", "#8f5550", "#ffd27a", "#f3a45f", "#2c2530", "#4a3540", "#ffc56b", "#1f1b24", "#e8dcc3", "#4a3540", "#ff4e35", "#e39a6a", "#fff0c0", "#ff8a56"],
  Paper: ["#ece6d8", "#e3dbc9", "#d8cdb6", "#cabda3", "#f4ecdb", "#bfb196", "#e9dfc9", "#9c8d74", "#b3a489", "#f7efdd", "#d9ccb2", "#5b5043", "#75675a", "#f3dfae", "#463d34", "#c1502f", "#fbeecb", "#c1502f", "#b9ab91", "#c1502f", "#4d7a6b"],
} satisfies Record<string, string[]>;

export type PixelCityProps = Omit<PixelSceneProps, "colors" | "draw"> & {
  /** The weather and the hour. */
  look?: keyof typeof cityLooks;
  /** Leaves the rain out. */
  dry?: boolean;
  /** Your own twenty-one colors. */
  colors?: readonly string[];
};

/** Bowl, steam, sticks and an arrow: there is dinner here. */
const sign = [["o o o", " o o ", "o o o", " o o "], ["     ", "ooooo", "ooooo", " ooo "], ["o   o", " o o ", "  o  ", " o o ", "o   o"], ["  o  ", "  o  ", "ooooo", " ooo ", "  o  "]];

type Tower = { x: number; w: number; h: number; roof: number; kind: number };
/** A row of towers, low in the middle so the sky stays free. */
const row = (wide: number, tall: number, seed: number, from: number, to: number) => { const list: Tower[] = []; for (let x = -6, i = 0; x < wide; i++) { const w = Math.round(from + pixelChance(i, seed) * (to - from)), side = Math.abs(((x + w / 2) / wide) * 2 - 1), h = Math.round(tall * (0.42 + side ** 1.5 * 0.42 + pixelChance(i, seed + 1) * 0.3)); list.push({ x, w, h, roof: Math.floor(pixelChance(i, seed + 2) * 5), kind: Math.floor(pixelChance(i, seed + 3) * 3) }); x += w + (pixelChance(i, seed + 4) > 0.7 ? 3 : 0); } return list; };

const paint = (dry: boolean) => (b: PixelBrush) => {
  const { w, h, t } = b, unit = h / 200, street = Math.round(h * 0.87), rail = Math.round(h * 0.71);
  b.layer("sky", 0, (s) => { for (let y = 0; y < street; y++) for (let x = 0; x < s.w; x++) { const cloud = pixelNoise(x / 46, y / 13) * 0.6 + pixelNoise(x / 17, y / 7 + 30) * 0.4; s.shade(x, y, [0, 1, 2, 3, 4], (y / street) ** 1.3 * 0.86 + (cloud - 0.5) * 0.26); } });
  b.layer("far", b.x * -2, (s) => { for (const one of row(s.w, h * 0.5, 3, 9, 20)) { const top = street - one.h; s.box(one.x, top, one.w, one.h, 5); if (one.roof === 1) s.box(one.x + one.w / 2, top - 9, 1, 9, 5); if (one.roof === 2) s.box(one.x + 2, top - 3, one.w - 4, 3, 5); for (let y = top + 3; y < street; y += 3) for (let x = one.x + 2; x < one.x + one.w - 1; x += 2) if (pixelChance(x, y) > 0.78) s.dot(x, y, 6); } });
  const mid = row(w + 32, h * 0.66, 17, 18, 38);
  b.layer("mid", b.x * -5, (s) => { for (const one of mid) {
    const top = street - one.h, lit = one.x + Math.max(3, Math.round(one.w * 0.24)); s.box(one.x, top, one.w, one.h, 7); s.box(one.x, top, lit - one.x, one.h, 8); s.box(one.x, top, one.w, 1, 8);
    if (one.roof === 0) { s.box(one.x + 4, top - 8, 9, 6, 8); s.box(one.x + 9, top - 8, 4, 6, 7); s.box(one.x + 3, top - 9, 11, 1, 7); s.box(one.x + 5, top - 2, 1, 2, 7); s.box(one.x + 11, top - 2, 1, 2, 7); s.box(one.x + 7, top - 11, 3, 2, 7); }
    if (one.roof === 1) { s.box(one.x + 3, top - 5, one.w - 6, 5, 7); s.box(one.x + 3, top - 5, 4, 5, 8); s.box(one.x + one.w / 2, top - 19, 1, 14, 7); s.box(one.x + one.w / 2 - 2, top - 14, 5, 1, 7); }
    if (one.roof === 2) for (let i = 0; i < 4; i++) s.box(one.x + i * 2, top - i * 3, one.w - i * 4, 3, i % 2 ? 8 : 7);
    if (one.roof === 3) { s.box(one.x + one.w - 9, top - 4, 6, 4, 8); s.box(one.x + 4, top - 2, 5, 2, 8); }
    for (let y = top + 5; y < street - 3; y += one.kind === 1 ? 5 : 6) for (let x = lit + 2; x < one.x + one.w - 3; x += one.kind === 2 ? 6 : 4) { const n = pixelChance(x * 3, y); if (one.kind === 2) s.box(x, y, 4, 2, n > 0.62 ? 9 : n > 0.5 ? 10 : 8); else s.box(x, y, 2, one.kind ? 2 : 3, n > 0.64 ? 9 : n > 0.55 ? 10 : 8); }
  } });
  // Lights go on and off, one at a time
  const slide = Math.round(b.x * -5) - 16;
  for (let i = 0; i < 9; i++) { const one = mid[Math.floor(pixelChance(i, 51) * mid.length)], beat = Math.floor(t / (3 + i * 0.7) + i), lit = one.x + Math.max(3, Math.round(one.w * 0.24)), n = pixelChance(beat, i); if (one.kind === 2) continue; const cols = Math.floor((one.w - 5 - (lit - one.x)) / 4), rows = Math.floor((one.h - 8) / (one.kind === 1 ? 5 : 6)); if (cols < 1 || rows < 1) continue; b.box(slide + lit + 2 + Math.floor(n * cols) * 4, street - one.h + 5 + Math.floor(pixelChance(beat, i + 20) * rows) * (one.kind === 1 ? 5 : 6), 2, one.kind ? 2 : 3, beat % 2 ? 9 : 8); }
  mid.forEach((one, i) => { if (one.roof === 1 && Math.sin(t * 2.4 + i) > 0) b.dot(slide + one.x + one.w / 2, street - one.h - 20, 17); });
  // The line that crosses the city, and its train
  const long = 7, car = Math.round(30 * unit), gone = (t * 34) % ((w + car * long) * 2.1), head = w + 20 - gone;
  b.box(0, rail, w, Math.max(3, 4 * unit), 11); b.box(0, rail, w, 1, 12);
  for (let x = Math.round(b.x * -7) - 20; x < w + 20; x += Math.round(46 * unit)) { b.box(x, rail, 5 * unit, street - rail, 11); b.box(x, rail + 4, 1, street - rail, 12); for (let k = 0; k < 6; k++) { b.box(x - 6 + k, rail + 4 + k * 0.6, 1, 2, 11); b.box(x + 5 * unit + 5 - k, rail + 4 + k * 0.6, 1, 2, 11); } }
  for (let i = 0; i < long; i++) { const x = Math.round(head + i * (car + 1)), top = Math.round(rail - 11 * unit), tall = Math.round(10 * unit); if (x > w || x < -car) continue; b.box(x, top + (i === 0 ? 1 : 0), car, tall, 15); b.box(x + 1, top - 1, car - 2, 1, 12); b.box(x, top + tall, car, 1, 11); for (let k = 3; k < car - 4; k += 5) b.box(x + k, top + 2, 4, Math.round(4 * unit), 16); if (!i) { b.box(x, top + 2, 2, 3, 16); for (let k = 1; k < 34; k++) if (b.sift(x - k, top + tall - 2, 0.7 - k / 50)) b.box(x - k, top + tall - 2, 1, 1 + (k >> 4), 13); } }
  // Near roofs, in the dark, and two signs
  const near = [{ x: -0.02, w: 0.19, h: 0.4 }, { x: 0.17, w: 0.08, h: 0.25 }, { x: 0.79, w: 0.09, h: 0.3 }, { x: 0.88, w: 0.16, h: 0.47 }];
  const by = Math.round(b.x * -10);
  b.layer("near", b.x * -10, (s) => near.forEach((one, i) => { const x = Math.round(16 + one.x * w), top = Math.round(street - one.h * h), wide = Math.round(one.w * w); s.box(x, top, wide, street - top, 11); s.box(x - 1, top, wide + 2, 2, 12); s.box(x, top + 2, 1, street - top, 12); for (let y = top + 7; y < street - 6; y += 9) for (let c = x + 5; c < x + wide - 6; c += 9) { const n = pixelChance(c, y + i); s.box(c, y, 5, 5, n > 0.7 ? 13 : 12); if (n > 0.7) { s.box(c + 2, y, 1, 5, 11); if (n > 0.86) s.box(c + 3, y + 2, 2, 3, 11); } } if (i === 0) { s.box(x + wide - 17, top - 13, 12, 9, 12); s.box(x + wide - 18, top - 14, 14, 1, 11); s.box(x + wide - 11, top - 13, 6, 9, 11); s.box(x + wide - 15, top - 4, 1, 4, 12); s.box(x + wide - 7, top - 4, 1, 4, 12); } if (i === 3) { s.box(x + 9, top - 16, 1, 16, 11); s.box(x + 6, top - 12, 7, 1, 11); s.box(x + 7, top - 8, 5, 1, 11); } }));
  const on = pixelChance(Math.floor(t * 6), 3) > 0.06, sx = Math.round(w * 0.17) + by - 8, sy = Math.round(street - h * 0.36); b.box(sx - 1, sy - 1, 11, 43, on ? 19 : 12); b.box(sx, sy, 9, 41, 11); sign.forEach((rows, i) => b.sprite(rows, sx + 2, sy + 3 + i * 9, { o: on ? (i === 3 ? 20 : 19) : 12 })); b.box(sx + 9, sy + 6, 3, 1, 12); b.box(sx + 9, sy + 34, 3, 1, 12);
  const cx = Math.round(w * 0.88) + by - 7, cy = Math.round(street - h * 0.33); for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) { const d = Math.hypot(x, y); if (d < 6.4) b.dot(cx + x, cy + y, d > 5.2 || (Math.hypot(x - 2, y - 1) > 3.4 && d < 4.2) ? 20 : 11); }
  // Wet street: the city again, upside down and broken
  for (let y = street; y < h; y++) { const deep = y - street, wave = Math.round(Math.sin(deep * 1.3 + t * 2.2) * (0.5 + deep * 0.08)); for (let x = 0; x < w; x++) { const color = b.at(Math.max(0, Math.min(w - 1, x + wave)), street - 1 - deep * 2.6), glow = color === 9 || color === 13 || color === 16 || color === 19 || color === 20 || color === 17; b.dot(x, y, glow && (deep + x) % 3 ? color : dry || b.sift(x, y, 0.72) ? 14 : color === 11 || color === 12 ? 14 : 12); } }
  b.box(0, street, w, 1, 12);
  if (dry) return;
  for (const depth of [0, 1]) for (let i = 0; i < (w * (depth ? 0.32 : 0.55)); i++) { const fast = depth ? 250 : 170, y = (pixelChance(i, 71 + depth) * h + t * fast * (0.85 + pixelChance(i, 73) * 0.3)) % (h * 1.08), x = (((pixelChance(i, 72 + depth) * w - y * 0.16 - Math.floor((t * fast) / h) * 7) % w) + w) % w; for (let k = 0; k < (depth ? 6 : 3); k++) if (y - k < street + 8 * depth) b.dot(x + (k > 2 ? 1 : 0), y - k, 18); }
  for (let i = 0; i < w / 9; i++) { const beat = Math.floor(t * 5 + pixelChance(i, 81) * 7), x = pixelChance(i, beat) * w, y = street + 3 + pixelChance(beat, i) * (h - street - 4); b.dot(x - 1, y, 18); b.dot(x + 1, y, 18); if (beat % 2) b.dot(x, y - 2, 18); }
};
const wet = paint(false), clear = paint(true);

/** A city in the rain, in pixels. Windows go on and off, the train crosses, and the street keeps the lights. */
export function PixelCity({ look = "Rain", dry = look !== "Rain", colors, ...props }: PixelCityProps) {
  return <PixelScene {...props} colors={colors ?? cityLooks[look]} draw={dry ? clear : wet} />;
}
