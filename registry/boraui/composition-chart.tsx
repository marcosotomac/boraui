"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

export type CompositionChartProps = {
  /** What it measures: "Where visits come from". */
  label: string;
  /** Two to six parts, in the order of the values. */
  series: string[];
  data: { label: string; values: number[] }[];
  /** Bars for separate days, areas for something that flows. */
  shape?: "bars" | "areas";
  /** Plot height in pixels. */
  height?: number;
  className?: string;
};

/** How the parts of a whole change over time. Leave one out and the rest take its place. */
export function CompositionChart({ label, series, data, shape = "bars", height = 230, className }: CompositionChartProps) {
  const [off, setOff] = useState<string[]>([]);
  const { at, on, pick, onKeyDown } = usePick(data.length);
  const share = (item: { values: number[] }) => {
    const total = item.values.reduce((sum, value, s) => sum + (off.includes(series[s]) ? 0 : value), 0) || 1;
    return item.values.map((value, s) => (off.includes(series[s]) ? 0 : (value / total) * 100));
  };
  const shares = data.map(share);
  const flat = useSmooth(shares.flat());
  if (data.length < 2) return <p className={className}>Not enough data to draw {label.toLowerCase()}.</p>;

  const many = series.length, last = data.length - 1;
  const spot = on ? at : last;
  // Where each part begins and ends, from the bottom
  const edges = data.map((_, i) => { let sum = 0; return [0, ...series.map((_, s) => (sum += flat[i * many + s]))]; });
  const wide = 100 / data.length;
  const follow = (event: PointerEvent<HTMLElement>) => { const box = event.currentTarget.getBoundingClientRect(); const part = (event.clientX - box.left) / box.width; pick(shape === "bars" ? Math.floor(part * data.length) : Math.round(part * last)); };
  const x = shape === "bars" ? (spot + 0.5) * wide : (spot / last) * 100;

  return (
    <>
      <style href="bora-composition-chart" precedence="default">
        {css}
      </style>
      <figure className={className ? `bora-parts ${className}` : "bora-parts"}>
        <figcaption><b>{label}</b><span>{data[spot].label}</span></figcaption>
        <div className="bora-parts__plot" style={{ height }} role="group" tabIndex={0} aria-label={`${label}. Use the arrow keys to read each moment.`} onKeyDown={onKeyDown} onBlur={() => pick()} onPointerDown={follow} onPointerMove={follow} onPointerLeave={() => pick()} onPointerCancel={() => pick()}>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" key={shape}>
            {series.map((name, s) => shape === "bars"
              ? <g key={name} fill={`var(--_c${s + 1})`}>{edges.map((edge, i) => <rect key={i} x={i * wide + wide * 0.09} width={wide * 0.82} y={100 - edge[s + 1]} height={Math.max(0, edge[s + 1] - edge[s] - (edge[s] > 0 ? 0.7 : 0))} opacity={on && i !== at ? 0.45 : 1} />)}</g>
              : <path key={name} fill={`var(--_c${s + 1})`} d={`${curve(edges.map((edge, i) => [(i / last) * 100, 100 - edge[s + 1]]))}L${curve(edges.map((edge, i) => [(i / last) * 100, 100 - edge[s]]).reverse()).slice(1)}Z`} />)}
          </svg>
          <span className="bora-parts__cursor" data-on={on} aria-hidden="true" style={{ left: `${x}%` }} />
        </div>
        <div className="bora-parts__ends" aria-hidden="true"><span>{data[0].label}</span><span>{data[last].label}</span></div>
        <div className="bora-parts__keys">
          {series.map((name, s) => {
            const gone = off.includes(name);
            return (
              <button key={name} type="button" aria-pressed={!gone} disabled={!gone && off.length >= many - 1} onClick={() => setOff(gone ? off.filter((item) => item !== name) : [...off, name])}>
                <i style={{ background: `var(--_c${s + 1})` }} /><span>{name}</span><strong>{gone ? "Off" : `${shares[spot][s].toFixed(1)}%`}</strong>
              </button>
            );
          })}
        </div>
        <span className="bora-parts__sr" role="status">{on ? `${data[at].label}: ${series.map((name, s) => `${name} ${shares[at][s].toFixed(1)}%`).join(", ")}` : ""}</span>
        <div className="bora-parts__sr">
          <table>
            <caption>{label}</caption>
            <thead><tr><th scope="col">When</th>{series.map((name) => <th key={name} scope="col">{name}</th>)}</tr></thead>
            <tbody>{data.map((item, i) => <tr key={item.label}><th scope="row">{item.label}</th>{shares[i].map((part, s) => <td key={s}>{part.toFixed(1)}%</td>)}</tr>)}</tbody>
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
.bora-parts {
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
:where(.dark, [data-theme="dark"]) .bora-parts {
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
.bora-parts { --_c1: var(--bora-c1, #257de0); --_c2: var(--bora-c2, #c27d16); --_c3: var(--bora-c3, #0b9080); --_c4: var(--bora-c4, #c0452b); --_c5: var(--bora-c5, #7a62c0); --_c6: var(--bora-c6, #5a8f2c); position: relative; box-sizing: border-box; width: 100%; min-width: 0; margin: 0; color: var(--_muted); font-size: 12px; line-height: 17px; font-variant-numeric: tabular-nums; text-align: start; }
:where(.dark, [data-theme="dark"]) .bora-parts { --_c1: var(--bora-c1, #338ced); --_c2: var(--bora-c2, #c98a2b); --_c3: var(--bora-c3, #1f9c8d); --_c4: var(--bora-c4, #d65a40); --_c5: var(--bora-c5, #8f7fd0); --_c6: var(--bora-c6, #5b9f3a); }
.bora-parts figcaption { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 18px; margin-bottom: 16px; font-size: 13px; line-height: 19px; }
.bora-parts figcaption b, .bora-parts__tip b { color: var(--_ink); font-weight: 550; }
.bora-parts__legend { display: flex; flex-wrap: wrap; gap: 4px 16px; margin: 0; padding: 0; list-style: none; }
.bora-parts__legend li { display: flex; align-items: center; gap: 7px; margin: 0; }
.bora-parts__legend i { width: 8px; height: 8px; border-radius: 3px 1px 3px 1px; }
.bora-parts__plot { position: relative; border-radius: 6px; touch-action: pan-y; user-select: none; -webkit-user-select: none; }
.bora-parts__plot:focus-visible { outline: 2px solid var(--_focus); outline-offset: 6px; }
.bora-parts__tip { position: absolute; z-index: 3; display: grid; gap: 2px; min-width: 112px; padding: 9px 13px; border-radius: 16px 6px 16px 6px; background: var(--_surface); box-shadow: var(--_shadow-float); white-space: nowrap; opacity: 0; pointer-events: none; transition: opacity 200ms, left 380ms var(--_ease), top 380ms var(--_ease), translate 380ms var(--_ease); }
.bora-parts__tip[data-on="true"] { opacity: 1; }
.bora-parts__tip > span { display: flex; align-items: center; gap: 7px; }
.bora-parts__tip > span > strong { margin-inline-start: auto; padding-inline-start: 14px; color: var(--_ink); font-weight: 500; }
.bora-parts__tip > span > i { width: 8px; height: 8px; border-radius: 3px 1px 3px 1px; }
.bora-parts__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@media (prefers-reduced-motion: reduce) { .bora-parts, .bora-parts * { animation: none !important; transition: none !important; } }
.bora-parts__plot { cursor: crosshair; }
.bora-parts__plot > svg { position: absolute; inset: 0; width: 100%; height: 100%; border-radius: 6px; animation: bora-parts-in 1200ms var(--_ease) both; }
.bora-parts__plot path { stroke: var(--_surface); stroke-width: 1.5; vector-effect: non-scaling-stroke; }
.bora-parts__plot rect { transition: opacity 260ms; }
.bora-parts__cursor { position: absolute; top: -4px; bottom: -4px; width: 0; border-left: 1.5px solid var(--_ink); opacity: 0; pointer-events: none; transition: opacity 200ms, left 260ms var(--_ease); }
.bora-parts__cursor[data-on="true"] { opacity: 1; }
.bora-parts__ends { display: flex; justify-content: space-between; margin-top: 10px; }
.bora-parts__keys { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 142px), 1fr)); gap: 4px; margin: 14px -10px 0; }
.bora-parts__keys button { display: grid; grid-template-columns: 8px minmax(0, 1fr) auto; align-items: center; gap: 9px; min-height: 36px; margin: 0; padding: 0 10px; border: 0; border-radius: 12px 4px 12px 4px; background: none; color: var(--_muted); font: inherit; font-size: 13px; text-align: start; cursor: pointer; transition: background-color 320ms; }
.bora-parts__keys button:hover { background: var(--_subtle); }
.bora-parts__keys button:disabled { cursor: default; }
.bora-parts__keys button:focus-visible { outline: 2px solid var(--_focus); }
.bora-parts__keys i { width: 8px; height: 8px; border-radius: 3px 1px 3px 1px; transition: scale 420ms var(--_ease); }
.bora-parts__keys [aria-pressed="false"] i { scale: 0.4; }
.bora-parts__keys [aria-pressed="false"] span { text-decoration: line-through; }
.bora-parts__keys span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bora-parts__keys strong { color: var(--_ink); font-weight: 500; }
@keyframes bora-parts-in { from { clip-path: inset(100% 0 0 0); } to { clip-path: inset(0); } }
@media (pointer: coarse) { .bora-parts__keys button { min-height: 44px; } }
`;
