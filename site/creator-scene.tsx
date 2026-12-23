"use client";

import { useEffect, useRef, type ReactNode } from "react";
import "../app/creator/creator.css";
import { contributions, creator } from "../content/creator";

/* The year on GitHub as a relief. Every line is the whole year: smooth at the back, day by day at the front. */
const LINES = 30;
const POINTS = 150;
const relief = Array.from({ length: LINES }, (_, line) => {
  const near = line / (LINES - 1);
  const width = 15 - near * 11.500;
  const heights = Array.from({ length: POINTS + 1 }, (_, point) => {
    const day = (point / POINTS) * (contributions.length - 1);
    let [sum, weight] = [0, 0];
    for (let i = Math.max(0, Math.floor(day - width * 3)); i <= Math.min(contributions.length - 1, day + width * 3); i++) {
      const w = Math.exp(-(((i - day) / width) ** 2) / 2);
      sum += w * Math.sqrt(contributions[i].count);
      weight += w;
    }
    return sum / weight;
  });
  const top = Math.max(...heights);
  return heights.map((height) => (height / top) ** 1.250 * (0.55 + near * 0.45));
});

function Relief() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const pen = canvas.getContext("2d");
    if (!pen) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    const hand = { x: 0.7, y: 0.5, force: 0, wants: 0 };
    let [frame, seen] = [0, false];
    const paint = () => {
      const [w, h, dpr] = [canvas.clientWidth, canvas.clientHeight, Math.min(devicePixelRatio, 2)];
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
      const time = still ? 0 : (performance.now() - start) / 1000;
      const rise = still ? 1 : 1 - (1 - Math.min(1, time / 2.200)) ** 4;
      const tall = Math.min(h * 0.25, w * 0.26);
      hand.force += (hand.wants - hand.force) * 0.06;
      const style = getComputedStyle(canvas);
      const [ground, first] = [style.backgroundColor, style.getPropertyValue("--first")];
      pen.setTransform(dpr, 0, 0, dpr, 0, 0);
      pen.clearRect(0, 0, w, h);
      pen.fillStyle = ground;
      pen.lineJoin = "round";
      relief.forEach((heights, line) => {
        const near = line / (LINES - 1);
        const base = h * (0.3 + near * 0.66);
        const shape = new Path2D();
        heights.forEach((height, point) => {
          const x = point / POINTS;
          const wind = Math.sin(time * 0.55 + line * 0.32 - x * 7) * 3.500 + Math.sin(time * 0.31 + x * 15 + line) * 1.500;
          const lift = hand.force * 34 * Math.exp(-(((x - hand.x) / 0.07) ** 2) - (((base / h - hand.y) / 0.13) ** 2));
          shape.lineTo(x * w, base - height * tall * rise + wind * (0.4 + near) - lift);
        });
        // The ground of each line hides the ones behind it
        const land = new Path2D(shape);
        land.lineTo(w, base + 50); land.lineTo(0, base + 50); land.closePath();
        pen.fill(land);
        const last = line === LINES - 1;
        pen.strokeStyle = last ? first : style.color;
        pen.globalAlpha = last ? 1 : 0.22 + near * 0.5;
        pen.lineWidth = last ? 2.250 : 1.150;
        pen.stroke(shape);
        pen.globalAlpha = 1;
      });
      frame = seen && !still ? requestAnimationFrame(paint) : 0;
    };
    const watch = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; if (seen && !frame) frame = requestAnimationFrame(paint); });
    watch.observe(canvas);
    const size = new ResizeObserver(() => { if (!frame) paint(); });
    size.observe(canvas);
    const theme = new MutationObserver(() => { if (!frame) paint(); });
    theme.observe(document.documentElement, { attributeFilter: ["class"] });
    const scene = canvas.parentElement!;
    const move = (event: PointerEvent) => { const box = canvas.getBoundingClientRect(); hand.x = (event.clientX - box.x) / box.width; hand.y = (event.clientY - box.y) / box.height; hand.wants = 1; };
    const leave = () => { hand.wants = 0; };
    scene.addEventListener("pointermove", move);
    scene.addEventListener("pointerleave", leave);
    return () => { cancelAnimationFrame(frame); watch.disconnect(); size.disconnect(); theme.disconnect(); scene.removeEventListener("pointermove", move); scene.removeEventListener("pointerleave", leave); };
  }, []);
  return <canvas ref={ref} className="relief" aria-hidden="true" />;
}

export function CreatorScene({ children, dark, portrait = true, className = "" }: { children: ReactNode; dark?: boolean; portrait?: boolean; className?: string }) {
  return (
    <section className={`scene ${className}`} data-dark={dark || undefined} data-portrait={portrait || undefined}>
      <Relief />
      <div className="scene__copy">{children}</div>
      {portrait && <img className="scene__portrait" src="/creator/marco-cut.webp" width={720} height={720} alt={creator.name} />}
    </section>
  );
}
