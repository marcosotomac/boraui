"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { AgentMark } from "./agent-mark";
import { Button } from "./button";
import type { Status } from "./status-icon";

export type BriefEvent = {
  id: string;
  /** 24-hour clock: "03:12". */
  time: string;
  agent: string;
  title: string;
  detail?: string;
  /** Use waiting for what needs the reader, and error for what failed. */
  status?: Status;
  /** The logo of the app where it happened, 18 pixels wide. */
  logo?: ReactNode;
  /** One thing to do about it. */
  action?: { label: string; onClick: () => void };
};

export type DayBriefProps = {
  /** "While you were away". */
  title: string;
  /** In order of time. They may cross midnight. Three to eight work best. */
  events: BriefEvent[];
  className?: string;
};

/** What the agents did, told as a landscape: the light follows the hour of whatever you look at. */
export function DayBrief({ title, events, className }: DayBriefProps) {
  const [index, setIndex] = useState(events.length - 1);
  const [playing, setPlaying] = useState(false);
  const at = Math.min(Math.max(index, 0), events.length - 1);
  const current = events[at];

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => (at >= events.length - 1 ? setPlaying(false) : setIndex(at + 1)), 1900);
    return () => clearTimeout(timer);
  }, [playing, at, events.length]);

  if (!current) return null;
  const hours = events.map((event) => { const [hour, minute] = event.time.split(":").map(Number); return hour + minute / 60; });
  const since = hours.map((hour) => (hour - hours[0] + 24) % 24);
  const span = Math.max(1, since[since.length - 1]);
  // Half real time, half even steps: busy minutes stay readable
  const places = events.map((_, i) => 9 + 82 * (events.length === 1 ? 0.5 : (since[i] / span + i / (events.length - 1)) / 2));
  const hour = hours[at];
  const day = hour < 5 || hour > 20.5 ? 0 : hour < 8 ? (hour - 5) / 3 : hour > 17.5 ? (20.5 - hour) / 3 : 1;
  const glow = Math.max(0, 1 - Math.abs(hour - 6.7) / 2, 1 - Math.abs(hour - 19) / 2);

  return (
    <>
      <style href="bora-day-brief" precedence="default">
        {css}
      </style>
      <div role="group" aria-label={title} className={className ? `bora-day ${className}` : "bora-day"} style={{ "--day": day, "--glow": glow, "--at": places[at] } as CSSProperties}>
        <div className="bora-day__sky">
          <i className="bora-day__light" aria-hidden="true" />
          <i className="bora-day__glow" aria-hidden="true" />
          <svg className="bora-day__stars" viewBox="0 0 600 240" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><path d="M42 38h0M96 82h0M150 26h0M214 62h0M262 24h0M318 74h0M371 34h0M428 66h0M486 28h0M541 78h0M575 36h0M24 104h0M392 104h0" /></svg>
          <i className="bora-day__disc" aria-hidden="true" />
          <svg className="bora-day__land" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path d={`${hill(58, 5, 1.1)}V100H0Z`} />
            <path d={`${hill(68, 6, 0)}V100H0Z`} />
            <path d={`${hill(86, 4, 2.4)}V100H0Z`} />
          </svg>
          <ol>
            {events.map((event, i) => (
              <li key={event.id} style={{ left: `${places[i]}%`, top: `${ground(places[i], 68, 6, 0)}%` }}>
                <button type="button" aria-current={i === at ? "true" : undefined} aria-label={`${event.time}, ${event.agent}: ${event.title}`} onClick={() => { setPlaying(false); setIndex(i); }}>
                  <AgentMark name={event.agent} status={i > at ? "queued" : i === at && playing ? "running" : event.status === "waiting" || event.status === "error" ? event.status : undefined} size={38} label={null} />
                </button>
              </li>
            ))}
          </ol>
        </div>
        <div className="bora-day__story">
          <div className="bora-day__bar">
            <strong>{title}</strong>
            {events.length > 1 && <Button size="sm" variant="ghost" onClick={() => { if (!playing) setIndex(0); setPlaying(!playing); }}>{playing ? "Pause" : "Relive it"}</Button>}
          </div>
          <div key={current.id} className="bora-day__event" aria-live="polite">
            <time>{current.time}</time>
            <div>
              <p className="bora-day__title">{current.logo}{current.title}</p>
              <p>{current.agent}{current.detail && `. ${current.detail}`}</p>
            </div>
            {current.action && <Button size="sm" variant="secondary" onClick={current.action.onClick}>{current.action.label}</Button>}
          </div>
        </div>
      </div>
    </>
  );
}

function ground(x: number, base: number, height: number, shift: number) {
  return base + Math.sin(x / 13 + shift) * height + Math.sin(x / 29 + shift * 2) * height * 0.6;
}
/** The land and the agents share one formula, so nobody floats. */
function hill(base: number, height: number, shift: number) {
  return Array.from({ length: 51 }, (_, i) => `${i ? "L" : "M"}${i * 2} ${ground(i * 2, base, height, shift).toFixed(2)}`).join("");
}

const css = `
.bora-day {
  /* bora tokens: set the --bora-* variables once to theme every component */
  --_ink: var(--bora-ink, #18181b);
  --_muted: var(--bora-muted, #68686f);
  --_surface: var(--bora-surface, #ffffff);
  --_subtle: var(--bora-subtle, rgb(24 24 27 / 0.05));
  --_edge: var(--bora-edge, rgb(0 0 0 / 0.07));
  --_line: var(--bora-line, #8c8c94);
  --_primary: var(--bora-primary, #18181b);
  --_on-primary: var(--bora-on-primary, #fafafa);
  --_focus: var(--bora-focus, #0e7490);
  --_danger: var(--bora-danger, #b42318);
  --_success: var(--bora-success, #18794e);
  --_warning: var(--bora-warning, #8a5a00);
  --_info: var(--bora-info, #1d5fae);
  --_chart: var(--bora-chart, #257de0);
  --_radius: var(--bora-radius, 10px);
  --_radius-card: var(--bora-radius-card, 18px);
  --_ease: cubic-bezier(0.22, 1, 0.36, 1);
  --_shadow: 0 0 0 1px var(--_edge), 0 1px 2px rgb(0 0 0 / 0.03), 0 10px 28px -14px rgb(0 0 0 / 0.1);
  --_shadow-float: 0 0 0 1px var(--_edge), 0 4px 12px -2px rgb(0 0 0 / 0.06), 0 24px 48px -12px rgb(0 0 0 / 0.18);
}
:where(.dark, [data-theme="dark"]) .bora-day {
  --_ink: var(--bora-ink, #f1f1f3);
  --_muted: var(--bora-muted, #a0a0a8);
  --_surface: var(--bora-surface, #1b1b1e);
  --_subtle: var(--bora-subtle, rgb(255 255 255 / 0.07));
  --_edge: var(--bora-edge, rgb(255 255 255 / 0.08));
  --_line: var(--bora-line, #74747d);
  --_primary: var(--bora-primary, #f1f1f3);
  --_on-primary: var(--bora-on-primary, #18181b);
  --_focus: var(--bora-focus, #22b8d6);
  --_danger: var(--bora-danger, #ff9385);
  --_success: var(--bora-success, #5fcf9a);
  --_warning: var(--bora-warning, #e8b44a);
  --_info: var(--bora-info, #7db8f7);
  --_chart: var(--bora-chart, #338ced);
  --_shadow: 0 0 0 1px var(--_edge), inset 0 1px 0 rgb(255 255 255 / 0.03), 0 10px 28px -14px rgb(0 0 0 / 0.5);
  --_shadow-float: 0 0 0 1px var(--_edge), inset 0 1px 0 rgb(255 255 255 / 0.04), 0 24px 48px -12px rgb(0 0 0 / 0.7);
}
.bora-day { box-sizing: border-box; width: 100%; overflow: hidden; border-radius: 26px; background: var(--_surface); color: var(--_ink); box-shadow: var(--_shadow); font-size: 13px; line-height: 20px; text-align: start; container-type: inline-size; }
.bora-day__sky { position: relative; height: 230px; overflow: hidden; background: color-mix(in oklab, #a9cdec calc(var(--day) * 100%), #1c2347); }
.bora-day__sky > i { position: absolute; inset: 0; transition: opacity 1.4s ease, transform 1.4s var(--_ease); }
.bora-day__light { background: linear-gradient(#a9cdec, #e3eff6); opacity: var(--day); }
.bora-day__glow { background: radial-gradient(120% 90% at 50% 78%, #ffc69a, rgb(240 140 150 / 0.55) 45%, transparent 78%); opacity: var(--glow); }
.bora-day__stars { position: absolute; inset: 0; width: 100%; height: 100%; fill: none; stroke: #fff; stroke-width: 2.4; stroke-linecap: round; opacity: calc(0.75 - var(--day) * 1.6); transition: opacity 1.4s; }
.bora-day__sky > .bora-day__disc { inset: auto; top: 26px; left: -22px; width: 44px; height: 44px; border-radius: 50%; background: color-mix(in oklab, #fff3cf calc(var(--day) * 100%), #e9ecfa); box-shadow: 0 0 44px 10px rgb(255 240 205 / 0.4); transform: translate(calc(var(--at) * 1cqw), calc((var(--at) - 50) * (var(--at) - 50) * 0.022px)); }
.bora-day__land { position: absolute; inset: 0; width: 100%; height: 100%; }
.bora-day__land path { transition: fill 1.4s; }
.bora-day__land path:nth-child(1) { fill: color-mix(in oklab, #9fc4c9 calc(var(--day) * 100%), #2d3663); }
.bora-day__land path:nth-child(2) { fill: color-mix(in oklab, #6fa7a0 calc(var(--day) * 100%), #242c55); }
.bora-day__land path:nth-child(3) { fill: color-mix(in oklab, #4d8a84 calc(var(--day) * 100%), #1a2042); }
.bora-day ol { display: block; margin: 0; padding: 0; color: inherit; list-style: none; }
.bora-day li { position: absolute; width: 0; height: 0; }
.bora-day li button { position: absolute; bottom: -7px; left: -22px; display: grid; place-items: end center; width: 44px; height: 48px; margin: 0; padding: 0 0 3px; border: 0; border-radius: 14px; background: none; cursor: pointer; transform-origin: 50% 100%; transition: transform 700ms var(--_ease), filter 700ms; }
.bora-day li .bora-mark { --_surface: #fff; }
.bora-day li button[aria-current] { z-index: 1; transform: translateY(-3px) scale(1.4); filter: drop-shadow(0 5px 8px rgb(10 14 40 / 0.35)); }
.bora-day li button:focus-visible { outline: 2px solid #fff; outline-offset: -1px; }
.bora-day__story { padding: 14px 14px 18px 22px; }
.bora-day__bar { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 32px; }
.bora-day__bar strong { color: var(--_muted); font-weight: 500; }
.bora-day p { margin: 0; color: var(--_muted); text-wrap: pretty; }
.bora-day__event { display: grid; grid-template-columns: 62px minmax(0, 1fr) auto; align-items: center; gap: 4px 14px; min-height: 64px; padding-inline-end: 8px; animation: bora-day-in 600ms var(--_ease); }
.bora-day time { font-size: 21px; font-weight: 500; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.bora-day__title > svg { margin-inline-end: 9px; vertical-align: -3px; }
.bora-day .bora-day__title { color: var(--_ink); font-size: 16px; font-weight: 550; line-height: 23px; letter-spacing: -0.015em; }
@keyframes bora-day-in { from { opacity: 0; transform: translateY(8px); } }
@media (hover: hover) { .bora-day li button:not([aria-current]):hover { transform: translateY(-4px) rotate(-4deg); } }
@container (max-width: 480px) { .bora-day__event { grid-template-columns: minmax(0, 1fr); align-content: start; min-height: 128px; } .bora-day__event > .bora-button { justify-self: start; margin-top: 6px; } }
@media (prefers-reduced-motion: reduce) { .bora-day *, .bora-day__sky > i { transition: none !important; animation: none !important; } }
`;
