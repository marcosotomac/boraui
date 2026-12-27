"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";

export type FunnelChartProps = {
  /** What people go through: "From first visit to first payment". */
  label: string;
  /** Three to six stages, from the widest to the narrowest. */
  stages: { name: string; value: number }[];
  direction?: "down" | "across";
  format?: (value: number) => string;
  /** Plot height in pixels. */
  height?: number;
  className?: string;
};

/** Where people leave. The curve between two stages is the loss, so the steep ones are where to look. */
export function FunnelChart({ label, stages, direction = "down", format = (value) => Math.round(value).toLocaleString("en-US"), height, className }: FunnelChartProps) {
  const { at, on, pick, onKeyDown } = usePick(stages.length, 1, 1);
  const values = useSmooth(stages.map((stage) => stage.value));
  const first = values[0] || 1, many = stages.length, down = direction === "down";
  const half = (i: number) => Math.max(1.5, (values[Math.min(many - 1, i)] / first) * 50);
  const size = 100 / many;
  const point = (along: number, across: number) => (down ? `${across} ${along}` : `${along} ${across}`);
  const band = (i: number) => {
    const from = i * size, to = from + size, turn = from + size * 0.42, middle = (turn + to) / 2;
    const side = (sign: number) => [50 + sign * half(i), 50 + sign * half(i + 1)];
    const [a, b] = side(-1), [c, d] = side(1);
    return `M${point(from, a)}L${point(turn, a)}C${point(middle, a)} ${point(middle, b)} ${point(to, b)}L${point(to, d)}C${point(middle, d)} ${point(middle, c)} ${point(turn, c)}L${point(from, c)}Z`;
  };
  const share = (i: number, of: number) => `${((stages[i].value / (stages[of].value || 1)) * 100).toFixed(1)}%`;
  const told = on ? at : many - 1;
  return (
    <>
      <style href="bora-funnel-chart" precedence="default">
        {css}
      </style>
      <figure className={className ? `bora-funnel ${className}` : "bora-funnel"} data-direction={direction}>
        <figcaption><b>{label}</b></figcaption>
        <div className="bora-funnel__plot" style={{ height: height ?? (down ? many * 54 : 210) }} role="group" tabIndex={0} aria-label={`${label}. Use the arrow keys to read each stage.`} onKeyDown={onKeyDown} onBlur={() => pick()} onPointerLeave={() => pick()}>
          <svg key={direction} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {stages.map((stage, i) => <path key={stage.name} d={band(i)} style={{ fill: `color-mix(in oklab, var(--_c1), var(--_c3) ${(i / Math.max(1, many - 1)) * 100}%)`, animationDelay: `${i * 90}ms` }} data-off={(on && i !== at) || undefined} onPointerEnter={() => pick(i)} onPointerDown={() => pick(i)} />)}
          </svg>
          {stages.map((stage, i) => <span key={stage.name} className="bora-funnel__pill" data-on={(on && i === at) || undefined} aria-hidden="true" style={down ? { left: "50%", top: `${(i + 0.5) * size}%` } : { top: "50%", left: `${(i + 0.42) * size}%` }}>{format(values[i])}</span>)}
        </div>
        <ul className="bora-funnel__legend">{stages.map((stage, i) => <li key={stage.name} data-off={(on && i !== at) || undefined}><i style={{ background: `color-mix(in oklab, var(--_c1), var(--_c3) ${(i / Math.max(1, many - 1)) * 100}%)` }} />{stage.name}<strong>{share(i, 0)}</strong></li>)}</ul>
        <p className="bora-funnel__told" role="status">
          {on && told > 0
            ? <><b>{share(told, told - 1)}</b> go on from {stages[told - 1].name.toLowerCase()}. {format(stages[told - 1].value - stages[told].value)} leave here.</>
            : on ? <><b>{format(stages[0].value)}</b> start here.</> : <><b>{share(many - 1, 0)}</b> reach the end, {format(stages[many - 1].value)} of {format(stages[0].value)}.</>}
        </p>
        <div className="bora-funnel__sr">
          <table><caption>{label}</caption><tbody>{stages.map((stage, i) => <tr key={stage.name}><th scope="row">{stage.name}</th><td>{format(stage.value)}</td><td>{share(i, 0)}</td></tr>)}</tbody></table>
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

const css = `
.bora-funnel {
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
:where(.dark, [data-theme="dark"]) .bora-funnel {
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
.bora-funnel { --_c1: var(--bora-c1, #257de0); --_c2: var(--bora-c2, #c27d16); --_c3: var(--bora-c3, #0b9080); --_c4: var(--bora-c4, #c0452b); --_c5: var(--bora-c5, #7a62c0); --_c6: var(--bora-c6, #5a8f2c); position: relative; box-sizing: border-box; width: 100%; min-width: 0; margin: 0; color: var(--_muted); font-size: 12px; line-height: 17px; font-variant-numeric: tabular-nums; text-align: start; }
:where(.dark, [data-theme="dark"]) .bora-funnel { --_c1: var(--bora-c1, #338ced); --_c2: var(--bora-c2, #c98a2b); --_c3: var(--bora-c3, #1f9c8d); --_c4: var(--bora-c4, #d65a40); --_c5: var(--bora-c5, #8f7fd0); --_c6: var(--bora-c6, #5b9f3a); }
.bora-funnel figcaption { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 18px; margin-bottom: 16px; font-size: 13px; line-height: 19px; }
.bora-funnel figcaption b, .bora-funnel__tip b { color: var(--_ink); font-weight: 550; }
.bora-funnel__legend { display: flex; flex-wrap: wrap; gap: 4px 16px; margin: 0; padding: 0; list-style: none; }
.bora-funnel__legend li { display: flex; align-items: center; gap: 7px; margin: 0; }
.bora-funnel__legend i { width: 8px; height: 8px; border-radius: 3px 1px 3px 1px; }
.bora-funnel__plot { position: relative; border-radius: 6px; touch-action: pan-y; user-select: none; -webkit-user-select: none; }
.bora-funnel__plot:focus-visible { outline: 2px solid var(--_focus); outline-offset: 6px; }
.bora-funnel__tip { position: absolute; z-index: 3; display: grid; gap: 2px; min-width: 112px; padding: 9px 13px; border-radius: 16px 6px 16px 6px; background: var(--_surface); box-shadow: var(--_shadow-float); white-space: nowrap; opacity: 0; pointer-events: none; transition: opacity 200ms, left 380ms var(--_ease), top 380ms var(--_ease), translate 380ms var(--_ease); }
.bora-funnel__tip[data-on="true"] { opacity: 1; }
.bora-funnel__tip > span { display: flex; align-items: center; gap: 7px; }
.bora-funnel__tip > span > strong { margin-inline-start: auto; padding-inline-start: 14px; color: var(--_ink); font-weight: 500; }
.bora-funnel__tip > span > i { width: 8px; height: 8px; border-radius: 3px 1px 3px 1px; }
.bora-funnel__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@media (prefers-reduced-motion: reduce) { .bora-funnel, .bora-funnel * { animation: none !important; transition: none !important; } }
.bora-funnel__plot > svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.bora-funnel__plot path { transform-origin: 50% 50%; animation: bora-funnel-in 900ms var(--_ease) both; transition: opacity 320ms; }
.bora-funnel__plot path[data-off] { opacity: 0.4; }
.bora-funnel__pill { position: absolute; padding: 3px 11px; border-radius: 12px 4px 12px 4px; background: #1b1b1a; color: #f4f0e6; font-size: 13px; line-height: 19px; pointer-events: none; translate: -50% -50%; transition: scale 460ms var(--_ease); }
.bora-funnel__pill[data-on] { scale: 1.14; }
.bora-funnel__legend { justify-content: center; margin-top: 18px; }
.bora-funnel__legend strong { color: var(--_ink); font-weight: 500; }
.bora-funnel__legend li { transition: opacity 320ms; }
.bora-funnel__legend li[data-off] { opacity: 0.7; }
.bora-funnel__told { min-height: 20px; margin: 14px 0 0; font-size: 14px; line-height: 20px; text-align: center; }
.bora-funnel__told b { color: var(--_ink); font-weight: 550; }
.bora-funnel[data-direction="across"] .bora-funnel__pill { padding-inline: 8px; font-size: 12px; }
@keyframes bora-funnel-in { from { opacity: 0; transform: scaleX(0.6); } }
[data-direction="across"] .bora-funnel__plot path { animation-name: bora-funnel-across; }
@keyframes bora-funnel-across { from { opacity: 0; transform: scaleY(0.6); } }
`;
