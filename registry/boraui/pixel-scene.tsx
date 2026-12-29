"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

/** What a scene paints with. Every color is a place in the palette, never a value. */
export type PixelBrush = {
  /** Size in art pixels. */
  w: number;
  h: number;
  /** Seconds of the scene. */
  t: number;
  /** Where the pointer is, softly, from -1 to 1. */
  x: number;
  y: number;
  dot: (x: number, y: number, color: number) => void;
  box: (x: number, y: number, w: number, h: number, color: number) => void;
  /** Picks between the colors of a ramp with an ordered dither. `value` goes from 0 to 1. */
  shade: (x: number, y: number, ramp: readonly number[], value: number) => void;
  /** True for the share of the pixels that `value` says, always the same ones. */
  sift: (x: number, y: number, value: number) => boolean;
  /** The color that is already there. */
  at: (x: number, y: number) => number;
  /** A drawing made of letters. Spaces are left empty. */
  sprite: (rows: readonly string[], x: number, y: number, key: Record<string, number>, flip?: boolean) => void;
  /** Paints once and keeps it. It can slide up to 16 pixels to the sides. */
  layer: (name: string, slide: number, paint: (brush: PixelBrush) => void) => void;
};

export type PixelSceneProps = {
  /** The whole palette, in the order the scene expects. Six digits each. */
  colors: readonly string[];
  draw: (brush: PixelBrush) => void;
  /** Side of an art pixel on screen. Without it, the scene picks the one that fits its size. */
  pixel?: number;
  /** 0 keeps it still. */
  speed?: number;
  /** What goes over it. */
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
};

const NONE = 255, PAD = 16, bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => (n + 0.5) / 16);

/** The same number always gives the same chance, from 0 to 1. */
export const pixelChance = (x: number, y = 0) => { let n = Math.imul(Math.floor(x) ^ 0x5bd1e995, 374761393) + Math.imul(Math.floor(y) + 7919, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
/** Soft noise from 0 to 1. */
export const pixelNoise = (x: number, y = 0) => {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  const top = pixelChance(i, j) * (1 - a) + pixelChance(i + 1, j) * a, low = pixelChance(i, j + 1) * (1 - a) + pixelChance(i + 1, j + 1) * a;
  return top * (1 - b) + low * b;
};

type Layers = Map<string, Uint8Array>;
function brushOn(cells: Uint8Array, w: number, h: number, t: number, x: number, y: number, layers?: Layers): PixelBrush {
  const dot: PixelBrush["dot"] = (px, py, color) => { px = Math.round(px); py = Math.round(py); if (px >= 0 && py >= 0 && px < w && py < h) cells[py * w + px] = color; };
  const sift: PixelBrush["sift"] = (px, py, value) => value > bayer[(Math.round(py) & 3) * 4 + (Math.round(px) & 3)];
  return {
    w, h, t, x, y, dot, sift,
    box: (px, py, bw, bh, color) => { const x0 = Math.max(0, Math.round(px)), y0 = Math.max(0, Math.round(py)), x1 = Math.min(w, Math.round(px) + Math.round(bw)), y1 = Math.min(h, Math.round(py) + Math.round(bh)); for (let j = y0; j < y1; j++) if (x1 > x0) cells.fill(color, j * w + x0, j * w + x1); },
    shade: (px, py, ramp, value) => { const n = Math.min(0.9999, Math.max(0, value)) * (ramp.length - 1), i = Math.floor(n); dot(px, py, ramp[sift(px, py, n - i) ? i + 1 : i]); },
    at: (px, py) => { px = Math.round(px); py = Math.round(py); return px >= 0 && py >= 0 && px < w && py < h ? cells[py * w + px] : NONE; },
    sprite: (rows, px, py, key, flip) => rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const color = key[row[flip ? row.length - 1 - i : i]]; if (color !== undefined) dot(px + i, py + j, color); } }),
    layer: (name, slide, paint) => {
      const wide = w + PAD * 2; let kept = layers?.get(name);
      if (!kept) { kept = new Uint8Array(wide * h).fill(NONE); paint(brushOn(kept, wide, h, 0, 0, 0)); layers?.set(name, kept); }
      const move = PAD - Math.max(-PAD, Math.min(PAD, Math.round(slide)));
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const color = kept[j * wide + i + move]; if (color !== NONE) cells[j * w + i] = color; }
    },
  };
}

/** A canvas where every pixel is a pixel. It paints with a closed palette at the pace of old films, follows the pointer a little, and rests when nobody can see it. */
export function PixelScene({ colors, draw, pixel, speed = 1, children, className, style }: PixelSceneProps) {
  const box = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), paint = useRef(draw), key = colors.join();
  useEffect(() => { paint.current = draw; });
  useEffect(() => {
    const el = box.current!, view = canvas.current!, pen = view.getContext("2d")!, still = speed === 0 || matchMedia("(prefers-reduced-motion: reduce)").matches;
    const inks = new Uint32Array(256); key.split(",").forEach((hex, i) => { const n = parseInt(hex.slice(1), 16); inks[i] = (255 << 24) | ((n & 255) << 16) | (n & 0xff00) | (n >> 16); });
    const layers: Layers = new Map(), to = { x: 0, y: 0 }, now = { x: 0, y: 0 };
    let w = 0, h = 0, cells = new Uint8Array(), image: ImageData | undefined, out = new Uint32Array(), frame = 0, last = 0, t = 6, live = false;
    const show = () => {
      if (!image) return; now.x += (to.x - now.x) * 0.16; now.y += (to.y - now.y) * 0.16;
      paint.current(brushOn(cells, w, h, t, now.x, now.y, layers));
      for (let i = 0; i < cells.length; i++) out[i] = inks[cells[i]];
      pen.putImageData(image, 0, 0);
    };
    const step = (time: number) => { frame = requestAnimationFrame(step); if (time - last < 82) return; t += Math.min(0.2, last ? (time - last) / 1000 : 0) * speed; last = time; show(); };
    const fit = () => {
      const width = el.clientWidth, height = el.clientHeight; if (!width || !height) return;
      const side = pixel ?? Math.max(2, Math.min(6, Math.round(Math.max(width / 400, height / 260))));
      w = Math.ceil(width / side); h = Math.ceil(height / side); view.width = w; view.height = h; view.style.width = `${w * side}px`; view.style.height = `${h * side}px`;
      cells = new Uint8Array(w * h); image = pen.createImageData(w, h); out = new Uint32Array(image.data.buffer); layers.clear(); show();
    };
    const size = new ResizeObserver(fit); size.observe(el);
    const look = new IntersectionObserver(([entry]) => { live = entry.isIntersecting; cancelAnimationFrame(frame); frame = 0; last = 0; if (live && !still) frame = requestAnimationFrame(step); }); look.observe(el);
    const move = (event: PointerEvent) => { if (!live || still || event.pointerType === "touch") return; const rect = el.getBoundingClientRect(); to.x = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width) * 2 - 1)); to.y = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height) * 2 - 1)); };
    window.addEventListener("pointermove", move, { passive: true });
    return () => { size.disconnect(); look.disconnect(); cancelAnimationFrame(frame); window.removeEventListener("pointermove", move); };
  }, [key, pixel, speed]);
  return (
    <div ref={box} className={className ? `bora-pixel ${className}` : "bora-pixel"} style={{ background: colors[0], ...style }}>
      <style href="bora-pixel-scene" precedence="default">
        {css}
      </style>
      <canvas ref={canvas} aria-hidden="true" />
      {children && <div className="bora-pixel__over">{children}</div>}
    </div>
  );
}

const css = `
.bora-pixel { position: relative; isolation: isolate; overflow: hidden; width: 100%; height: 100%; }
.bora-pixel > canvas { position: absolute; top: 0; left: 0; z-index: -1; display: block; max-width: none; image-rendering: pixelated; }
.bora-pixel__over { position: relative; width: 100%; height: 100%; }
`;
