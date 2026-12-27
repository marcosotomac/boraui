"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

export type LineChartProps = {
  /** What it measures: "Monthly revenue". */
  label: string;
  /** The name of each line, in the order of the values. Up to six. */
  series: string[];
  data: { label: string; values: number[] }[];
  /** Fills the space under the lines. */
  area?: boolean;
  /** Formats values in the axis and the note. */
  format?: (value: number) => string;
  /** Plot height in pixels. */
  height?: number;
  className?: string;
};

/** Lines that flow into their next shape when the data changes, with a crosshair that glides from point to point. */
export function LineChart({ label, series, data, area = false, format = (value) => new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(value), height = 230, className }: LineChartProps) {
  const id = useId().replace(/[^\w-]/g, "");
  const { at, on, pick, onKeyDown } = usePick(data.length);
  const all = data.flatMap((item) => item.values);
  const [low, high, step] = scale(Math.min(...all), Math.max(...all));
  const flat = useSmooth(series.flatMap((_, s) => data.map((item) => item.values[s])));
  const [bottom, top] = useSmooth([low, high]);
  if (data.length < 2) return <p className={className}>Not enough data to draw {label.toLowerCase()}.</p>;

  const last = data.length - 1;
  const x = (i: number) => (i / last) * 100;
  const y = (value: number) => 100 - ((value - bottom) / (top - bottom || 1)) * 100;
  const lines = series.map((_, s) => curve(data.map((_, i) => [x(i), y(flat[s * data.length + i])])));
  const ticks = Array.from({ length: Math.round((high - low) / step) + 1 }, (_, i) => low + i * step);
  const every = Math.max(1, Math.ceil(last / 6));
  const follow = (event: PointerEvent<HTMLElement>) => { const box = event.currentTarget.getBoundingClientRect(); pick(Math.round(((event.clientX - box.left) / box.width) * last)); };
  const now = data[at];

  return (
    <>
      <style href="bora-line-chart" precedence="default">
        {css}
      </style>
      <figure className={className ? `bora-trend ${className}` : "bora-trend"}>
        <figcaption>
          <b>{label}</b>
          {series.length > 1 && <ul className="bora-trend__legend">{series.map((name, s) => <li key={name}><i style={{ background: `var(--_c${s + 1})` }} />{name}</li>)}</ul>}
        </figcaption>
        <div className="bora-trend__frame">
          <div className="bora-trend__plot" style={{ height }} role="group" tabIndex={0} aria-label={`${label}. Use the arrow keys to read each point.`} onKeyDown={onKeyDown} onBlur={() => pick()} onPointerDown={follow} onPointerMove={follow} onPointerLeave={() => pick()} onPointerCancel={() => pick()}>
            {ticks.map((tick) => <span key={tick} className="bora-trend__tick" style={{ top: `${y(tick)}%` }} aria-hidden="true"><span>{format(tick)}</span></span>)}
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <defs>{series.map((_, s) => <linearGradient key={s} id={`${id}${s}`} x1="0" y1="0" x2="0" y2="1"><stop stopColor={`var(--_c${s + 1})`} stopOpacity="0.26" /><stop offset="1" stopColor={`var(--_c${s + 1})`} stopOpacity="0" /></linearGradient>)}</defs>
              {lines.map((line, s) => <path key={s} className="bora-trend__area" data-on={area || undefined} d={`${line}L100 100L0 100Z`} fill={`url(#${id}${s})`} />)}
              {lines.map((line, s) => <path key={s} className="bora-trend__line" d={line} style={{ stroke: `var(--_c${s + 1})` }} />)}
            </svg>
            <span className="bora-trend__cursor" data-on={on} aria-hidden="true" style={{ left: `${x(at)}%` }}>
              {series.map((name, s) => <i key={name} style={{ top: `${y(flat[s * data.length + at])}%`, background: `var(--_c${s + 1})` }} />)}
            </span>
            <span className="bora-trend__tip" data-on={on} aria-hidden="true" style={{ left: `${x(at)}%`, top: `${Math.max(0, Math.min(...now.values.map(y)) - 8)}%`, translate: x(at) > 50 ? "calc(-100% - 14px) 0" : "14px 0" }}>
              <b>{now.label}</b>
              {series.map((name, s) => <span key={name}><i style={{ background: `var(--_c${s + 1})` }} />{name}<strong>{format(now.values[s])}</strong></span>)}
            </span>
          </div>
          <div className="bora-trend__labels" aria-hidden="true">{data.map((item, i) => (i % every === 0 && last - i >= every / 2) || i === last ? <span key={i} style={{ left: `${x(i)}%`, translate: `${-x(i)}% 0` }}>{item.label}</span> : null)}</div>
        </div>
        <span className="bora-trend__sr" role="status">{on ? `${now.label}: ${series.map((name, s) => `${name} ${format(now.values[s])}`).join(", ")}` : ""}</span>
        <div className="bora-trend__sr">
          <table>
            <caption>{label}</caption>
            <thead><tr><th scope="col">When</th>{series.map((name) => <th key={name} scope="col">{name}</th>)}</tr></thead>
            <tbody>{data.map((item) => <tr key={item.label}><th scope="row">{item.label}</th>{item.values.map((value, s) => <td key={s}>{format(value)}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </figure>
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

/** Round limits around the data. It only starts at zero when the data is close to it. */
function scale(min: number, max: number): [low: number, high: number, step: number] {
  const from = min >= 0 && min < max * 0.45 ? 0 : min;
  const raw = (max - from || Math.abs(max) || 1) / 4;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = ([1, 2, 2.5, 5, 10].find((size) => size * power >= raw * 0.999) ?? 10) * power;
  return [Math.floor(from / step) * step, Math.max(Math.floor(from / step) * step + step, Math.ceil(max / step) * step), step];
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
.bora-trend {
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
:where(.dark, [data-theme="dark"]) .bora-trend {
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
.bora-trend { --_c1: var(--bora-c1, #257de0); --_c2: var(--bora-c2, #c27d16); --_c3: var(--bora-c3, #0b9080); --_c4: var(--bora-c4, #c0452b); --_c5: var(--bora-c5, #7a62c0); --_c6: var(--bora-c6, #5a8f2c); position: relative; box-sizing: border-box; width: 100%; min-width: 0; margin: 0; color: var(--_muted); font-size: 12px; line-height: 17px; font-variant-numeric: tabular-nums; text-align: start; }
:where(.dark, [data-theme="dark"]) .bora-trend { --_c1: var(--bora-c1, #338ced); --_c2: var(--bora-c2, #c98a2b); --_c3: var(--bora-c3, #1f9c8d); --_c4: var(--bora-c4, #d65a40); --_c5: var(--bora-c5, #8f7fd0); --_c6: var(--bora-c6, #5b9f3a); }
.bora-trend figcaption { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 18px; margin-bottom: 16px; font-size: 13px; line-height: 19px; }
.bora-trend figcaption b, .bora-trend__tip b { color: var(--_ink); font-weight: 550; }
.bora-trend__legend { display: flex; flex-wrap: wrap; gap: 4px 16px; margin: 0; padding: 0; list-style: none; }
.bora-trend__legend li { display: flex; align-items: center; gap: 7px; margin: 0; }
.bora-trend__legend i { width: 8px; height: 8px; border-radius: 3px 1px 3px 1px; }
.bora-trend__plot { position: relative; border-radius: 6px; touch-action: pan-y; user-select: none; -webkit-user-select: none; }
.bora-trend__plot:focus-visible { outline: 2px solid var(--_focus); outline-offset: 6px; }
.bora-trend__tip { position: absolute; z-index: 3; display: grid; gap: 2px; min-width: 112px; padding: 9px 13px; border-radius: 16px 6px 16px 6px; background: var(--_surface); box-shadow: var(--_shadow-float); white-space: nowrap; opacity: 0; pointer-events: none; transition: opacity 200ms, left 380ms var(--_ease), top 380ms var(--_ease), translate 380ms var(--_ease); }
.bora-trend__tip[data-on="true"] { opacity: 1; }
.bora-trend__tip > span { display: flex; align-items: center; gap: 7px; }
.bora-trend__tip > span > strong { margin-inline-start: auto; padding-inline-start: 14px; color: var(--_ink); font-weight: 500; }
.bora-trend__tip > span > i { width: 8px; height: 8px; border-radius: 3px 1px 3px 1px; }
.bora-trend__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@media (prefers-reduced-motion: reduce) { .bora-trend, .bora-trend * { animation: none !important; transition: none !important; } }
.bora-trend__frame { margin-inline-start: 48px; }
.bora-trend__plot { cursor: crosshair; }
.bora-trend__plot > svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; animation: bora-trend-in 1300ms var(--_ease) both; }
.bora-trend__tick { position: absolute; inset-inline: 0; border-top: 1px solid var(--_edge); }
.bora-trend__tick span { position: absolute; right: 100%; padding-inline-end: 12px; translate: 0 -50%; white-space: nowrap; }
.bora-trend__line { fill: none; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; vector-effect: non-scaling-stroke; }
.bora-trend__area { opacity: 0; transition: opacity 620ms; }
.bora-trend__area[data-on] { opacity: 1; }
.bora-trend__cursor { position: absolute; top: 0; bottom: 0; width: 0; border-left: 1px solid var(--_line); opacity: 0; pointer-events: none; transition: opacity 200ms, left 260ms var(--_ease); }
.bora-trend__cursor[data-on="true"] { opacity: 1; }
.bora-trend__cursor i { position: absolute; left: -5.5px; width: 10px; height: 10px; margin-top: -5px; border-radius: 50%; box-shadow: 0 0 0 2px var(--_surface); transition: top 260ms var(--_ease); }
.bora-trend__labels { position: relative; height: 17px; margin-top: 10px; }
.bora-trend__labels span { position: absolute; white-space: nowrap; }
@keyframes bora-trend-in { from { clip-path: inset(-10% 100% -10% -2%); } to { clip-path: inset(-10% -2% -10% -2%); } }
`;
