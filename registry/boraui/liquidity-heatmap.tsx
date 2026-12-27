"use client";

import type { KeyboardEvent, PointerEvent, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";

export type LiquidityHeatmapProps = {
  /** What is traded: "SOL / USD, orders that wait". */
  label: string;
  /** The moments, oldest first. */
  times: string[];
  /** The prices, from high to low. */
  prices: number[];
  /** For each price, how much waits at each moment. */
  depth: number[][];
  /** The price that was paid at each moment. */
  trace: number[];
  unit?: string;
  mark?: ReactNode;
  actions?: ReactNode;
  format?: (price: number) => string;
  /** Plot height in pixels. */
  height?: number;
  className?: string;
};

/** Where the big orders wait. They glow like embers, and the price walks between them. */
export function LiquidityHeatmap({ label, times, prices, depth, trace, unit = "", mark, actions, format = (price) => price.toFixed(2), height = 330, className }: LiquidityHeatmapProps) {
  const wide = times.length, tall = prices.length;
  const { at, on, pick, onKeyDown } = usePick(wide * tall, 1, wide);
  const path = useSmooth(trace);
  const most = Math.max(1, ...depth.flat());
  if (wide < 2 || tall < 2) return <p className={className}>Not enough orders to draw.</p>;
  const y = (price: number) => ((prices[0] - price) / (prices[0] - prices[tall - 1])) * (100 - 100 / tall) + 50 / tall;
  const col = at % wide, line = Math.floor(at / wide), amount = depth[line]?.[col] ?? 0;
  const follow = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect(), inside = (part: number, count: number) => Math.min(count - 1, Math.max(0, Math.floor(part * count)));
    pick(inside((event.clientY - box.top) / box.height, tall) * wide + inside((event.clientX - box.left) / box.width, wide));
  };
  const left = ((col + 0.5) / wide) * 100, top = ((line + 0.5) / tall) * 100, every = Math.ceil(tall / 8);
  return (
    <>
      <style href="bora-liquidity-heatmap" precedence="default">
        {css}
      </style>
      <figure className={className ? `bora-embers ${className}` : "bora-embers"}>
        <figcaption><span className="bora-embers__name">{mark}<b>{label}</b></span>{actions}</figcaption>
        <div className="bora-embers__frame">
          <div className="bora-embers__plot" style={{ height }} role="group" tabIndex={0} aria-label={`${label}. Use the arrow keys to read each price and moment.`} onKeyDown={onKeyDown} onBlur={() => pick()} onPointerDown={follow} onPointerMove={follow} onPointerLeave={() => pick()} onPointerCancel={() => pick()}>
            <div className="bora-embers__cells" aria-hidden="true" style={{ gridTemplateColumns: `repeat(${wide}, 1fr)`, gridTemplateRows: `repeat(${tall}, 1fr)` }}>
              {depth.flatMap((row, r) => row.map((value, c) => <i key={`${r} ${c}`} style={{ background: heat(value / most), transitionDelay: `${c * 9}ms` }} />))}
            </div>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">{["bora-embers__halo", "bora-embers__path"].map((name) => <path key={name} className={name} d={curve(path.map((price, i) => [((i + 0.5) / wide) * 100, y(price)]))} />)}</svg>
            <span className="bora-embers__pick" data-on={on} aria-hidden="true" style={{ left: `${(col / wide) * 100}%`, top: `${(line / tall) * 100}%`, width: `${100 / wide}%`, height: `${100 / tall}%` }} />
            <span className="bora-embers__tip" data-on={on} aria-hidden="true" style={{ left: `${left}%`, top: `${top}%`, translate: `${-left}% ${top > 50 ? "calc(-100% - 18px)" : "20px"}` }}><b>{format(prices[line])} at {times[col]}</b><span>Waiting<strong>{Math.round(amount).toLocaleString("en-US")} {unit}</strong></span><span>Paid<strong>{format(trace[col])}</strong></span></span>
          </div>
          <div className="bora-embers__prices" aria-hidden="true">{prices.map((price, i) => (i % every === 0 ? <span key={price} style={{ top: `${((i + 0.5) / tall) * 100}%` }}>{format(price)}</span> : null))}</div>
        </div>
        <div className="bora-embers__foot" aria-hidden="true"><span>{times[0]}</span><span>{times[Math.floor(wide / 2)]}</span><span>{times[wide - 1]}</span></div>
        <div className="bora-embers__key"><span>Few orders</span><i aria-hidden="true" /><span>{Math.round(most).toLocaleString("en-US")} {unit}</span></div>
        <span className="bora-embers__sr" role="status">{on ? `${format(prices[line])} at ${times[col]}: ${Math.round(amount)} ${unit} waiting` : ""}</span>
      </figure>
    </>
  );
}

const HEAT = [[36, 35, 32], [84, 54, 28], [158, 92, 36], [226, 160, 67], [250, 233, 190]];
/** From cold graphite to a white-hot ember. */
function heat(part: number) {
  const at = Math.min(0.9999, Math.max(0, part)) * (HEAT.length - 1), i = Math.floor(at), rest = at - i;
  return `rgb(${HEAT[i].map((value, k) => Math.round(value + (HEAT[i + 1][k] - value) * rest)).join(" ")})`;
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
.bora-embers {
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
:where(.dark, [data-theme="dark"]) .bora-embers {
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
.bora-embers { --_c1: var(--bora-c1, #257de0); --_c2: var(--bora-c2, #c27d16); --_c3: var(--bora-c3, #0b9080); --_c4: var(--bora-c4, #c0452b); --_c5: var(--bora-c5, #7a62c0); --_c6: var(--bora-c6, #5a8f2c); position: relative; box-sizing: border-box; width: 100%; min-width: 0; margin: 0; color: var(--_muted); font-size: 12px; line-height: 17px; font-variant-numeric: tabular-nums; text-align: start; }
:where(.dark, [data-theme="dark"]) .bora-embers { --_c1: var(--bora-c1, #338ced); --_c2: var(--bora-c2, #c98a2b); --_c3: var(--bora-c3, #1f9c8d); --_c4: var(--bora-c4, #d65a40); --_c5: var(--bora-c5, #8f7fd0); --_c6: var(--bora-c6, #5b9f3a); }
.bora-embers figcaption { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 18px; margin-bottom: 16px; font-size: 13px; line-height: 19px; }
.bora-embers figcaption b, .bora-embers__tip b { color: var(--_ink); font-weight: 550; }
.bora-embers__legend { display: flex; flex-wrap: wrap; gap: 4px 16px; margin: 0; padding: 0; list-style: none; }
.bora-embers__legend li { display: flex; align-items: center; gap: 7px; margin: 0; }
.bora-embers__legend i { width: 8px; height: 8px; border-radius: 3px 1px 3px 1px; }
.bora-embers__plot { position: relative; border-radius: 6px; touch-action: pan-y; user-select: none; -webkit-user-select: none; }
.bora-embers__plot:focus-visible { outline: 2px solid var(--_focus); outline-offset: 6px; }
.bora-embers__tip { position: absolute; z-index: 3; display: grid; gap: 2px; min-width: 112px; padding: 9px 13px; border-radius: 16px 6px 16px 6px; background: var(--_surface); box-shadow: var(--_shadow-float); white-space: nowrap; opacity: 0; pointer-events: none; transition: opacity 200ms, left 380ms var(--_ease), top 380ms var(--_ease), translate 380ms var(--_ease); }
.bora-embers__tip[data-on="true"] { opacity: 1; }
.bora-embers__tip > span { display: flex; align-items: center; gap: 7px; }
.bora-embers__tip > span > strong { margin-inline-start: auto; padding-inline-start: 14px; color: var(--_ink); font-weight: 500; }
.bora-embers__tip > span > i { width: 8px; height: 8px; border-radius: 3px 1px 3px 1px; }
.bora-embers__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@media (prefers-reduced-motion: reduce) { .bora-embers, .bora-embers * { animation: none !important; transition: none !important; } }
.bora-embers__name { display: flex; align-items: center; gap: 9px; }
.bora-embers__frame { display: grid; grid-template-columns: minmax(0, 1fr) 58px; }
.bora-embers__plot { padding: 5px; box-sizing: border-box; border-radius: 16px 6px 16px 6px; background: #1b1b1a; cursor: crosshair; }
.bora-embers__cells { display: grid; gap: 1.5px; height: 100%; }
.bora-embers__cells i { border-radius: 2.5px; transition: background-color 900ms; }
.bora-embers__plot > svg { position: absolute; inset: 5px; width: calc(100% - 10px); height: calc(100% - 10px); overflow: visible; }
.bora-embers__plot path { fill: none; stroke-linecap: round; vector-effect: non-scaling-stroke; }
.bora-embers__path { stroke: #fff; stroke-width: 2; }
.bora-embers__halo { stroke: #1b1b1a; stroke-width: 6; opacity: 0.6; }
.bora-embers__pick { position: absolute; box-sizing: border-box; border: 2px solid #fff; border-radius: 5px; opacity: 0; transition: opacity 200ms, left 220ms var(--_ease), top 220ms var(--_ease); }
.bora-embers__pick[data-on="true"] { opacity: 1; }
.bora-embers__prices { position: relative; }
.bora-embers__prices span { position: absolute; left: 11px; translate: 0 -50%; }
.bora-embers__foot { display: flex; justify-content: space-between; margin: 9px 58px 0 0; padding-inline: 5px; }
.bora-embers__key { display: flex; align-items: center; justify-content: flex-end; gap: 10px; margin: 12px 58px 0 0; }
.bora-embers__key i { width: 116px; height: 7px; border-radius: 5px 2px 5px 2px; background: linear-gradient(90deg, #242320, #54361c, #9e5c24, #e2a043, #fae9be); }
`;
