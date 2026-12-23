"use client";

import { useEffect, useRef, type RefObject } from "react";

const LINES = 25;
const STEP = 14;
const ease = (u: number) => u * u * (3 - 2 * u);

/** The bora is a wind. Its lines go into `gate` on the left and come out on the right; a new `gust` runs along them. */
export function Wind({ gate, gust, playing }: { gate: RefObject<HTMLElement | null>; gust: string; playing: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const blown = useRef(0);

  useEffect(() => { blown.current = performance.now(); }, [gust]);
  useEffect(() => {
    const el = canvas.current!;
    const ctx = el.getContext("2d");
    if (!ctx) return;
    let [w, h, left, right, middle, half] = [0, 0, 0, 0, 0, 0];
    let [frame, time, last, seen] = [0, 0, 0, true];
    let ink = "";
    const mouse = { x: -999, y: -999, toX: -999, toY: -999 };

    const y = (x: number, k: number) => {
      const out = x < left ? (left - x) / left : x > right ? (x - right) / (w - right) : 0;
      const open = ease(Math.min(1, out));
      const wave = Math.sin(x * 0.0065 - time * 0.55 + k * 2.4) * 30 + Math.sin(x * 0.013 - time * 0.9 - k * 4) * 9;
      const at = middle + k * (half + open * h * 0.6) + wave * open;
      const [dx, dy] = [x - mouse.x, at - mouse.y];
      return at + dy * 0.55 * Math.exp(-(dx * dx + dy * dy) / 13000) * open;
    };
    const trace = (from: number, to: number, k: number) => {
      ctx.beginPath();
      ctx.moveTo(from, y(from, k));
      for (let x = from + STEP; x < to; x += STEP) ctx.lineTo(x, y(x, k));
      ctx.lineTo(to, y(to, k));
      ctx.stroke();
    };
    const run = (head: number, long: number, k: number, alpha: number) => {
      for (let x = Math.max(0, head - long); x < Math.min(w, head); x += STEP) {
        if (x + STEP > left && x < right) continue;
        ctx.globalAlpha = alpha * ((x - head + long) / long) ** 2;
        trace(x, Math.min(x + STEP + 0.5, w), k);
      }
    };
    const draw = (now: number) => {
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = ink;
      ctx.lineCap = "round";
      for (let i = 0; i < LINES; i++) {
        const k = (i / (LINES - 1)) * 2 - 1;
        ctx.lineWidth = 1;
        ctx.globalAlpha = 0.27;
        trace(0, left, k);
        trace(right, w, k);
        ctx.lineWidth = 1.8;
        const since = (now - blown.current - ((i * 7) % 11) * 40) / 1500;
        if (since > 0 && since < 1.3) run(ease(Math.min(1, since / 1.3)) * (w + 340), 340, k, 0.85);
        if (i % 4 === 1) run((((time * 0.085 + i * 0.17) % 1) * 1.25) * w, 220, k, 0.6);
      }
      ctx.globalAlpha = 1;
    };
    const tick = (now: number) => {
      time += Math.min(0.05, (now - last) / 1000);
      last = now;
      mouse.x += (mouse.toX - mouse.x) * 0.08;
      mouse.y += (mouse.toY - mouse.y) * 0.08;
      draw(now);
      frame = requestAnimationFrame(tick);
    };
    const start = () => { cancelAnimationFrame(frame); if (playing && seen) { last = performance.now(); frame = requestAnimationFrame(tick); } else draw(Infinity); };
    const measure = () => {
      const [area, box] = [el.getBoundingClientRect(), gate.current!.getBoundingClientRect()];
      const density = Math.min(2, devicePixelRatio);
      [w, h, left, right, middle, half] = [area.width, area.height, box.left - area.left + 1, box.right - area.left - 1, box.top - area.top + box.height / 2, box.height / 2 - 9];
      [el.width, el.height] = [w * density, h * density];
      ctx.setTransform(density, 0, 0, density, 0, 0);
      ink = getComputedStyle(el).color;
      start();
    };
    const point = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const area = el.getBoundingClientRect();
      [mouse.toX, mouse.toY] = [event.clientX - area.left, event.clientY - area.top];
      if (mouse.x === -999) [mouse.x, mouse.y] = [mouse.toX, mouse.toY];
    };
    const size = new ResizeObserver(measure);
    size.observe(el);
    const sight = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; start(); });
    sight.observe(el);
    const theme = new MutationObserver(measure);
    theme.observe(document.documentElement, { attributeFilter: ["class"] });
    addEventListener("pointermove", point, { passive: true });
    return () => { cancelAnimationFrame(frame); size.disconnect(); sight.disconnect(); theme.disconnect(); removeEventListener("pointermove", point); };
  }, [gate, playing]);

  return <canvas ref={canvas} className="finder__wind" aria-hidden="true" />;
}
