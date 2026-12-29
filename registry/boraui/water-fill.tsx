"use client";

import { useEffect, useId, useRef } from "react";
import { Glance } from "./glance";
import { feel } from "./touch-feel";

export type WaterFillProps = {
  value: number;
  goal: number;
  /** Lets people drag the water. */
  onChange?: (value: number) => void;
  /** The smallest sip. */
  step?: number;
  unit?: string;
  label?: string;
  color?: string;
  bare?: boolean;
  className?: string;
};

const W = 412, H = 82, ROWS = 18;

/** How much is in, as water that has weight. Drag it and it swings, throws bubbles and takes a moment to calm down. */
export function WaterFill({ value, goal, onChange, step = 0.05, unit = "L", label = "Water today", color = "#7ad7ff", bare, className }: WaterFillProps) {
  const id = useId().replace(/\W/g, ""), root = useRef<SVGSVGElement>(null), push = useRef<(to: number) => void>(() => {}), held = useRef(false);
  const part = Math.min(1, Math.max(0, value / goal));

  useEffect(() => {
    const svg = root.current!, [back, front] = svg.querySelectorAll<SVGPathElement>("path[data-water]"), bubbles = [...svg.querySelectorAll<SVGCircleElement>("circle")];
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, rows = Array.from({ length: ROWS }, () => ({ x: 0, v: 0 }));
    const air = bubbles.map((_, i) => ({ x: 0, y: 0, r: 1.4 + (i % 4) * 0.8, life: 0 }));
    let level = 0, speed = 0, to = 0, frame = 0, before = 0, next = 0;
    const edge = (late: number) => rows.map((row, i) => [level + row.x * late + ((i / (ROWS - 1)) - 0.5) * speed * -0.035, (i / (ROWS - 1)) * (H + 8) - 4]);
    const shape = (points: number[][]) => {
      let d = `M-10 -4L${points[0][0].toFixed(1)} -4`;
      for (let i = 1; i < points.length; i++) { const [ax, ay] = points[i - 1], [bx, by] = points[i]; d += `Q${ax.toFixed(1)} ${ay.toFixed(1)} ${((ax + bx) / 2).toFixed(1)} ${((ay + by) / 2).toFixed(1)}`; }
      return `${d}V${H + 4}H-10Z`;
    };
    const paint = () => { front.setAttribute("d", shape(edge(1))); back.setAttribute("d", shape(edge(-0.7).map(([x, y]) => [x + 9, y]))); };
    const tick = (time: number) => {
      const gone = Math.min(0.032, before ? (time - before) / 1000 : 0.016);
      before = time;
      for (let part = 0; part < 2; part++) {
        const h = gone / 2, was = speed;
        speed += ((to - level) * 70 - speed * 11) * h;
        level += speed * h;
        // What the body of water does, its edge does late
        const kick = (speed - was) * 0.5;
        rows.forEach((row, i) => { const up = rows[i - 1] ?? row, down = rows[i + 1] ?? row; row.v += ((up.x + down.x - 2 * row.x) * 420 - row.x * 34 - row.v * 2.6) * h - kick * Math.cos((i / (ROWS - 1)) * Math.PI * 1.5); });
        rows.forEach((row) => { row.x = Math.max(-26, Math.min(26, row.x + row.v * h)); });
      }
      if (Math.abs(speed) > 60) { const one = air[next++ % air.length]; if (one.life <= 0) { one.life = 1; one.x = level - 14 - (next * 37 % 60); one.y = H - 8 - (next * 13 % 30); } }
      air.forEach((one, i) => { one.life -= gone * 0.8; one.y -= gone * (24 + one.r * 9); const dot = bubbles[i]; dot.setAttribute("cx", (one.x + Math.sin(one.y * 0.2) * 2.5).toFixed(1)); dot.setAttribute("cy", one.y.toFixed(1)); dot.setAttribute("opacity", Math.max(0, Math.min(0.6, one.life)).toFixed(2)); });
      paint();
      const moves = Math.abs(to - level) + Math.abs(speed) + rows.reduce((sum, row) => sum + Math.abs(row.v) * 0.2 + Math.abs(row.x), 0) > 0.6 || air.some((one) => one.life > 0);
      frame = moves ? requestAnimationFrame(tick) : 0;
      if (!moves) before = 0;
    };
    push.current = (goal) => { to = goal * W; if (calm) { level = to; paint(); return; } if (!frame) frame = requestAnimationFrame(tick); };
    return () => cancelAnimationFrame(frame);
  }, []);
  useEffect(() => push.current(part), [part]);

  const set = (next: number) => { const to = Math.min(goal, Math.max(0, Math.round(next / step) * step)); if (Math.abs(to - value) > step / 2) { feel("tick"); onChange?.(Number(to.toFixed(4))); } };
  const pull = (event: React.PointerEvent<HTMLElement>) => { const box = event.currentTarget.getBoundingClientRect(); set(((event.clientX - box.left) / box.width) * goal); };
  const scale = <g>{Array.from({ length: 24 }, (_, i) => <rect key={i} x={((i + 1) * W) / 25 - 0.75} y={H - ((i + 1) % 5 ? 6 : 17)} width="1.5" height="30" />)}</g>;
  return (
    <Glance label={label} className={className} bare={bare} color={color} value={value} format={{ maximumFractionDigits: 2 }} unit={`/ ${goal} ${unit}`} side={`${Math.round(part * 100)}%`} icon={<svg viewBox="0 0 34 34" fill="currentColor"><path d="M17 2.5c5.6 7.2 10 12.3 10 18a10 10 0 0 1-20 0c0-5.7 4.4-10.8 10-18Z" /></svg>}>
      <style href="bora-water-fill" precedence="default">
        {css}
      </style>
      <div className="bora-water" data-hand={onChange ? "" : undefined} role={onChange ? "slider" : "meter"} tabIndex={onChange ? 0 : undefined} aria-label={label} aria-valuemin={0} aria-valuemax={goal} aria-valuenow={value} aria-valuetext={`${value} of ${goal} ${unit}`}
        onPointerDown={onChange && ((event) => { if (event.button) return; held.current = true; event.currentTarget.setPointerCapture(event.pointerId); pull(event); })} onPointerMove={(event) => { if (held.current) pull(event); }} onPointerUp={() => { held.current = false; }} onPointerCancel={() => { held.current = false; }}
        onKeyDown={onChange && ((event) => { const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 5, PageDown: -5, Home: -1e6, End: 1e6 }[event.key]; if (by) { event.preventDefault(); set(value + by * step); } })}>
        <svg ref={root} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
          <defs><clipPath id={`${id}c`}><rect width={W} height={H} rx={H / 2} /></clipPath><linearGradient id={`${id}w`} gradientUnits="userSpaceOnUse" x1="0" x2={W}><stop stopColor="#1f55e0" /><stop offset="0.55" stopColor="#3f9df5" /><stop offset="1" stopColor="#8be4ff" /></linearGradient></defs>
          <g clipPath={`url(#${id}c)`}>
            <rect width={W} height={H} fill="#0d2136" /><g fill="#8ecbff" opacity="0.3">{scale}</g>
            <path data-water="" fill="#2f74c9" opacity="0.55" /><path data-water="" fill={`url(#${id}w)`} />
            <g fill="#04122b" opacity="0.32">{scale}</g>
            {Array.from({ length: 14 }, (_, i) => <circle key={i} r={1.4 + (i % 4) * 0.8} fill="#fff" opacity="0" />)}
          </g>
        </svg>
      </div>
    </Glance>
  );
}

const css = `
.bora-water { border-radius: 60px; outline: 0; -webkit-user-select: none; user-select: none; }
.bora-water[data-hand] { cursor: ew-resize; touch-action: pan-y; }
.bora-water:focus-visible { outline: 2px solid #22b8d6; outline-offset: 5px; }
.bora-water > svg { display: block; width: 100%; height: auto; }
`;
