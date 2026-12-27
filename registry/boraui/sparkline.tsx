"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

export type SparklineProps = {
  /** What it measures. Screen readers hear it with the first and last value. */
  label: string;
  /** Oldest first. Add one and the line makes room for it. */
  values: number[];
  /** "up" and "down" are for changes that are good or bad news. */
  tone?: "plain" | "up" | "down";
  /** Lets people read each value with the pointer or the arrow keys. */
  readable?: boolean;
  format?: (value: number) => string;
  /** Height in pixels. The width is the one of its container. */
  height?: number;
  className?: string;
};

/** A line the size of a word. It says where something is going and gets out of the way. */
export function Sparkline({ label, values, tone = "plain", readable = false, format = (value) => value.toLocaleString("en-US"), height = 32, className }: SparklineProps) {
  const id = useId().replace(/[^\w-]/g, "");
  const { at, on, pick, onKeyDown } = usePick(values.length);
  const shown = useSmooth(values);
  const [low, high] = useSmooth([Math.min(...values), Math.max(...values)]);
  if (values.length < 2) return null;
  const last = values.length - 1;
  const x = (i: number) => (i / last) * 100;
  const y = (value: number) => 92 - ((value - low) / (high - low || 1)) * 84;
  const line = curve(shown.map((value, i) => [x(i), y(value)]));
  const spot = on ? at : last;
  const follow = (event: PointerEvent<HTMLElement>) => { const box = event.currentTarget.getBoundingClientRect(); pick(Math.round(((event.clientX - box.left) / box.width) * last)); };
  const color = { plain: "var(--_c1)", up: "var(--_c3)", down: "var(--_c4)" }[tone];
  const picture = (
    <>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop stopColor={color} stopOpacity="0.24" /><stop offset="1" stopColor={color} stopOpacity="0" /></linearGradient></defs>
        <path d={`${line}L100 100L0 100Z`} fill={`url(#${id})`} />
        <path className="bora-spark__line" d={line} style={{ stroke: color }} />
      </svg>
      <i className="bora-spark__dot" aria-hidden="true" style={{ left: `${x(spot)}%`, top: `${y(shown[spot])}%`, background: color }} />
    </>
  );
  return (
    <>
      <style href="bora-sparkline" precedence="default">
        {css}
      </style>
      <span className={className ? `bora-spark ${className}` : "bora-spark"}>
        {readable ? (
          <span className="bora-spark__plot" style={{ height }} role="slider" tabIndex={0} aria-label={label} aria-valuemin={0} aria-valuemax={last} aria-valuenow={spot} aria-valuetext={format(values[spot])} onKeyDown={onKeyDown} onBlur={() => pick()} onPointerDown={follow} onPointerMove={follow} onPointerLeave={() => pick()} onPointerCancel={() => pick()}>
            {picture}
            <span className="bora-spark__tip" data-on={on} aria-hidden="true" style={{ left: `${x(at)}%`, top: `${y(shown[at])}%`, translate: `${-x(at)}% calc(-100% - 9px)` }}>{format(values[at])}</span>
          </span>
        ) : <span className="bora-spark__plot" style={{ height }} role="img" aria-label={`${label}: from ${format(values[0])} to ${format(values[last])}`}>{picture}</span>}
      </span>
    </>
  );
}

/** What the pointer or the arrow keys are reading. It remembers the last place, so the note fades where it was. */
function usePick(count: number, side = 1, down = 0) {
  const [state, setState] = useState({ at: 0, on: false });
  const at = Math.max(0, Math.min(count - 1, state.at)), on = state.on && count > 0;
  const pick = (next?: number) => setState((old) => (next === undefined ? { ...old, on: false } : { at: Math.max(0, Math.min(count - 1, next)), on: true }));
  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape") pick();
    const by = { ArrowRight: side, ArrowLeft: -side, ArrowDown: down, ArrowUp: -down }[event.key];
    const next = event.key === "Home" ? 0 : event.key === "End" ? count - 1 : !by ? undefined : !on ? (by > 0 ? 0 : count - 1) : at + by < 0 || at + by >= count ? at : at + by;
    if (next === undefined || event.target !== event.currentTarget) return;
    event.preventDefault();
    pick(next);
  }
  return { at, on, pick, onKeyDown };
}

/** Numbers that glide to their next value instead of jumping. */
function useSmooth(goal: number[], ms = 820) {
  const [shown, setShown] = useState(goal);
  const live = useRef(goal);
  const key = goal.join();
  useEffect(() => {
    const old = live.current, last = Math.max(1, goal.length - 1);
    if (old.join() === key) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { live.current = goal; setShown(goal); return; }
    const from = old.length === goal.length ? old : goal.map((value, i) => old[Math.round((i / last) * (old.length - 1))] ?? value);
    let frame = 0, start = 0;
    const step = (now: number) => {
      start ||= now;
      const part = Math.min(1, (now - start) / ms), ease = 1 - (1 - part) ** 4;
      live.current = goal.map((value, i) => from[i] + (value - from[i]) * ease);
      setShown(live.current);
      if (part < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [key]);
  return shown.length === goal.length ? shown : goal;
}

/** A soft line that never goes past its own points. */
function curve(points: number[][]) {
  return points.map(([px, py], i) => {
    if (!i) return `M${px} ${py}`;
    const [ax, ay] = points[i - 1];
    const slope = (k: number) => {
      const [a, b, c] = [points[k - 1], points[k], points[k + 1]];
      if (!a || !c) return 0;
      const [s1, s2] = [(b[1] - a[1]) / (b[0] - a[0]), (c[1] - b[1]) / (c[0] - b[0])];
      return s1 * s2 <= 0 ? 0 : (2 * s1 * s2) / (s1 + s2);
    };
    const reach = (px - ax) / 3;
    return `C${ax + reach} ${ay + slope(i - 1) * reach} ${px - reach} ${py - slope(i) * reach} ${px} ${py}`;
  }).join("");
}

const css = `
.bora-spark {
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
:where(.dark, [data-theme="dark"]) .bora-spark {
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
.bora-spark { --_c1: var(--bora-c1, #257de0); --_c2: var(--bora-c2, #c27d16); --_c3: var(--bora-c3, #0b9080); --_c4: var(--bora-c4, #c0452b); --_c5: var(--bora-c5, #7a62c0); --_c6: var(--bora-c6, #5a8f2c); position: relative; box-sizing: border-box; width: 100%; min-width: 0; margin: 0; color: var(--_muted); font-size: 12px; line-height: 17px; font-variant-numeric: tabular-nums; text-align: start; }
:where(.dark, [data-theme="dark"]) .bora-spark { --_c1: var(--bora-c1, #338ced); --_c2: var(--bora-c2, #c98a2b); --_c3: var(--bora-c3, #1f9c8d); --_c4: var(--bora-c4, #d65a40); --_c5: var(--bora-c5, #8f7fd0); --_c6: var(--bora-c6, #5b9f3a); }
.bora-spark figcaption { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 18px; margin-bottom: 16px; font-size: 13px; line-height: 19px; }
.bora-spark figcaption b, .bora-spark__tip b { color: var(--_ink); font-weight: 550; }
.bora-spark__legend { display: flex; flex-wrap: wrap; gap: 4px 16px; margin: 0; padding: 0; list-style: none; }
.bora-spark__legend li { display: flex; align-items: center; gap: 7px; margin: 0; }
.bora-spark__legend i { width: 8px; height: 8px; border-radius: 3px 1px 3px 1px; }
.bora-spark__plot { position: relative; border-radius: 6px; touch-action: pan-y; user-select: none; -webkit-user-select: none; }
.bora-spark__plot:focus-visible { outline: 2px solid var(--_focus); outline-offset: 6px; }
.bora-spark__tip { position: absolute; z-index: 3; display: grid; gap: 2px; min-width: 112px; padding: 9px 13px; border-radius: 16px 6px 16px 6px; background: var(--_surface); box-shadow: var(--_shadow-float); white-space: nowrap; opacity: 0; pointer-events: none; transition: opacity 200ms, left 380ms var(--_ease), top 380ms var(--_ease), translate 380ms var(--_ease); }
.bora-spark__tip[data-on="true"] { opacity: 1; }
.bora-spark__tip > span { display: flex; align-items: center; gap: 7px; }
.bora-spark__tip > span > strong { margin-inline-start: auto; padding-inline-start: 14px; color: var(--_ink); font-weight: 500; }
.bora-spark__tip > span > i { width: 8px; height: 8px; border-radius: 3px 1px 3px 1px; }
.bora-spark__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@media (prefers-reduced-motion: reduce) { .bora-spark, .bora-spark * { animation: none !important; transition: none !important; } }
.bora-spark, .bora-spark__plot { display: block; }
.bora-spark__plot[tabindex] { cursor: crosshair; }
.bora-spark__plot > svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; animation: bora-spark-in 1100ms var(--_ease) both; }
.bora-spark__line { fill: none; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; vector-effect: non-scaling-stroke; }
.bora-spark__dot { position: absolute; width: 7px; height: 7px; margin: -3.5px 0 0 -3.5px; border-radius: 50%; box-shadow: 0 0 0 2px var(--_surface); pointer-events: none; transition: left 260ms var(--_ease); }
.bora-spark .bora-spark__tip { min-width: 0; padding: 4px 10px; border-radius: 11px 4px 11px 4px; color: var(--_ink); font-size: 13px; }
@keyframes bora-spark-in { from { clip-path: inset(-20% 100% -20% -2%); } to { clip-path: inset(-20% -2% -20% -2%); } }
`;
