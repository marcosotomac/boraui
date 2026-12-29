"use client";

import { useRef } from "react";
import { Glance, GlanceScrub, useGlide } from "./glance";

export type DegreeBarsProps = {
  value: number;
  /** The coldest and the warmest on the scale. */
  low: number;
  high: number;
  /** Lets people set it, as a thermostat. */
  onChange?: (value: number) => void;
  step?: number;
  /** One word for how it is. */
  side?: string;
  icon?: React.ReactNode;
  label?: string;
  bare?: boolean;
  className?: string;
};

const W = 412, H = 68, BARS = 23;
const RAMP = [[82, 136, 255], [112, 200, 246], [196, 232, 196], [250, 226, 110], [250, 164, 66], [240, 98, 56]];
const paint = (part: number) => { const at = Math.min(RAMP.length - 1.001, part * (RAMP.length - 1)), i = Math.floor(at), rest = at - i; return `rgb(${RAMP[i].map((value, c) => Math.round(value + (RAMP[i + 1][c] - value) * rest)).join(" ")})`; };

/** The temperature between the coldest and the warmest of the day. Give it onChange and it turns into a thermostat you slide. */
export function DegreeBars({ value, low, high, onChange, step = 0.5, side, icon, label = "Temperature", bare, className }: DegreeBarsProps) {
  const bars = useRef<SVGGElement>(null), mark = useRef<SVGRectElement>(null), part = Math.min(1, Math.max(0, (value - low) / (high - low || 1)));
  useGlide([part], ([now]) => {
    const x = 5 + now * (W - 10), at = now * (BARS - 1);
    [...bars.current!.children].forEach((bar, i) => {
      // They make room for the white one
      const away = i - at, near = Math.exp(-(away * away) / 5), tall = 30 + (i / (BARS - 1)) * 24 + near * 6;
      bar.setAttribute("x", (5 + (i / (BARS - 1)) * (W - 10) - 6.4 + Math.tanh(away * 1.4) * near * 8).toFixed(1));
      bar.setAttribute("y", (H - 3 - tall).toFixed(1)); bar.setAttribute("height", tall.toFixed(1));
      bar.setAttribute("opacity", Math.min(1, Math.abs(away) * 1.6).toFixed(2));
    });
    const tall = 44 + now * 20;
    mark.current!.setAttribute("x", (x - 4).toFixed(1)); mark.current!.setAttribute("y", (H - tall).toFixed(1)); mark.current!.setAttribute("height", tall.toFixed(1));
  }, { speed: 12, from: 0 });
  const picture = <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true"><g ref={bars}>{Array.from({ length: BARS }, (_, i) => <rect key={i} width="12.8" rx="4.4" fill={paint(i / (BARS - 1))} />)}</g><rect ref={mark} width="8" rx="4" fill="#fff" /></svg>;
  return (
    <Glance label={label} className={className} bare={bare} color="#ffc13d" value={value} format={{ maximumFractionDigits: 1, style: "unit", unit: "degree", unitDisplay: "narrow" }} side={side}
      icon={icon ?? <svg className="bora-degrees__sun" viewBox="0 0 34 34" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><circle cx="17" cy="17" r="6.5" fill="currentColor" stroke="none" />{Array.from({ length: 8 }, (_, i) => <path key={i} d="M17 2.5v3.6" transform={`rotate(${i * 45} 17 17)`} />)}</svg>}>
      <style href="bora-degree-bars" precedence="default">
        {css}
      </style>
      {onChange ? <GlanceScrub hold label={label} steps={Math.round((high - low) / step)} at={part} text={`${value} degrees`} className="bora-degrees" onMove={(to) => { if (to === undefined) return; const next = Number((low + Math.round((to * (high - low)) / step) * step).toFixed(4)); if (next !== value) onChange(next); }}>{picture}</GlanceScrub> : <div className="bora-degrees" role="meter" aria-label={label} aria-valuemin={low} aria-valuemax={high} aria-valuenow={value}>{picture}</div>}
      <p className="bora-glance__foot"><span>{low}°</span><span>{high}°</span></p>
    </Glance>
  );
}

const css = `
.bora-degrees > svg { display: block; width: 100%; height: auto; }
.bora-degrees[role="slider"] { cursor: ew-resize; }
.bora-degrees__sun { animation: bora-degrees-turn 26s linear infinite; }
@keyframes bora-degrees-turn { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .bora-degrees__sun { animation: none; } }
`;
