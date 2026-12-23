"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { AgentMark } from "./agent-mark";
import type { Status } from "./status-icon";

export type ReplayEvent = {
  id: string;
  /** Milliseconds since the run began. */
  at: number;
  /** The agent that did it. */
  agent: string;
  title: string;
  detail?: string;
  /** Use error or waiting for the moments worth finding again. */
  status?: Status;
};

export type RunReplayProps = {
  /** In order of time. */
  events: ReplayEvent[];
  /** Length of the run in milliseconds. */
  durationMs: number;
  /** Called when the replay reaches another event, to move the rest of the screen with it. */
  onEvent?: (event: ReplayEvent) => void;
  label?: string;
  className?: string;
};

const SPEEDS = [1, 2, 4];

/** Plays a finished run again, or lets you walk through it moment by moment. */
export function RunReplay({ events, durationMs, onEvent, label = "Run replay", className }: RunReplayProps) {
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const list = useRef<HTMLOListElement>(null);
  const length = Math.max(1, durationMs);
  const index = events.findLastIndex((event) => event.at <= time);
  const current = events[index];

  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const passed = (now - last) * speed;
      last = now;
      setTime((before) => Math.min(length, before + passed));
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [playing, speed, length]);
  useEffect(() => {
    if (time >= length) setPlaying(false);
  }, [time, length]);
  const notify = useRef(onEvent);
  notify.current = onEvent;
  useEffect(() => {
    if (!current) return;
    notify.current?.(current);
    // Moves only the list, never the page
    const box = list.current;
    const row = box?.children[index] as HTMLElement | undefined;
    if (box && row && (row.offsetTop < box.scrollTop || row.offsetTop + row.offsetHeight > box.scrollTop + box.clientHeight)) box.scrollTo?.({ top: row.offsetTop - box.clientHeight / 3 });
  }, [current?.id]);

  function go(next: number) {
    setPlaying(false);
    setTime(Math.min(length, Math.max(0, next)));
  }

  return (
    <>
      <style href="bora-run-replay" precedence="default">
        {css}
      </style>
      <div role="group" aria-label={label} className={className ? `bora-replay ${className}` : "bora-replay"}>
        <div className="bora-replay__bar">
          <button
            type="button"
            className="bora-replay__play"
            aria-label={playing ? "Pause" : time >= length ? "Play again" : "Play"}
            onClick={() => {
              if (!playing && time >= length) setTime(0);
              setPlaying(!playing);
            }}
          >
            <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d={playing ? "M5.5 3h1a.7.7 0 0 1 .7.7v7.5A1.8 1.8 0 0 1 5.4 13h-1a.7.7 0 0 1-.7-.7V4.8A1.8 1.8 0 0 1 5.5 3Zm5.1 0h1a.7.7 0 0 1 .7.7v7.5A1.8 1.8 0 0 1 10.5 13h-1a.7.7 0 0 1-.7-.7V4.8A1.8 1.8 0 0 1 10.6 3Z" : "M4.5 3.3c0-.8.8-1.3 1.5-1 3.5 1.2 6 3 7.7 5.1.3.4.3.9 0 1.3C12 10.8 9.5 12.5 6 13.7c-.7.3-1.5-.2-1.5-1 .8-3.3.8-6.1 0-9.4Z"} /></svg>
          </button>
          <div className="bora-replay__track" style={{ "--at": time / length } as CSSProperties}>
            {events.map((event) => <i key={event.id} data-status={event.status} data-past={event.at <= time || undefined} style={{ "--x": event.at / length } as CSSProperties} aria-hidden="true" />)}
            <input
              type="range"
              min={0}
              max={length}
              step={1}
              value={time}
              aria-label="Moment"
              aria-valuetext={`${clock(time)}${current ? `, ${current.agent}: ${current.title}` : ""}`}
              onChange={(event) => go(Number(event.target.value))}
              onKeyDown={(event) => {
                // One press, one event: walking through milliseconds helps nobody
                const target =
                  event.key === "ArrowRight" || event.key === "ArrowUp" ? events.find((item) => item.at > time)?.at ?? length
                  : event.key === "ArrowLeft" || event.key === "ArrowDown" ? events.findLast((item) => item.at < time)?.at ?? 0
                  : undefined;
                if (target === undefined) return;
                event.preventDefault();
                go(target);
              }}
            />
          </div>
          <span className="bora-replay__time" aria-hidden="true">{clock(time)}</span>
          <button type="button" className="bora-replay__speed" aria-label={`Speed: ${speed} times`} onClick={() => setSpeed(SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length])}>{speed}×</button>
        </div>
        <ol ref={list}>
          {events.map((event, position) => (
            <li key={event.id}>
              <button type="button" aria-current={position === index ? "step" : undefined} data-future={position > index || undefined} onClick={() => go(event.at)}>
                <AgentMark name={event.agent} size={28} label={null} status={position === index && playing ? "running" : event.status === "error" || event.status === "waiting" ? event.status : undefined} />
                <span className="bora-replay__text"><span>{event.title}</span><span>{event.agent}{event.detail && `, ${event.detail}`}</span></span>
                <span className="bora-replay__at">{clock(event.at)}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}

function clock(ms: number) {
  const tenths = Math.floor(ms / 100);
  return `${Math.floor(tenths / 600)}:${String(Math.floor((tenths % 600) / 10)).padStart(2, "0")}.${tenths % 10}`;
}

const css = `
.bora-replay {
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
:where(.dark, [data-theme="dark"]) .bora-replay {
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
.bora-replay { box-sizing: border-box; width: 100%; padding: 8px; border-radius: var(--_radius-card); background: var(--_surface); color: var(--_ink); box-shadow: var(--_shadow); font-size: 13px; line-height: 18px; }
.bora-replay button { margin: 0; border: 0; background: none; color: inherit; font: inherit; cursor: pointer; }
.bora-replay button:focus-visible { outline: 2px solid var(--_focus); outline-offset: -1px; }
.bora-replay__bar { display: flex; align-items: center; gap: 10px; padding: 4px 4px 10px; }
.bora-replay__bar .bora-replay__play { display: grid; flex: none; place-items: center; width: 36px; height: 36px; padding: 0; border-radius: 50%; background: var(--_primary); color: var(--_on-primary); transition: transform 200ms var(--_ease); }
.bora-replay__play:active { transform: scale(0.94); }
.bora-replay__play svg { width: 16px; height: 16px; }
.bora-replay .bora-replay__play:focus-visible { outline-offset: 2px; }
.bora-replay__track { position: relative; flex: 1; min-width: 0; height: 36px; }
.bora-replay__track::before, .bora-replay__track::after { content: ""; position: absolute; top: 16px; left: 0; width: 100%; height: 4px; border-radius: 2px; background: color-mix(in srgb, var(--_ink) 12%, transparent); pointer-events: none; }
.bora-replay__track::after { width: calc(8px + (100% - 16px) * var(--at)); background: var(--_ink); }
.bora-replay__track i { position: absolute; top: 5px; left: calc(8px + (100% - 16px) * var(--x)); width: 2px; height: 7px; margin-left: -1px; border-radius: 1px; background: color-mix(in srgb, var(--_ink) 26%, transparent); transition: background-color 240ms; pointer-events: none; }
.bora-replay__track i[data-past] { background: var(--_ink); }
.bora-replay__track i[data-status="error"] { background: var(--_danger); }
.bora-replay__track i[data-status="waiting"] { background: var(--_warning); }
.bora-replay input { position: absolute; z-index: 1; inset: 0; width: 100%; height: 100%; margin: 0; border-radius: 8px; appearance: none; background: none; cursor: pointer; }
.bora-replay input:focus-visible { outline: 2px solid var(--_focus); }
.bora-replay input::-webkit-slider-thumb { appearance: none; width: 16px; height: 16px; border: 4px solid var(--_surface); border-radius: 50%; background: var(--_ink); box-shadow: 0 0 0 1px var(--_edge), 0 1px 4px rgb(0 0 0 / 0.25); }
.bora-replay input::-moz-range-thumb { box-sizing: border-box; width: 16px; height: 16px; border: 4px solid var(--_surface); border-radius: 50%; background: var(--_ink); box-shadow: 0 0 0 1px var(--_edge), 0 1px 4px rgb(0 0 0 / 0.25); }
.bora-replay__time { flex: none; min-width: 44px; font-variant-numeric: tabular-nums; text-align: end; }
.bora-replay .bora-replay__speed { flex: none; min-width: 36px; height: 32px; padding: 0 8px; border-radius: var(--_radius); color: var(--_muted); font-variant-numeric: tabular-nums; }
.bora-replay ol { position: relative; max-height: 312px; margin: 0; padding: 0; overflow: auto; overscroll-behavior: contain; list-style: none; }
.bora-replay ol button { display: flex; align-items: center; gap: 10px; box-sizing: border-box; width: 100%; min-height: 48px; padding: 6px 10px 6px 8px; border-radius: 12px; text-align: start; transition: background-color 240ms; }
.bora-replay ol button[aria-current] { background: var(--_subtle); }
.bora-replay ol button > * { transition: opacity 320ms; }
.bora-replay ol button[data-future] > .bora-mark { opacity: 0.4; }
.bora-replay ol button[data-future] .bora-replay__text > :first-child { color: var(--_muted); font-weight: 400; }
.bora-replay__text { flex: 1; min-width: 0; }
.bora-replay__text > * { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bora-replay__text > :first-child { font-weight: 500; transition: color 320ms; }
.bora-replay__text > :last-child, .bora-replay__at { color: var(--_muted); }
.bora-replay__at { flex: none; font-size: 12px; font-variant-numeric: tabular-nums; }
@media (hover: hover) { .bora-replay ol button:hover, .bora-replay__speed:hover { background: var(--_subtle); } }
@media (pointer: coarse) { .bora-replay__bar .bora-replay__play, .bora-replay .bora-replay__speed { min-width: 44px; height: 44px; } }
@media (prefers-reduced-motion: reduce) { .bora-replay * { transition: none !important; } }
`;
