"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { Glance, GlanceScrub, useGlide } from "./glance";
import { RollingNumber } from "./rolling-number";

export type RunMapProps = {
  /** Kilometers, or whatever `unit` says. */
  distance: number;
  /** How long it took. */
  seconds: number;
  /** The way, as points in a box of 220 by 180. */
  route: [x: number, y: number][];
  /** How much of the way is done, from 0 to 1. */
  progress?: number;
  unit?: string;
  /** Your own map, 220 by 180. */
  map?: ReactNode;
  label?: string;
  color?: string;
  bare?: boolean;
  className?: string;
};

const time = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

/** A town that isn’t anywhere: two slanted grids that meet at a river. */
const Town = () => (
  <><rect x="-80" y="-80" width="380" height="340" fill="#1b222b" />
    <g transform="rotate(-17 110 90)" fill="#242e39">{Array.from({ length: 80 }, (_, i) => { const x = (i % 10) * 37 - 75, y = Math.floor(i / 10) * 33 - 50, park = i % 17 === 5 || i % 23 === 9; return <rect key={i} x={x} y={y} width={i % 7 === 3 ? 14 : 32} height="28" rx="3" fill={park ? "#23402f" : undefined} />; })}</g>
    <path d="M-80 54C-6 30 30 60 62 98s84 58 130 40 60-10 110 6" fill="none" stroke="#1b222b" strokeWidth="30" /><path d="M-80 54C-6 30 30 60 62 98s84 58 130 40 60-10 110 6" fill="none" stroke="#24557c" strokeWidth="21" />
    <g stroke="#3a4754" strokeWidth="4.5" fill="none"><path d="M-60 176 270 75M44-60 128 220" /></g></>
);

/** The way you ran, drawn as you ran it. Slide over the map and go back to any point: how far, how long, how fast. */
export function RunMap({ distance, seconds, route, progress = 1, unit = "km", map, label = "Run", color = "#6fd3f7", bare, className }: RunMapProps) {
  const id = useId().replace(/\W/g, ""), [at, setAt] = useState<number>(), way = useRef<SVGPathElement>(null), dot = useRef<SVGGElement>(null), ground = useRef<SVGGElement>(null);
  const t = at ?? Math.min(1, Math.max(0, progress)), d = `M${route.map((point) => point.join(" ")).join("L")}`;
  useGlide([t], ([now]) => {
    const path = way.current!, spot = path.getPointAtLength(path.getTotalLength() * now);
    path.setAttribute("stroke-dashoffset", (1 - now).toFixed(4));
    dot.current!.setAttribute("transform", `translate(${spot.x.toFixed(1)} ${spot.y.toFixed(1)})`);
    // The map leans towards the runner
    ground.current!.setAttribute("transform", `translate(${((110 - spot.x) * 0.24).toFixed(1)} ${((90 - spot.y) * 0.24).toFixed(1)})`);
  }, { speed: at === undefined ? 2.6 : 12 });
  const pace = distance ? seconds / distance : 0;
  return (
    <Glance label={label} className={className} bare={bare} color={color}>
      <style href="bora-run-map" precedence="default">
        {css}
      </style>
      <div className="bora-jog">
        <div><strong><RollingNumber value={distance * t} format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }} /><small>{unit}</small></strong><b>{time(seconds * t)}</b><span>{Math.floor(pace / 60)}′{String(Math.round(pace % 60)).padStart(2, "0")}″ /{unit}</span></div>
        <GlanceScrub label="Along the way" steps={40} at={t} text={`${(distance * t).toFixed(2)} ${unit}, ${time(seconds * t)}`} className="bora-jog__map" onMove={setAt}>
          <svg viewBox="0 0 220 180" aria-hidden="true">
            <defs><clipPath id={id}><rect width="220" height="180" rx="26" /></clipPath></defs>
            <g clipPath={`url(#${id})`}><g ref={ground}>{map ?? <Town />}
              <path d={d} fill="none" stroke={color} strokeWidth="4.5" strokeLinejoin="round" opacity="0.24" /><path ref={way} d={d} fill="none" stroke={color} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" pathLength="1" strokeDasharray="1" strokeDashoffset="1" />
              <circle cx={route[0][0]} cy={route[0][1]} r="6" fill="#ff6a4d" stroke="#fff" strokeWidth="1.5" />
              <g ref={dot}><circle className="bora-jog__halo" r="15" fill="#6ff0b0" /><circle r="7.5" fill="#6ff0b0" stroke="#0c3a26" strokeWidth="2.6" /></g></g></g>
            <rect x="0.5" y="0.5" width="219" height="179" rx="25.5" fill="none" stroke="#fff" opacity="0.1" />
          </svg>
        </GlanceScrub>
      </div>
    </Glance>
  );
}

const css = `
.bora-jog { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.12fr); align-items: center; gap: 16px; }
.bora-jog > div:first-child { display: grid; gap: 6px; }
.bora-jog strong { font-size: clamp(1.8rem, 10.4cqi, 2.5rem); font-weight: 600; letter-spacing: -0.045em; line-height: 1.15; white-space: nowrap; }
.bora-jog small { margin-left: 6px; color: var(--_tone, #6fd3f7); font-size: 0.56em; font-weight: 450; letter-spacing: -0.02em; }
.bora-jog b { font-size: clamp(1.5rem, 8.6cqi, 2.1rem); font-weight: 400; letter-spacing: 0.02em; line-height: 1.2; }
.bora-jog span { color: var(--_tone, #6fd3f7); font-size: clamp(1rem, 5.4cqi, 1.25rem); }
.bora-jog strong span { color: inherit; font-size: inherit; }
.bora-jog .bora-jog__map { border-radius: 26px; }
.bora-jog__halo { transform-box: fill-box; transform-origin: center; animation: bora-jog-halo 1.9s cubic-bezier(0.22, 1, 0.36, 1) infinite; }
@keyframes bora-jog-halo { from { opacity: 0.6; transform: scale(0.4); } to { opacity: 0; transform: scale(1.5); } }
@media (prefers-reduced-motion: reduce) { .bora-jog__halo { opacity: 0.25; animation: none; } }
`;
