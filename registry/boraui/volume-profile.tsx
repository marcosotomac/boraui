"use client";

import { useState, type KeyboardEvent, type ReactNode } from "react";

export type VolumeProfileProps = {
  /** What is traded and when: "BTC / USD, today". */
  label: string;
  /** Price bands of the same size, from low to high, with what was traded in each. */
  levels: { from: number; to: number; volume: number }[];
  /** The unit of the volume: "BTC". */
  unit?: string;
  /** How much of the volume counts as the fair area, from 0 to 1. */
  area?: number;
  mark?: ReactNode;
  actions?: ReactNode;
  format?: (price: number) => string;
  /** Plot height in pixels. */
  height?: number;
  className?: string;
};

/** At which prices people agreed. The longest bar is where most of it happened, and the lit ones hold most of the day. */
export function VolumeProfile({ label, levels, unit = "", area = 0.7, mark, actions, format = (price) => `$${price.toLocaleString("en-US")}`, height = 340, className }: VolumeProfileProps) {
  const rows = [...levels].reverse();
  const { at, on, pick, onKeyDown } = usePick(rows.length, 1, 1);
  if (!rows.length) return <p className={className}>No volume yet.</p>;
  const total = rows.reduce((sum, row) => sum + row.volume, 0) || 1, most = Math.max(...rows.map((row) => row.volume)) || 1;
  const top = rows.findIndex((row) => row.volume === most);
  // The fair area grows from the longest bar towards the busier neighbor
  let high = top, low = top, held = rows[top].volume;
  while (held / total < area && (high > 0 || low < rows.length - 1)) {
    const above = rows[high - 1]?.volume ?? -1, below = rows[low + 1]?.volume ?? -1;
    if (above >= below) held += rows[--high].volume; else held += rows[++low].volume;
  }
  const now = rows[at], every = Math.max(1, Math.ceil(rows.length / 6));
  const count = (value: number) => `${Math.round(value).toLocaleString("en-US")}${unit && ` ${unit}`}`;
  return (
    <>
      <style href="bora-volume-profile" precedence="default">
        {css}
      </style>
      <figure className={className ? `bora-profile ${className}` : "bora-profile"}>
        <figcaption><span className="bora-profile__name">{mark}<b>{label}</b></span>{actions}</figcaption>
        <div className="bora-profile__frame">
          <div className="bora-profile__prices" aria-hidden="true">{rows.map((row, i) => (i % every === 0 ? <span key={i} style={{ top: `${((i + 0.5) / rows.length) * 100}%` }}>{format(row.from)}</span> : null))}</div>
          <div className="bora-profile__plot" style={{ height }} role="group" tabIndex={0} aria-label={`${label}. Use the arrow keys to read each price.`} onKeyDown={onKeyDown} onBlur={() => pick()} onPointerLeave={() => pick()}>
            <span className="bora-profile__area" aria-hidden="true" style={{ top: `${(high / rows.length) * 100}%`, height: `${((low - high + 1) / rows.length) * 100}%` }} />
            {rows.map((row, i) => <div key={i} className="bora-profile__row" aria-hidden="true" data-kind={i === top ? "top" : i >= high && i <= low ? "area" : "out"} data-off={(on && i !== at) || undefined} onPointerEnter={() => pick(i)} onPointerDown={() => pick(i)}><i style={{ transform: `scaleX(${row.volume / most})`, animationDelay: `${Math.abs(i - top) * 24}ms` }} /></div>)}
            <span className="bora-profile__tip" data-on={on} aria-hidden="true" style={{ top: `${((at + 0.5) / rows.length) * 100}%`, left: `${Math.min(56, (now.volume / most) * 100)}%`, translate: `14px ${-(at / rows.length) * 100}%` }}>
              <b>{format(now.from)} to {format(now.to)}</b><span>Volume<strong>{count(now.volume)}</strong></span><span>Share<strong>{((now.volume / total) * 100).toFixed(1)}%</strong></span>
            </span>
          </div>
        </div>
        <dl>
          <div><dt>Total</dt><dd>{count(total)}</dd></div>
          <div><dt><i data-kind="top" />Most traded</dt><dd>{format((rows[top].from + rows[top].to) / 2)}</dd></div>
          <div><dt><i data-kind="area" />Fair area, {((held / total) * 100).toFixed(0)}%</dt><dd>{format(rows[low].from)} to {format(rows[high].to)}</dd></div>
        </dl>
        <span className="bora-profile__sr" role="status">{on ? `${format(now.from)} to ${format(now.to)}: ${count(now.volume)}, ${((now.volume / total) * 100).toFixed(1)}%` : ""}</span>
        <div className="bora-profile__sr"><table><caption>{label}</caption><tbody>{rows.map((row, i) => <tr key={i}><th scope="row">{format(row.from)} to {format(row.to)}</th><td>{count(row.volume)}</td></tr>)}</tbody></table></div>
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

const css = `
.bora-profile {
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
:where(.dark, [data-theme="dark"]) .bora-profile {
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
.bora-profile { --_c1: var(--bora-c1, #257de0); --_c2: var(--bora-c2, #c27d16); --_c3: var(--bora-c3, #0b9080); --_c4: var(--bora-c4, #c0452b); --_c5: var(--bora-c5, #7a62c0); --_c6: var(--bora-c6, #5a8f2c); position: relative; box-sizing: border-box; width: 100%; min-width: 0; margin: 0; color: var(--_muted); font-size: 12px; line-height: 17px; font-variant-numeric: tabular-nums; text-align: start; }
:where(.dark, [data-theme="dark"]) .bora-profile { --_c1: var(--bora-c1, #338ced); --_c2: var(--bora-c2, #c98a2b); --_c3: var(--bora-c3, #1f9c8d); --_c4: var(--bora-c4, #d65a40); --_c5: var(--bora-c5, #8f7fd0); --_c6: var(--bora-c6, #5b9f3a); }
.bora-profile figcaption { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 18px; margin-bottom: 16px; font-size: 13px; line-height: 19px; }
.bora-profile figcaption b, .bora-profile__tip b { color: var(--_ink); font-weight: 550; }
.bora-profile__legend { display: flex; flex-wrap: wrap; gap: 4px 16px; margin: 0; padding: 0; list-style: none; }
.bora-profile__legend li { display: flex; align-items: center; gap: 7px; margin: 0; }
.bora-profile__legend i { width: 8px; height: 8px; border-radius: 3px 1px 3px 1px; }
.bora-profile__plot { position: relative; border-radius: 6px; touch-action: pan-y; user-select: none; -webkit-user-select: none; }
.bora-profile__plot:focus-visible { outline: 2px solid var(--_focus); outline-offset: 6px; }
.bora-profile__tip { position: absolute; z-index: 3; display: grid; gap: 2px; min-width: 112px; padding: 9px 13px; border-radius: 16px 6px 16px 6px; background: var(--_surface); box-shadow: var(--_shadow-float); white-space: nowrap; opacity: 0; pointer-events: none; transition: opacity 200ms, left 380ms var(--_ease), top 380ms var(--_ease), translate 380ms var(--_ease); }
.bora-profile__tip[data-on="true"] { opacity: 1; }
.bora-profile__tip > span { display: flex; align-items: center; gap: 7px; }
.bora-profile__tip > span > strong { margin-inline-start: auto; padding-inline-start: 14px; color: var(--_ink); font-weight: 500; }
.bora-profile__tip > span > i { width: 8px; height: 8px; border-radius: 3px 1px 3px 1px; }
.bora-profile__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@media (prefers-reduced-motion: reduce) { .bora-profile, .bora-profile * { animation: none !important; transition: none !important; } }
.bora-profile__name { display: flex; align-items: center; gap: 9px; }
.bora-profile__frame { display: grid; grid-template-columns: 62px minmax(0, 1fr); }
.bora-profile__prices { position: relative; }
.bora-profile__prices span { position: absolute; translate: 0 -50%; }
.bora-profile__plot { display: grid; }
.bora-profile__area { position: absolute; inset-inline: -6px; border-radius: 9px 3px 9px 3px; background: var(--_subtle); transition: top 800ms var(--_ease), height 800ms var(--_ease); }
.bora-profile__row { position: relative; display: grid; align-items: center; transition: opacity 260ms; }
.bora-profile__row[data-off] { opacity: 0.45; }
.bora-profile__row i { height: calc(100% - 2px); border-radius: 0 5px 5px 0; background: color-mix(in oklab, var(--_c1) 34%, var(--_surface)); transform-origin: 0 50%; transition: transform 800ms var(--_ease), background-color 420ms; animation: bora-profile-in 900ms var(--_ease) backwards; }
.bora-profile__row[data-kind="area"] i { background: var(--_c1); }
.bora-profile__row[data-kind="top"] i { background: var(--_c2); }
.bora-profile dl { display: flex; flex-wrap: wrap; gap: 10px 34px; margin: 18px 0 0; }
.bora-profile dt { display: flex; align-items: center; gap: 7px; }
.bora-profile dt i { width: 8px; height: 8px; border-radius: 3px 1px 3px 1px; background: var(--_c1); }
.bora-profile dt i[data-kind="top"] { background: var(--_c2); }
.bora-profile dd { margin: 2px 0 0; color: var(--_ink); font-size: 14px; line-height: 20px; }
@keyframes bora-profile-in { from { transform: scaleX(0); } }
`;
