"use client";

import { useRef, useState } from "react";
import { Glance, GlanceScrub, useGlide } from "./glance";

export type FlightArcProps = {
  from: string;
  to: string;
  /** Local time, as in "09:15". */
  departs: string;
  arrives: string;
  /** How long it flies. */
  minutes: number;
  /** From 0 to 1. */
  progress: number;
  color?: string;
  bare?: boolean;
  className?: string;
};

const W = 412, A = [14, 70], C = [206, -34], B = [398, 70];
const spot = (t: number) => [0, 1].map((i) => (1 - t) ** 2 * A[i] + 2 * (1 - t) * t * C[i] + t * t * B[i]);
const lasts = (minutes: number) => { const h = Math.floor(minutes / 60), m = Math.round(minutes % 60); return [h && `${h}h`, (m || !h) && `${m}m`].filter(Boolean).join(" "); };

/** Where the plane is. Take it by the hand and fly ahead to see what time it will be. */
export function FlightArc({ from, to, departs, arrives, minutes, progress, color = "#9ad4ff", bare, className }: FlightArcProps) {
  const [at, setAt] = useState<number>(), plane = useRef<SVGGElement>(null), gone = useRef<SVGPathElement>(null);
  const t = at ?? Math.min(1, Math.max(0, progress));
  useGlide([t], ([now]) => {
    const [x, y] = spot(now), [ax, ay] = spot(Math.max(0, now - 0.01)), [bx, by] = spot(Math.min(1, now + 0.01));
    plane.current!.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${((Math.atan2(by - ay, bx - ax) * 180) / Math.PI).toFixed(1)})`);
    // The first piece of the same curve
    const cut = [0, 1].map((i) => A[i] + (C[i] - A[i]) * now);
    gone.current!.setAttribute("d", `M${A.join(" ")}Q${cut.map((v) => v.toFixed(1)).join(" ")} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }, { speed: at === undefined ? 4 : 14 });
  const [h, m] = departs.split(":").map(Number), clock = (h * 60 + m + Math.round(t * minutes)) % 1440;
  const word = at !== undefined ? `${String(Math.floor(clock / 60)).padStart(2, "0")}:${String(clock % 60).padStart(2, "0")}` : t >= 1 ? "Landed" : t <= 0 ? lasts(minutes) : `${lasts(minutes * (1 - t))} left`;
  return (
    <Glance label={`Flight from ${from} to ${to}`} className={className} bare={bare} color="#fff">
      <style href="bora-flight-arc" precedence="default">
        {css}
      </style>
      <div className="bora-flight__ends"><strong>{from}</strong><span>{word}</span><strong>{to}</strong></div>
      <GlanceScrub label="Along the way" steps={Math.max(1, Math.round(minutes / 5))} at={t} text={word} className="bora-flight" onMove={setAt}>
        <svg viewBox={`0 0 ${W} 80`} aria-hidden="true">
          <path d={`M${A.join(" ")}Q${C.join(" ")} ${B.join(" ")}`} fill="none" stroke="#77777f" strokeWidth="2.4" strokeDasharray="7 7" />
          <path ref={gone} fill="none" stroke={color} strokeWidth="3.4" strokeLinecap="round" />
          <circle cx={B[0]} cy={B[1]} r="6" fill="#000" stroke={t >= 1 ? color : "#8c8c94"} strokeWidth="2.8" />
          <circle cx={A[0]} cy={A[1]} r="7" fill={color} />
          <g ref={plane}><circle r="25" fill="#000" className="bora-flight__room" /><path className="bora-flight__plane" fill={color} d="M22 0c0-1.9-2.3-3.2-5-3.2H6.5L-3.4-18.5h-4.2L-2.8-3.2h-9.6l-4-5.3h-3.2L-17.3 0l-2.3 8.5h3.2l4-5.3h9.6L-7.6 18.5h4.2L6.5 3.2H17c2.7 0 5-1.3 5-3.2Z" /></g>
        </svg>
      </GlanceScrub>
      <div className="bora-flight__ends"><b>{departs}</b><b>{arrives}</b></div>
    </Glance>
  );
}

const css = `
.bora-flight__ends { display: flex; align-items: baseline; justify-content: space-between; }
.bora-flight__ends > strong { font-size: clamp(1.8rem, 10cqi, 2.4rem); font-weight: 600; letter-spacing: -0.045em; line-height: 1.2; }
.bora-flight__ends > span { color: #a6a6ad; font-size: clamp(1rem, 5.2cqi, 1.2rem); }
.bora-flight__ends > b { font-size: clamp(1.05rem, 6cqi, 1.4rem); font-weight: 450; letter-spacing: -0.02em; }
.bora-flight { margin: 2px 0 8px; cursor: grab; }
.bora-flight:active { cursor: grabbing; }
.bora-flight__plane { transition: scale 420ms cubic-bezier(0.3, 1.5, 0.5, 1); }
.bora-flight:hover .bora-flight__plane { scale: 1.16; }
@media (prefers-reduced-motion: reduce) { .bora-flight__plane { transition: none; } }
`;
