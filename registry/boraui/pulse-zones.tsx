"use client";

import { useRef, useState, type CSSProperties } from "react";
import { Glance, GlanceScrub, useGlide } from "./glance";

export type PulseZonesProps = {
  /** Beats per minute now. The heart beats at this pace. */
  bpm: number;
  /** The lowest and the highest of each stretch, the oldest first. */
  history: [low: number, high: number][];
  /** The most this person should reach. */
  max?: number;
  label?: string;
  bare?: boolean;
  className?: string;
};

const W = 412, H = 84, ZONES = ["#4b7bec", "#3fb8a5", "#ff4d73", "#f0913a", "#e23d3d"];

/** A heart that beats at the real pace. Every stretch keeps its lowest and highest, and a pearl shows which zone you are in. */
export function PulseZones({ bpm, history, max = 190, label = "Heart rate", bare, className }: PulseZonesProps) {
  const [at, setAt] = useState<number>(), bars = useRef<SVGGElement>(null), pearl = useRef<HTMLElement>(null);
  const seen = at === undefined ? bpm : history[at][1], part = Math.min(0.999, Math.max(0, (seen / max - 0.5) / 0.5)), zone = Math.floor(part * 5), color = ZONES[zone], bright = ["#8fb2ff", "#5fdcc8", "#ff6b8b", "#ffb05c", "#ff7a6b"][zone];
  const low = Math.min(...history.map((one) => one[0])) - 4, high = Math.max(...history.map((one) => one[1])) + 4, y = (value: number) => H - ((value - low) / (high - low)) * H;
  useGlide([...history.flatMap(([a, b]) => [y(b), y(a)])], (now) => [...bars.current!.children].forEach((bar, i) => { bar.setAttribute("y", now[i * 2].toFixed(1)); bar.setAttribute("height", Math.max(6, now[i * 2 + 1] - now[i * 2]).toFixed(1)); }), { from: H / 2, stagger: 9 });
  useGlide([part], ([now]) => { pearl.current!.style.left = `${(now * 100).toFixed(2)}%`; }, { speed: 6 });
  return (
    <Glance label={label} className={className} bare={bare} color={bright} value={seen} unit="bpm" side={`Zone ${zone + 1}`}
      icon={<svg className="bora-pulse__heart" viewBox="0 0 34 34" fill="currentColor" style={{ animationDuration: `${(60 / bpm).toFixed(3)}s` }}><path d="M17 30C7 22.5 2.5 17.5 2.5 11.6 2.5 7 6 4 9.9 4c2.9 0 5.5 1.5 7.1 4.3C18.6 5.5 21.2 4 24.1 4 28 4 31.5 7 31.5 11.6c0 5.9-4.5 10.9-14.5 18.4Z" /></svg>}>
      <style href="bora-pulse-zones" precedence="default">
        {css}
      </style>
      <GlanceScrub label={`${label}, moment by moment`} steps={history.length - 1} at={at === undefined ? undefined : at / (history.length - 1)} text={at === undefined ? `${bpm} bpm, zone ${zone + 1}` : `From ${history[at][0]} to ${history[at][1]} bpm`} className="bora-pulse" onMove={(to) => setAt(to === undefined ? undefined : Math.min(history.length - 1, Math.floor(to * history.length)))}>
        <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
          <g fill="#fff" opacity="0.13">{history.map((_, i) => <rect key={i} x={((i + 0.5) * W) / history.length - 0.5} width="1" height={H} />)}</g>
          <g ref={bars} data-reading={at !== undefined || undefined}>{history.map((_, i) => <rect key={i} x={(((i + 0.5) * W) / history.length - 3.6).toFixed(1)} width="7.2" rx="3.6" fill={bright} data-here={i === at || undefined} />)}</g>
        </svg>
      </GlanceScrub>
      <div className="bora-pulse__zones" aria-hidden="true">{ZONES.map((one, i) => <i key={one} data-on={i === zone || undefined} style={{ background: one } as CSSProperties} />)}<b ref={pearl} /></div>
    </Glance>
  );
}

const css = `
.bora-pulse__heart { animation: bora-pulse-beat 0.5s infinite; }
.bora-pulse rect { transition: fill 500ms, opacity 240ms; }
.bora-pulse [data-reading] > rect:not([data-here]) { opacity: 0.42; }
.bora-pulse__zones { position: relative; display: flex; gap: 6px; margin-top: 20px; }
.bora-pulse__zones > i { flex: 1; height: 8px; border-radius: 4px; opacity: 0.5; transition: opacity 420ms; }
.bora-pulse__zones > i[data-on] { opacity: 1; }
.bora-pulse__zones > b { position: absolute; top: -3px; width: 14px; height: 14px; margin-left: -7px; border-radius: 50%; background: #fff; box-shadow: 0 0 0 3px #000; }
@keyframes bora-pulse-beat { 0%, 60%, 100% { transform: scale(1); } 14% { transform: scale(1.16); } 28% { transform: scale(0.98); } 40% { transform: scale(1.07); } }
@media (prefers-reduced-motion: reduce) { .bora-pulse__heart, .bora-pulse rect, .bora-pulse__zones > i { transition: none; animation: none; } }
`;
