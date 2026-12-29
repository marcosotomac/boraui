"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Glance, GlanceScrub } from "./glance";

export type PingLineProps = {
  /** The last measures, the newest at the end. Add one and drop the first to make it run. */
  values: number[];
  unit?: string;
  /** What is measured. */
  label?: string;
  side?: string;
  /** From here on the line turns red. */
  limit?: number;
  /** Words under the line, spread from start to end. */
  times?: string[];
  color?: string;
  bare?: boolean;
  className?: string;
};

const W = 412, H = 92, TOP = 10;

/** How fast something answers, as it happens. The line never jumps: it flows to the left, and its head glows where you are now. */
export function PingLine({ values, unit = "ms", label = "Response time", side = "p95", limit = Infinity, times = [], color = "#6fc7f7", bare, className }: PingLineProps) {
  const id = useId().replace(/\W/g, ""), [at, setAt] = useState<number>();
  const root = useRef<SVGSVGElement>(null), here = useRef<number | undefined>(undefined), it = useRef({ low: 0, high: 0, before: [] as number[], last: 0, pace: 900 }), wake = useRef<() => void>(() => {});
  const hot = values[values.length - 1] >= limit, tone = hot ? "#ff7a6b" : color, last = values.length - 1;

  useEffect(() => {
    const svg = root.current!, me = it.current, [line, fill] = svg.querySelectorAll("path"), [head, halo, dot] = svg.querySelectorAll("circle"), guide = svg.querySelector("line")!;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, n = values.length, floor = Math.min(...values), roof = Math.max(...values), gap = (roof - floor || 1) * 0.12;
    const slides = !calm && me.before.length === n && me.before.some((value, i) => i && value !== values[i]), start = performance.now();
    if (slides) me.pace = Math.min(1400, Math.max(260, start - me.last));
    if (!me.before.length) { me.low = floor - gap; me.high = roof + gap; }
    const old = slides ? me.before[0] : values[0], list = [old, ...values], each = W / (n - 1);
    me.before = values; me.last = start;
    let frame = 0, then = start;
    const paint = (now: number) => {
      const soft = calm ? 1 : 1 - Math.exp(-Math.min(0.05, (now - then) / 1000) * 6), gone = slides ? Math.min(1, (now - start) / me.pace) : 1;
      then = now;
      me.low += (floor - gap - me.low) * soft; me.high += (roof + gap - me.high) * soft;
      const y = (value: number) => TOP + (1 - (value - me.low) / (me.high - me.low || 1)) * (H - TOP), x = (i: number) => (i - gone) * each;
      const value = (px: number) => { const p = Math.max(0, Math.min(n, px / each + gone)), i = Math.min(n - 1, Math.floor(p)); return list[i] + (list[i + 1] - list[i]) * (p - i); };
      const points = [`0 ${y(value(0)).toFixed(1)}`];
      for (let i = 1; i <= n; i++) if (x(i) > 0 && x(i) < W) points.push(`${x(i).toFixed(1)} ${y(list[i]).toFixed(1)}`);
      const end = y(value(W)).toFixed(1);
      points.push(`${W} ${end}`);
      line.setAttribute("d", `M${points.join("L")}`);
      fill.setAttribute("d", `M${points.join("L")}V${H + 6}H0Z`);
      for (const one of [head, halo]) one.setAttribute("cy", end);
      if (here.current !== undefined) { const px = here.current * W; dot.setAttribute("cx", String(px)); dot.setAttribute("cy", y(value(px)).toFixed(1)); guide.setAttribute("x1", String(px)); guide.setAttribute("x2", String(px)); }
      frame = gone < 1 || Math.abs(roof + gap - me.high) + Math.abs(floor - gap - me.low) > 0.02 ? requestAnimationFrame(paint) : 0;
    };
    wake.current = () => { if (!frame) { then = performance.now(); paint(then); } };
    paint(start);
    return () => cancelAnimationFrame(frame);
  }, [values]);

  const shown = at === undefined ? values[last] : values[Math.round(at * last)];
  return (
    <Glance label={label} className={className} bare={bare} color={tone} value={Math.round(shown)} unit={unit} side={side} icon={<svg viewBox="0 0 34 34" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><path d="M2 18h6l4-11 7 21 5-14 2.5 4H32" /></svg>}>
      <style href="bora-ping-line" precedence="default">
        {css}
      </style>
      <GlanceScrub label={`${label}, moment by moment`} steps={last} at={at} text={`${Math.round(shown)} ${unit}`} className="bora-ping" onMove={(to) => { here.current = to; setAt(to); wake.current(); }}>
        <svg ref={root} viewBox={`0 0 ${W} ${H + 6}`} aria-hidden="true" data-reading={at !== undefined || undefined} style={{ color: tone }}>
          <defs><linearGradient id={`${id}f`} x1="0" x2="0" y1="0" y2="1"><stop stopColor="currentColor" stopOpacity="0.62" /><stop offset="1" stopColor="currentColor" stopOpacity="0" /></linearGradient></defs>
          {[0.25, 0.5, 0.75].map((x) => <rect key={x} x={W * x} y="4" width="1" height={H} fill="#fff" opacity="0.16" />)}
          <g><path fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round" /><path fill={`url(#${id}f)`} /></g>
          <line y1="2" y2={H + 4} />
          <circle cx={W} r="5" fill="#fff" /><circle className="bora-ping__halo" cx={W} r="11" fill="currentColor" /><circle className="bora-ping__dot" r="5.5" fill="#fff" />
        </svg>
      </GlanceScrub>
      {times.length > 0 && <p className="bora-glance__foot">{times.map((time) => <span key={time}>{time}</span>)}</p>}
    </Glance>
  );
}

const css = `
.bora-ping > svg, .bora-ping > svg * { transition: color 500ms, opacity 260ms; }
.bora-ping line { stroke: #fff; stroke-width: 1.5; opacity: 0; }
.bora-ping__dot { opacity: 0; }
.bora-ping [data-reading] :is(line, .bora-ping__dot) { opacity: 1; }
.bora-ping [data-reading] g { opacity: 0.6; }
.bora-ping__halo { opacity: 0.36; transform-box: fill-box; transform-origin: center; animation: bora-ping-beat 1.8s cubic-bezier(0.22, 1, 0.36, 1) infinite; }
@keyframes bora-ping-beat { from { opacity: 0.7; transform: scale(0.4); } to { opacity: 0; transform: scale(1.9); } }
@media (prefers-reduced-motion: reduce) { .bora-ping > svg, .bora-ping > svg * { transition: none; animation: none; } }
`;
