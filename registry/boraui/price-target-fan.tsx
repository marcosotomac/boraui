"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { RollingNumber } from "./rolling-number";

export type PriceTargetFanProps = {
  /** What it is the price of: "Apple". */
  label: string;
  /** Oldest first. The last one is now. */
  history: { label: string; price: number }[];
  /** Where people who study it think it will go. */
  targets: { low: number; mean: number; high: number };
  /** When the targets are for: "Dec 2027". */
  horizon: string;
  mark?: ReactNode;
  /** How to write the price, as Intl.NumberFormat options. */
  format?: Intl.NumberFormatOptions;
  /** Plot height in pixels. */
  height?: number;
  className?: string;
};

/** What a price did, and the three ways it could go. Walk into the future and the fan opens under your finger. */
export function PriceTargetFan({ label, history, targets, horizon, mark, format = { style: "currency", currency: "USD" }, height = 260, className }: PriceTargetFanProps) {
  const many = history.length, FUTURE = 12;
  const { at, on, pick, onKeyDown } = usePick(many + FUTURE);
  const seen = useSmooth(history.map((item) => item.price));
  const last = history[many - 1]?.price ?? 0;
  const ahead = on ? Math.max(0, at - many + 1) / FUTURE : 1;
  const [open] = useSmooth([ahead], 420);
  const text = new Intl.NumberFormat("en-US", format);
  if (many < 2) return <p className={className}>Not enough history to draw {label}.</p>;
  const all = [...history.map((item) => item.price), targets.low, targets.high], room = (Math.max(...all) - Math.min(...all)) * 0.08;
  const low = Math.min(...all) - room, high = Math.max(...all) + room, NOW = 62;
  const y = (price: number) => 100 - ((price - low) / (high - low)) * 100;
  const x = (i: number) => (i < many ? (i / (many - 1)) * NOW : NOW + ((i - many + 1) / FUTURE) * (100 - NOW));
  // It leaves level and then bends towards the target
  const bend = (goal: number, part: number) => last + (goal - last) * part ** 1.7;
  const ways = [["High", targets.high, 3], ["Mean", targets.mean, 1], ["Low", targets.low, 4]] as const;
  const path = (goal: number) => Array.from({ length: 19 }, (_, i) => { const part = (i / 18) * open; return [NOW + part * (100 - NOW), y(bend(goal, part))]; });
  const line = (points: number[][]) => `M${points.map((point) => point.join(" ")).join("L")}`;
  const future = on && at >= many, price = !on ? targets.mean : future ? bend(targets.mean, ahead) : history[at].price;
  const change = !on || future ? (price / last - 1) * 100 : (price / history[0].price - 1) * 100;
  const follow = (event: PointerEvent<HTMLElement>) => { const box = event.currentTarget.getBoundingClientRect(), part = ((event.clientX - box.left) / box.width) * 100; pick(part <= NOW ? Math.round((part / NOW) * (many - 1)) : many - 1 + Math.round(((part - NOW) / (100 - NOW)) * FUTURE)); };
  const told = !on ? `Mean target for ${horizon}` : future ? "On the way to the mean target" : `${history[at].label}, since ${history[0].label}`;
  return (
    <>
      <style href="bora-price-target-fan" precedence="default">
        {css}
      </style>
      <figure className={className ? `bora-target ${className}` : "bora-target"} aria-label={`${label}, price and targets`}>
        <div className="bora-target__top">{mark}<div><strong><RollingNumber value={Math.round(price * 100) / 100} format={format} /></strong><b data-up={change >= 0}>{change >= 0 ? "+" : "−"}{Math.abs(change).toFixed(1)}%</b><span>{told}</span></div></div>
        <div className="bora-target__plot" style={{ height }} role="group" tabIndex={0} aria-label={`${label}. Use the arrow keys to walk through the price and into the targets.`} onKeyDown={onKeyDown} onBlur={() => pick()} onPointerDown={follow} onPointerMove={follow} onPointerLeave={() => pick()} onPointerCancel={() => pick()}>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path className="bora-target__cone" d={`${line(path(targets.high))}L${path(targets.low).reverse().map((point) => point.join(" ")).join("L")}Z`} />
            {ways.map(([name, goal, color]) => <path key={name} className="bora-target__way" d={line(path(goal))} style={{ stroke: `var(--_c${color})` }} />)}
            <path className="bora-target__seen" d={line(seen.map((value, i) => [x(i), y(value)]))} />
          </svg>
          <i className="bora-target__now" aria-hidden="true" style={{ left: `${NOW}%` }} />
          <i className="bora-target__dot" aria-hidden="true" style={{ left: `${on ? x(at) : NOW}%`, top: `${y(on ? (future ? bend(targets.mean, ahead) : history[at].price) : last)}%` }} />
          {ways.map(([name, goal, color]) => <span key={name} className="bora-target__end" aria-hidden="true" style={{ left: `${NOW + open * (100 - NOW)}%`, top: `${y(bend(goal, open))}%`, opacity: Math.min(1, open * 4) }}><i style={{ borderColor: `var(--_c${color})` }} /><b>{text.format(Math.round(bend(goal, open)))}</b></span>)}
        </div>
        <div className="bora-target__labels" aria-hidden="true"><span>{history[0].label}</span><span style={{ left: `${NOW}%`, translate: "-50% 0" }}>Now</span><span style={{ left: "100%", translate: "-100% 0" }}>{horizon}</span></div>
        <div className="bora-target__sr"><p role="status">{on ? `${text.format(price)}. ${told}` : ""}</p><table><caption>{label}</caption><tbody>{history.map((item) => <tr key={item.label}><th scope="row">{item.label}</th><td>{text.format(item.price)}</td></tr>)}{ways.map(([name, goal]) => <tr key={name}><th scope="row">{name} target, {horizon}</th><td>{text.format(goal)}</td></tr>)}</tbody></table></div>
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
.bora-target {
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
:where(.dark, [data-theme="dark"]) .bora-target {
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
.bora-target { --_c1: var(--bora-c1, #257de0); --_c2: var(--bora-c2, #c27d16); --_c3: var(--bora-c3, #0b9080); --_c4: var(--bora-c4, #c0452b); --_c5: var(--bora-c5, #7a62c0); --_c6: var(--bora-c6, #5a8f2c); position: relative; box-sizing: border-box; width: 100%; min-width: 0; margin: 0; color: var(--_muted); font-size: 12px; line-height: 17px; font-variant-numeric: tabular-nums; text-align: start; }
:where(.dark, [data-theme="dark"]) .bora-target { --_c1: var(--bora-c1, #338ced); --_c2: var(--bora-c2, #c98a2b); --_c3: var(--bora-c3, #1f9c8d); --_c4: var(--bora-c4, #d65a40); --_c5: var(--bora-c5, #8f7fd0); --_c6: var(--bora-c6, #5b9f3a); }
.bora-target figcaption { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 18px; margin-bottom: 16px; font-size: 13px; line-height: 19px; }
.bora-target figcaption b, .bora-target__tip b { color: var(--_ink); font-weight: 550; }
.bora-target__legend { display: flex; flex-wrap: wrap; gap: 4px 16px; margin: 0; padding: 0; list-style: none; }
.bora-target__legend li { display: flex; align-items: center; gap: 7px; margin: 0; }
.bora-target__legend i { width: 8px; height: 8px; border-radius: 3px 1px 3px 1px; }
.bora-target__plot { position: relative; border-radius: 6px; touch-action: pan-y; user-select: none; -webkit-user-select: none; }
.bora-target__plot:focus-visible { outline: 2px solid var(--_focus); outline-offset: 6px; }
.bora-target__tip { position: absolute; z-index: 3; display: grid; gap: 2px; min-width: 112px; padding: 9px 13px; border-radius: 16px 6px 16px 6px; background: var(--_surface); box-shadow: var(--_shadow-float); white-space: nowrap; opacity: 0; pointer-events: none; transition: opacity 200ms, left 380ms var(--_ease), top 380ms var(--_ease), translate 380ms var(--_ease); }
.bora-target__tip[data-on="true"] { opacity: 1; }
.bora-target__tip > span { display: flex; align-items: center; gap: 7px; }
.bora-target__tip > span > strong { margin-inline-start: auto; padding-inline-start: 14px; color: var(--_ink); font-weight: 500; }
.bora-target__tip > span > i { width: 8px; height: 8px; border-radius: 3px 1px 3px 1px; }
.bora-target__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@media (prefers-reduced-motion: reduce) { .bora-target, .bora-target * { animation: none !important; transition: none !important; } }
.bora-target { padding-inline-end: 62px; }
.bora-target__top { display: flex; align-items: center; gap: 13px; margin-bottom: 20px; }
.bora-target__top > div { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 10px; font-size: 13px; line-height: 19px; }
.bora-target__top strong { color: var(--_ink); font-size: 28px; font-weight: 500; line-height: 36px; letter-spacing: -0.04em; }
.bora-target__top b { font-weight: 500; }
.bora-target__top b[data-up="true"] { color: var(--_success); }
.bora-target__top b[data-up="false"] { color: var(--_danger); }
.bora-target__plot { cursor: crosshair; }
.bora-target__plot > svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; animation: bora-target-in 1500ms var(--_ease) both; }
.bora-target__plot path { fill: none; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; vector-effect: non-scaling-stroke; }
.bora-target__plot .bora-target__cone { fill: var(--_ink); stroke: none; opacity: 0.045; }
.bora-target__way { stroke-dasharray: 1 6; }
.bora-target__plot .bora-target__way { stroke-width: 2.5; }
.bora-target__seen { stroke: var(--_ink); }
.bora-target__now { position: absolute; inset-block: 0; border-left: 1px solid var(--_edge); }
.bora-target__dot { position: absolute; width: 11px; height: 11px; margin: -5.5px 0 0 -5.5px; border-radius: 50%; background: var(--_ink); box-shadow: 0 0 0 3px var(--_surface); transition: left 220ms var(--_ease), top 220ms var(--_ease); }
.bora-target__end { position: absolute; display: flex; align-items: center; gap: 7px; translate: -5px -50%; }
.bora-target__end i { box-sizing: border-box; width: 10px; height: 10px; border: 2px solid; border-radius: 50%; background: var(--_surface); }
.bora-target__end b { color: var(--_ink); font-weight: 500; }
.bora-target__labels { position: relative; height: 17px; margin-top: 10px; }
.bora-target__labels span { position: absolute; left: 0; white-space: nowrap; }
@keyframes bora-target-in { from { clip-path: inset(-10% 100% -10% 0); } to { clip-path: inset(-10% -10% -10% 0); } }
`;
