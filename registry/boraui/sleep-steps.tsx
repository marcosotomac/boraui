"use client";

import { useId, useState } from "react";
import { Glance, GlanceScrub } from "./glance";

export type SleepStage = "awake" | "dream" | "light" | "deep";
export type SleepStepsProps = {
  /** The night in order. */
  stages: { stage: SleepStage; minutes: number }[];
  /** When it began, as in "23:16". */
  start: string;
  label?: string;
  /** The word for each stage. */
  words?: Partial<Record<SleepStage, string>>;
  bare?: boolean;
  className?: string;
};

const W = 412, LEVEL = { awake: 0, dream: 1, light: 2, deep: 3 }, COLOR = { awake: "#ff7d72", dream: "#6fbcff", light: "#a78dff", deep: "#6a43f5" }, TALL = 17, y = (stage: SleepStage) => 2 + LEVEL[stage] * 21;

/** A night as steps going down into deep sleep and back up. Walk over it and it tells you where you were at that hour. */
export function SleepSteps({ stages, start, label = "Sleep", words, bare, className }: SleepStepsProps) {
  const id = useId().replace(/\W/g, ""), [at, setAt] = useState<number>();
  const name = { awake: "Awake", dream: "Dreaming", light: "Light", deep: "Deep", ...words }, total = stages.reduce((sum, one) => sum + one.minutes, 0), asleep = total - stages.reduce((sum, one) => sum + (one.stage === "awake" ? one.minutes : 0), 0);
  const [h, m] = start.split(":").map(Number), clock = (after: number) => { const now = (h * 60 + m + Math.round(after)) % 1440; return `${String(Math.floor(now / 60)).padStart(2, "0")}:${String(now % 60).padStart(2, "0")}`; };
  let sum = 0;
  const parts = stages.map((one) => { const from = sum; sum += one.minutes; return { ...one, from, x: (from / total) * W, w: (one.minutes / total) * W }; });
  const here = at === undefined ? undefined : parts.findLast((part) => at * total >= part.from)!;
  const long = (minutes: number) => <>{Math.floor(minutes / 60)}<small>h</small> {Math.round(minutes % 60)}<small>m</small></>;
  return (
    <Glance label={label} className={className} bare={bare} color={here ? { ...COLOR, deep: "#8f70ff" }[here.stage] : "#a78dff"} value={here ? clock(at! * total) : <span className="bora-sleep__long">{long(asleep)}</span>} side={here ? `${name[here.stage]}, ${here.minutes} min` : label}
      icon={<svg viewBox="0 0 34 34" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6v22M3 23h28v5M31 23v-5a5 5 0 0 0-5-5H15v10" /><circle cx="9" cy="16.5" r="3" /></svg>}>
      <style href="bora-sleep-steps" precedence="default">
        {css}
      </style>
      <GlanceScrub label={`${label}, hour by hour`} steps={Math.max(1, Math.round(total / 10))} at={at} text={here ? `${clock(at! * total)}, ${name[here.stage]}` : `${Math.floor(asleep / 60)} hours ${Math.round(asleep % 60)} minutes`} className="bora-sleep" onMove={setAt}>
        <svg viewBox={`0 0 ${W} 84`} aria-hidden="true" data-reading={here ? "" : undefined}>
          <defs>{parts.slice(1).map((part, i) => { const before = parts[i].stage, top = LEVEL[before] < LEVEL[part.stage] ? before : part.stage, low = top === before ? part.stage : before; return <linearGradient key={i} id={`${id}${i}`} x1="0" x2="0" y1="0" y2="1"><stop stopColor={COLOR[top]} /><stop offset="1" stopColor={COLOR[low]} /></linearGradient>; })}</defs>
          {[0, 1, 2, 3].map((i) => <rect key={i} y={2 + i * 21 + TALL / 2} width={W} height="1" fill="#fff" opacity="0.14" />)}
          <g className="bora-sleep__night">
            {parts.slice(1).map((part, i) => { const a = y(parts[i].stage), b = y(part.stage), top = Math.min(a, b); return <rect key={i} x={(part.x - 2).toFixed(1)} y={top + 5} width="4" height={Math.abs(a - b) + TALL - 10} fill={`url(#${id}${i})`} opacity="0.75" />; })}
            {parts.map((part) => <rect key={part.from} data-here={part === here || undefined} x={(part.x - 2).toFixed(1)} y={y(part.stage)} width={Math.max(5, part.w + 4).toFixed(1)} height={TALL} rx={Math.min(5.5, (part.w + 4) / 2).toFixed(1)} fill={COLOR[part.stage]} />)}
          </g>
          {at !== undefined && <rect x={(at * W - 0.75).toFixed(1)} y="-4" width="1.5" height="92" rx="0.75" fill="#fff" />}
        </svg>
      </GlanceScrub>
      <p className="bora-glance__foot"><span>{start}</span><span>{clock(total / 2)}</span><span>{clock(total)}</span></p>
    </Glance>
  );
}

const css = `
.bora-sleep__long small { margin: 0 0.12em 0 0.06em; color: #a6a6ad; font-size: 0.5em; font-weight: 450; letter-spacing: 0; }
.bora-sleep__night { animation: bora-sleep-fall 1.5s cubic-bezier(0.45, 0, 0.2, 1); }
.bora-sleep__night > rect { transition: opacity 260ms; }
.bora-sleep [data-reading] .bora-sleep__night > rect:not([data-here]) { opacity: 0.38; }
@keyframes bora-sleep-fall { from { clip-path: inset(-6px 100% -6px -6px); } to { clip-path: inset(-6px -6px -6px -6px); } }
@media (prefers-reduced-motion: reduce) { .bora-sleep__night, .bora-sleep__night > rect { transition: none; animation: none; } }
`;
