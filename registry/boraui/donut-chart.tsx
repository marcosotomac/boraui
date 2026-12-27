"use client";

import { useEffect, useRef, useState } from "react";
import { RollingNumber } from "./rolling-number";

export type DonutChartProps = {
  /** What the whole is: "Monthly revenue". */
  label: string;
  /** Two to six parts. Group the rest as "Other". */
  parts: { name: string; value: number }[];
  /** How to write the values, as Intl.NumberFormat options. */
  format?: Intl.NumberFormatOptions;
  /** The part people chose, if choosing does something in your page. */
  value?: string | null;
  onChange?: (name: string | null) => void;
  className?: string;
};

/** Parts of a whole as rounded arcs. Point at one and the middle tells you how much it is. */
export function DonutChart({ label, parts, format, value, onChange, className }: DonutChartProps) {
  const [over, setOver] = useState<string | null>(null);
  const total = parts.reduce((sum, part) => sum + part.value, 0);
  const shares = useSmooth(parts.map((part) => (total ? part.value / total : 0)));
  const text = new Intl.NumberFormat("en-US", format);
  const focus = over ?? value ?? null;
  const shown = parts.find((part) => part.name === focus);
  const GAP = parts.length > 1 ? 0.052 : 0;
  let start = GAP / 2;
  return (
    <>
      <style href="bora-donut-chart" precedence="default">
        {css}
      </style>
      <figure className={className ? `bora-donut ${className}` : "bora-donut"} aria-label={label} onPointerLeave={() => setOver(null)}>
        <div className="bora-donut__ring">
          <svg viewBox="0 0 200 200" aria-hidden="true">
            {parts.map((part, i) => {
              const from = start, size = Math.max(0.0001, shares[i] - GAP);
              start += shares[i];
              return <circle key={part.name} cx="100" cy="100" r="82" pathLength="1" data-off={(focus !== null && focus !== part.name) || undefined} data-on={focus === part.name || undefined} stroke={`var(--_c${i + 1})`} strokeDasharray={`${size} 1`} strokeDashoffset={-from} onPointerEnter={() => setOver(part.name)} onClick={() => onChange?.(value === part.name ? null : part.name)} />;
            })}
          </svg>
          <p aria-hidden="true"><strong><RollingNumber value={shown?.value ?? total} format={format} /></strong><span key={shown?.name ?? label}>{shown?.name ?? label}</span></p>
        </div>
        <ul className="bora-donut__list">
          {parts.map((part, i) => {
            const share = total ? part.value / total : 0;
            const row = <><i style={{ background: `var(--_c${i + 1})` }} /><b>{part.name}</b><strong>{(share * 100).toFixed(1)}%</strong><span>{text.format(part.value)}</span><em><i style={{ background: `var(--_c${i + 1})`, scale: `${shares[i]} 1` }} /></em></>;
            return (
              <li key={part.name} data-off={(focus !== null && focus !== part.name) || undefined} onPointerEnter={() => setOver(part.name)}>
                {onChange ? <button type="button" aria-pressed={value === part.name} onFocus={() => setOver(part.name)} onBlur={() => setOver(null)} onClick={() => onChange(value === part.name ? null : part.name)}>{row}</button> : <div>{row}</div>}
              </li>
            );
          })}
        </ul>
      </figure>
    </>
  );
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
.bora-donut {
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
:where(.dark, [data-theme="dark"]) .bora-donut {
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
.bora-donut { --_c1: var(--bora-c1, #257de0); --_c2: var(--bora-c2, #c27d16); --_c3: var(--bora-c3, #0b9080); --_c4: var(--bora-c4, #c0452b); --_c5: var(--bora-c5, #7a62c0); --_c6: var(--bora-c6, #5a8f2c); position: relative; box-sizing: border-box; width: 100%; min-width: 0; margin: 0; color: var(--_muted); font-size: 12px; line-height: 17px; font-variant-numeric: tabular-nums; text-align: start; }
:where(.dark, [data-theme="dark"]) .bora-donut { --_c1: var(--bora-c1, #338ced); --_c2: var(--bora-c2, #c98a2b); --_c3: var(--bora-c3, #1f9c8d); --_c4: var(--bora-c4, #d65a40); --_c5: var(--bora-c5, #8f7fd0); --_c6: var(--bora-c6, #5b9f3a); }
.bora-donut figcaption { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 18px; margin-bottom: 16px; font-size: 13px; line-height: 19px; }
.bora-donut figcaption b, .bora-donut__tip b { color: var(--_ink); font-weight: 550; }
.bora-donut__legend { display: flex; flex-wrap: wrap; gap: 4px 16px; margin: 0; padding: 0; list-style: none; }
.bora-donut__legend li { display: flex; align-items: center; gap: 7px; margin: 0; }
.bora-donut__legend i { width: 8px; height: 8px; border-radius: 3px 1px 3px 1px; }
.bora-donut__plot { position: relative; border-radius: 6px; touch-action: pan-y; user-select: none; -webkit-user-select: none; }
.bora-donut__plot:focus-visible { outline: 2px solid var(--_focus); outline-offset: 6px; }
.bora-donut__tip { position: absolute; z-index: 3; display: grid; gap: 2px; min-width: 112px; padding: 9px 13px; border-radius: 16px 6px 16px 6px; background: var(--_surface); box-shadow: var(--_shadow-float); white-space: nowrap; opacity: 0; pointer-events: none; transition: opacity 200ms, left 380ms var(--_ease), top 380ms var(--_ease), translate 380ms var(--_ease); }
.bora-donut__tip[data-on="true"] { opacity: 1; }
.bora-donut__tip > span { display: flex; align-items: center; gap: 7px; }
.bora-donut__tip > span > strong { margin-inline-start: auto; padding-inline-start: 14px; color: var(--_ink); font-weight: 500; }
.bora-donut__tip > span > i { width: 8px; height: 8px; border-radius: 3px 1px 3px 1px; }
.bora-donut__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@media (prefers-reduced-motion: reduce) { .bora-donut, .bora-donut * { animation: none !important; transition: none !important; } }
.bora-donut { display: grid; grid-template-columns: minmax(0, 210px) minmax(0, 1fr); align-items: center; gap: 24px 40px; container-type: inline-size; }
.bora-donut__ring { position: relative; width: 100%; max-width: 210px; aspect-ratio: 1; justify-self: center; }
.bora-donut__ring svg { width: 100%; height: 100%; overflow: visible; rotate: -90deg; animation: bora-donut-in 1200ms var(--_ease) both; }
.bora-donut__ring circle { fill: none; stroke-width: 19; stroke-linecap: round; cursor: pointer; transition: opacity 320ms, stroke-width 520ms var(--_ease); }
.bora-donut__ring circle[data-off] { opacity: 0.28; }
.bora-donut__ring circle[data-on] { stroke-width: 24; }
.bora-donut__ring p { position: absolute; inset: 0; display: grid; place-content: center; justify-items: center; margin: 0; pointer-events: none; }
.bora-donut__ring strong { color: var(--_ink); font-size: 26px; font-weight: 500; line-height: 32px; letter-spacing: -0.04em; }
.bora-donut__ring p > span { font-size: 13px; animation: bora-donut-word 420ms var(--_ease); }
.bora-donut__list { display: grid; gap: 4px; margin: 0; padding: 0; list-style: none; font-size: 14px; line-height: 20px; }
.bora-donut__list li { margin: 0; transition: opacity 320ms; }
.bora-donut__list li[data-off] { opacity: 0.62; }
.bora-donut__list li > * { display: grid; grid-template-columns: 8px minmax(0, 1fr) auto auto; align-items: center; gap: 7px 10px; box-sizing: border-box; width: 100%; margin: 0; padding: 7px 10px; border: 0; border-radius: 12px 4px 12px 4px; background: none; color: inherit; font: inherit; text-align: start; transition: background-color 320ms; }
.bora-donut__list button { cursor: pointer; }
.bora-donut__list button:is(:hover, [aria-pressed="true"]) { background: var(--_subtle); }
.bora-donut__list button:focus-visible { outline: 2px solid var(--_focus); }
.bora-donut__list li > * > i { width: 8px; height: 8px; border-radius: 3px 1px 3px 1px; }
.bora-donut__list b { overflow: hidden; color: var(--_ink); font-weight: 450; text-overflow: ellipsis; white-space: nowrap; }
.bora-donut__list strong { color: var(--_ink); font-weight: 500; }
.bora-donut__list em { grid-column: 2 / -1; height: 3px; border-radius: 3px; background: var(--_subtle); overflow: hidden; }
.bora-donut__list em i { display: block; height: 100%; border-radius: 3px; transform-origin: 0 50%; }
@keyframes bora-donut-in { from { opacity: 0; rotate: -230deg; scale: 0.86; } }
@keyframes bora-donut-word { from { opacity: 0; transform: translateY(5px); } }
@media (max-width: 520px) { .bora-donut { grid-template-columns: minmax(0, 1fr); } }
@media (pointer: coarse) { .bora-donut__list button { min-height: 44px; } }
`;
