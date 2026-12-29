"use client";

import { useRef, useState } from "react";
import { Glance, useGlide } from "./glance";
import { RollingNumber } from "./rolling-number";

export type LoadDialsProps = {
  /** Each one from 0 to 100. */
  items: { id: string; label: string; value: number; look?: "ticks" | "arc"; color?: string }[];
  /** From here on it turns red. */
  limit?: number;
  label?: string;
  bare?: boolean;
  className?: string;
};

const R = 82, TICKS = 60;
const hue = (from: number[], to: number[], much: number) => `rgb(${from.map((value, i) => Math.round(value + (to[i] - value) * much)).join(" ")})`;

function Dial({ label, value, look, color, limit }: { label: string; value: number; look: "ticks" | "arc"; color: string; limit: number }) {
  const ticks = useRef<SVGGElement>(null), arc = useRef<SVGCircleElement>(null), tip = useRef<SVGGElement>(null), [near, setNear] = useState(false);
  const hot = value >= limit, tone = hot ? "#ff5a4d" : color;
  useGlide([value], ([now]) => {
    if (ticks.current) [...ticks.current.children].forEach((tick, i) => { const on = Math.max(0, Math.min(1, (now / 100) * TICKS - i)); (tick as SVGElement).style.opacity = (0.24 + on * 0.76).toFixed(2); tick.setAttribute("y2", (-R + 17 - on * -2).toFixed(1)); });
    arc.current?.setAttribute("stroke-dashoffset", (1 - now / 100).toFixed(4));
    tip.current?.setAttribute("transform", `rotate(${(now * 3.6).toFixed(2)})`);
  }, { speed: 5 });
  return (
    <div className="bora-load" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value)} data-hot={hot || undefined} onPointerEnter={() => setNear(true)} onPointerLeave={() => setNear(false)} style={{ color: tone }}>
      <svg viewBox="-96 -96 192 192" aria-hidden="true">
        <circle r="93" fill="currentColor" opacity="0.11" />
        {look === "ticks"
          ? <g ref={ticks}>{Array.from({ length: TICKS }, (_, i) => <line key={i} y1={-R - 5} y2={-R + 17} stroke={hot ? "currentColor" : hue([255, 77, 98], [255, 214, 110], i / TICKS)} strokeWidth="4.6" strokeLinecap="round" transform={`rotate(${i * 6 + 3})`} />)}</g>
          : <><g opacity="0.4">{Array.from({ length: 40 }, (_, i) => <line key={i} y1="-63" y2={i % 5 ? -60 : -57} stroke="currentColor" strokeWidth="1.4" transform={`rotate(${i * 9})`} />)}</g><circle r={R} fill="none" stroke="currentColor" strokeWidth="14" opacity="0.22" /><circle ref={arc} r={R} fill="none" stroke="currentColor" strokeWidth="14" strokeLinecap="round" pathLength="1" strokeDasharray="1" strokeDashoffset="1" transform="rotate(-90)" /><g ref={tip}><circle cy={-R} r="4" fill="#fff" /></g></>}
      </svg>
      <p><strong><RollingNumber value={near ? Math.round(100 - value) : Math.round(value)} /><small>%</small></strong><span key={near ? "free" : "used"}>{near ? "free" : label}</span></p>
    </div>
  );
}

/** How hard a machine is working. Two dials that breathe with it, turn red when it is too much, and tell you what is left when you come close. */
export function LoadDials({ items, limit = 88, label = "Machine", bare, className }: LoadDialsProps) {
  return (
    <Glance label={label} className={className} bare={bare}>
      <style href="bora-load-dials" precedence="default">
        {css}
      </style>
      <div className="bora-loads">{items.map((item, i) => <Dial key={item.id} label={item.label} value={item.value} look={item.look ?? (i % 2 ? "arc" : "ticks")} color={item.color ?? (i % 2 ? "#5ce6b4" : "#ff8a63")} limit={limit} />)}</div>
    </Glance>
  );
}

const css = `
.bora-loads { display: flex; justify-content: center; gap: 6%; }
.bora-load { position: relative; flex: 0 1 190px; min-width: 0; container-type: inline-size; transition: color 600ms; }
.bora-load > svg { display: block; width: 100%; height: auto; }
.bora-load line, .bora-load circle { transition: stroke 600ms; }
.bora-load > p { position: absolute; inset: 0; display: grid; align-content: center; justify-items: center; gap: 2px; margin: 0; line-height: 1.1; }
.bora-load strong { display: flex; align-items: baseline; color: #fff; font-size: 25cqi; font-weight: 600; letter-spacing: -0.045em; }
.bora-load small { margin-left: 2px; color: currentColor; font-size: 0.52em; font-weight: 500; opacity: 0.8; }
.bora-load > p > span { font-size: max(12px, 11.5cqi); animation: bora-load-word 420ms cubic-bezier(0.22, 1, 0.36, 1); }
.bora-load[data-hot] > svg { animation: bora-load-hot 900ms ease-in-out infinite alternate; }
@keyframes bora-load-word { from { opacity: 0; filter: blur(5px); transform: translateY(5px); } }
@keyframes bora-load-hot { to { filter: brightness(1.25); } }
@media (prefers-reduced-motion: reduce) { .bora-load, .bora-load * { transition: none !important; animation: none !important; } }
`;
