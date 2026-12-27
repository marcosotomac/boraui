"use client";

import { useState, type KeyboardEvent } from "react";

export type BarChartProps = {
  /** What the bars measure, for example "Tokens per day". */
  label: string;
  /** One value for each bar, or several values, one for each series. */
  data: { label: string; value?: number; values?: number[] }[];
  /** The name of each series, in the order of the values. Up to six. */
  series?: string[];
  /** Puts the series on top of each other instead of side by side. */
  stacked?: boolean;
  /** Bars from left to right. Better when the names are long. */
  horizontal?: boolean;
  /** Longest first. The bars slide to their new place. */
  sorted?: boolean;
  /** Formats values in the axis and the tooltip. */
  format?: (value: number) => string;
  /** Plot height in pixels. */
  height?: number;
  className?: string;
};

/** Bars that grow, stack, lie down and change places without ever jumping. */
export function BarChart({ label, data, series, stacked = false, horizontal = false, sorted = false, format = (value) => new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(value), height = 180, className }: BarChartProps) {
  const rows = data.map((item) => { const values = (item.values ?? [item.value ?? 0]).map((value) => Math.max(0, value)); return { label: item.label, values, total: values.reduce((sum, value) => sum + value, 0) }; });
  const order = rows.map((_, i) => i);
  if (sorted) order.sort((a, b) => rows[b].total - rows[a].total);
  const { at, on, pick, onKeyDown } = usePick(rows.length, 1, horizontal ? 1 : 0);
  const many = Math.max(1, ...rows.map((row) => row.values.length));
  const top = niceMax(Math.max(0, ...rows.map((row) => (stacked ? row.total : Math.max(...row.values)))));
  const lane = 100 / Math.max(1, rows.length), every = horizontal ? 1 : Math.max(1, Math.ceil(rows.length / 7));
  const now = rows[order[at]];
  const middle = (at + 0.5) * lane, tall = now ? (Math.max(...(stacked ? [now.total] : now.values)) / top) * 100 : 0;
  const color = (s: number) => (many > 1 ? `var(--_c${s + 1})` : "var(--_chart)");
  return (
    <>
      <style href="bora-bar-chart" precedence="default">
        {css}
      </style>
      <figure className={className ? `bora-chart ${className}` : "bora-chart"} data-horizontal={horizontal || undefined}>
        {!rows.length ? (
          <p style={{ height }}>No data for this period.</p>
        ) : (
          <>
            {series && <figcaption><b>{label}</b><ul className="bora-chart__legend">{series.map((name, s) => <li key={name}><i style={{ background: color(s) }} />{name}</li>)}</ul></figcaption>}
            <div className="bora-chart__frame">
              <div className="bora-chart__plot" style={{ height }} role="group" aria-label={`${label}. Use the arrow keys to read each bar.`} tabIndex={0} onKeyDown={onKeyDown} onBlur={() => pick()} onPointerLeave={() => pick()}>
                {[0, 0.5, 1].map((step) => <div key={step} className="bora-chart__line" style={horizontal ? { left: `${step * 100}%` } : { bottom: `${step * 100}%` }} aria-hidden="true"><span>{format(top * step)}</span></div>)}
                {rows.map((row, r) => {
                  const place = order.indexOf(r);
                  let sum = 0;
                  return (
                    <div key={`${row.label}${r}`} className="bora-chart__lane" aria-hidden="true" data-off={(on && place !== at) || undefined} style={horizontal ? { top: `${place * lane}%`, height: `${lane}%` } : { left: `${place * lane}%`, width: `${lane}%` }} onPointerEnter={() => pick(place)} onPointerDown={() => pick(place)}>
                      <div>{row.values.map((value, s) => {
                        const start = stacked ? (sum / top) * 100 : 0, size = (value / top) * 100, thick = stacked ? 100 : 100 / many, side = stacked ? 0 : s * thick;
                        sum += value;
                        const gap = stacked && s > 0 ? "2px" : "0px";
                        return <i key={s} data-end={!stacked || s === many - 1 || undefined} style={horizontal ? { left: `calc(${start}% + ${gap})`, width: `calc(${size}% - ${gap})`, top: `${side}%`, height: `${thick}%`, background: color(s), animationDelay: `${place * 45 + s * 30}ms` } : { bottom: `calc(${start}% + ${gap})`, height: `calc(${size}% - ${gap})`, left: `${side}%`, width: `${thick}%`, background: color(s), animationDelay: `${place * 45 + s * 30}ms` }} />;
                      })}</div>
                    </div>
                  );
                })}
                <div className="bora-chart__tip" data-on={on} aria-hidden="true" style={horizontal ? { top: `${middle}%`, left: `${Math.min(58, tall)}%`, translate: `12px ${-middle}%` } : { left: `${middle}%`, top: `${100 - tall}%`, translate: `${-middle}% calc(-100% - 8px)` }}>
                  <b>{now.label}</b>
                  {series ? now.values.map((value, s) => <span key={s}><i style={{ background: color(s) }} />{series[s]}<strong>{format(value)}</strong></span>) : <span>{format(now.total)}</span>}
                </div>
              </div>
              <div className="bora-chart__labels" aria-hidden="true">
                {rows.map((row, r) => { const place = order.indexOf(r); return place % every === 0 ? <span key={`${row.label}${r}`} style={horizontal ? { top: `${(place + 0.5) * lane}%` } : { left: `${(place + 0.5) * lane}%`, maxWidth: `calc(${lane * every}% - 6px)` }}>{row.label}</span> : null; })}
              </div>
            </div>
            <span className="bora-chart__sr" role="status">{on ? `${now.label}: ${series ? now.values.map((value, s) => `${series[s]} ${format(value)}`).join(", ") : format(now.total)}` : ""}</span>
            <div className="bora-chart__sr">
              <table>
                <caption>{label}</caption>
                {series && <thead><tr><th scope="col">Name</th>{series.map((name) => <th key={name} scope="col">{name}</th>)}</tr></thead>}
                <tbody>{order.map((r) => <tr key={r}><th scope="row">{rows[r].label}</th>{rows[r].values.map((value, s) => <td key={s}>{format(value)}</td>)}</tr>)}</tbody>
              </table>
            </div>
          </>
        )}
      </figure>
    </>
  );
}

/** Rounds the top of the axis up to a round number, such as 1.2, 2.5 or 6 times a power of ten. */
function niceMax(value: number) {
  if (value <= 0) return 1;
  const power = 10 ** Math.floor(Math.log10(value));
  return [1, 1.2, 1.6, 2, 2.4, 3, 4, 5, 6, 8, 10].find((step) => step * power >= value * 0.9999)! * power;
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
.bora-chart {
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
:where(.dark, [data-theme="dark"]) .bora-chart {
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
.bora-chart { --_c1: var(--bora-c1, #257de0); --_c2: var(--bora-c2, #c27d16); --_c3: var(--bora-c3, #0b9080); --_c4: var(--bora-c4, #c0452b); --_c5: var(--bora-c5, #7a62c0); --_c6: var(--bora-c6, #5a8f2c); position: relative; box-sizing: border-box; width: 100%; min-width: 0; margin: 0; color: var(--_muted); font-size: 12px; line-height: 17px; font-variant-numeric: tabular-nums; text-align: start; }
:where(.dark, [data-theme="dark"]) .bora-chart { --_c1: var(--bora-c1, #338ced); --_c2: var(--bora-c2, #c98a2b); --_c3: var(--bora-c3, #1f9c8d); --_c4: var(--bora-c4, #d65a40); --_c5: var(--bora-c5, #8f7fd0); --_c6: var(--bora-c6, #5b9f3a); }
.bora-chart figcaption { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 18px; margin-bottom: 16px; font-size: 13px; line-height: 19px; }
.bora-chart figcaption b, .bora-chart__tip b { color: var(--_ink); font-weight: 550; }
.bora-chart__legend { display: flex; flex-wrap: wrap; gap: 4px 16px; margin: 0; padding: 0; list-style: none; }
.bora-chart__legend li { display: flex; align-items: center; gap: 7px; margin: 0; }
.bora-chart__legend i { width: 8px; height: 8px; border-radius: 3px 1px 3px 1px; }
.bora-chart__plot { position: relative; border-radius: 6px; touch-action: pan-y; user-select: none; -webkit-user-select: none; }
.bora-chart__plot:focus-visible { outline: 2px solid var(--_focus); outline-offset: 6px; }
.bora-chart__tip { position: absolute; z-index: 3; display: grid; gap: 2px; min-width: 112px; padding: 9px 13px; border-radius: 16px 6px 16px 6px; background: var(--_surface); box-shadow: var(--_shadow-float); white-space: nowrap; opacity: 0; pointer-events: none; transition: opacity 200ms, left 380ms var(--_ease), top 380ms var(--_ease), translate 380ms var(--_ease); }
.bora-chart__tip[data-on="true"] { opacity: 1; }
.bora-chart__tip > span { display: flex; align-items: center; gap: 7px; }
.bora-chart__tip > span > strong { margin-inline-start: auto; padding-inline-start: 14px; color: var(--_ink); font-weight: 500; }
.bora-chart__tip > span > i { width: 8px; height: 8px; border-radius: 3px 1px 3px 1px; }
.bora-chart__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@media (prefers-reduced-motion: reduce) { .bora-chart, .bora-chart * { animation: none !important; transition: none !important; } }
.bora-chart > p { display: grid; place-items: center; margin: 0; font-size: 13px; }
.bora-chart__frame { padding: 10px 0 25px 48px; }
.bora-chart[data-horizontal] .bora-chart__frame { padding: 0 14px 25px 108px; }
.bora-chart__line { position: absolute; inset-inline: 0; border-top: 1px solid var(--_edge); }
.bora-chart__line span { position: absolute; right: 100%; padding-inline-end: 12px; translate: 0 -50%; white-space: nowrap; }
.bora-chart[data-horizontal] .bora-chart__line { inset-inline: auto; inset-block: 0; border-top: 0; border-left: 1px solid var(--_edge); }
.bora-chart[data-horizontal] .bora-chart__line span { top: calc(100% + 8px); right: auto; padding: 0; translate: -50% 0; }
.bora-chart__lane { position: absolute; inset: 0; box-sizing: border-box; transition: left 820ms var(--_ease), top 820ms var(--_ease), opacity 260ms; }
.bora-chart__lane[data-off] { opacity: 0.45; }
.bora-chart__lane i { position: absolute; box-sizing: border-box; border: 0 solid transparent; border-inline-width: 1px; background-clip: padding-box !important; transform-origin: 50% 100%; transition: left 820ms var(--_ease), top 820ms var(--_ease), bottom 820ms var(--_ease), width 820ms var(--_ease), height 820ms var(--_ease); animation: bora-chart-up 820ms var(--_ease) backwards; }
.bora-chart__lane i[data-end] { border-radius: 6px 6px 0 0; }
.bora-chart[data-horizontal] .bora-chart__lane i { border-inline-width: 0; border-block-width: 1px; transform-origin: 0 50%; animation-name: bora-chart-right; }
.bora-chart[data-horizontal] .bora-chart__lane i[data-end] { border-radius: 0 6px 6px 0; }
.bora-chart__lane > div { position: absolute; inset: 0 max(14%, (100% - 74px) / 2); }
.bora-chart[data-horizontal] .bora-chart__lane > div { inset: max(14%, (100% - 60px) / 2) 0; }
.bora-chart__labels { position: relative; height: 17px; margin-top: 9px; }
.bora-chart__labels span { position: absolute; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; translate: -50% 0; transition: left 820ms var(--_ease), top 820ms var(--_ease); }
.bora-chart[data-horizontal] .bora-chart__frame { position: relative; }
.bora-chart[data-horizontal] .bora-chart__labels { position: absolute; inset: 0 auto 25px 0; width: 96px; height: auto; margin: 0; }
.bora-chart[data-horizontal] .bora-chart__labels span { right: 0; max-width: 100%; translate: 0 -50%; }
@keyframes bora-chart-up { from { transform: scaleY(0); } }
@keyframes bora-chart-right { from { transform: scaleX(0); } }
@media (forced-colors: active) { .bora-chart__lane i { background: CanvasText !important; } }
`;
