"use client";

import { useRef, useState } from "react";
import { Glance, GlanceScrub, useGlide } from "./glance";

export type ClimbBarsProps = {
  /** The height at each moment, the oldest first. */
  heights: number[];
  unit?: string;
  label?: string;
  /** Words under the bars, spread from start to end. */
  times?: string[];
  color?: string;
  bare?: boolean;
  className?: string;
};

const W = 412, H = 84;

/** The hill behind you, in slices. Run a finger over it and the slices rise to meet you, like grass. */
export function ClimbBars({ heights, unit = "m", label = "Elevation", times = [], color = "#d3f04e", bare, className }: ClimbBarsProps) {
  const [at, setAt] = useState<number>(), bars = useRef<SVGGElement>(null), last = heights.length - 1;
  const low = Math.min(...heights), high = Math.max(...heights), each = W / heights.length, here = at ?? last;
  useGlide(heights.map((height, i) => {
    const near = at === undefined ? 0 : Math.exp(-(((i - at) / 2.6) ** 2));
    return 16 + ((height - low) / (high - low || 1)) * (H - 26) + near * 10;
  }), (now) => [...bars.current!.children].forEach((bar, i) => { bar.setAttribute("y", (H - now[i]).toFixed(1)); bar.setAttribute("height", now[i].toFixed(1)); }), { speed: 13, stagger: 11 });
  const back = last - here;
  return (
    <Glance label={label} className={className} bare={bare} color={color} value={Math.round(heights[here])} unit={unit} side={label} icon={<svg viewBox="0 0 34 34" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinejoin="round"><path d="M2 27 11.5 11l5.2 8.6L21.5 9 32 27Z" /><path d="m11.5 11 4 6.6" /></svg>}>
      <style href="bora-climb-bars" precedence="default">
        {css}
      </style>
      <GlanceScrub label={`${label}, along the way`} steps={last} at={at === undefined ? undefined : at / last} text={`${Math.round(heights[here])} ${unit}${back ? `, ${back} back` : ", now"}`} className="bora-climb" onMove={(to) => setAt(to === undefined ? undefined : Math.min(last, Math.floor(to * heights.length)))}>
        <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true"><g ref={bars} fill={color}>{heights.map((_, i) => <rect key={i} x={(i * each + each * 0.14).toFixed(2)} width={(each * 0.62).toFixed(2)} rx={(each * 0.22).toFixed(2)} data-here={i === here || undefined} />)}</g></svg>
      </GlanceScrub>
      {times.length > 0 && <p className="bora-glance__foot">{times.map((time) => <span key={time}>{time}</span>)}</p>}
    </Glance>
  );
}

const css = `
.bora-climb rect { transition: fill 260ms; }
.bora-climb rect[data-here] { fill: #fff; }
@media (prefers-reduced-motion: reduce) { .bora-climb rect { transition: none; } }
`;
