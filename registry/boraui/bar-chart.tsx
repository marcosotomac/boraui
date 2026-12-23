"use client";

import { useState, type KeyboardEvent } from "react";

export type BarChartProps = {
  /** What the bars measure, for example "Tokens per day". */
  label: string;
  data: { label: string; value: number }[];
  /** Formats values in the axis and the tooltip. */
  format?: (value: number) => string;
  /** Plot height in pixels. */
  height?: number;
  className?: string;
};

export function BarChart({ label, data, format = (value) => new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(value), height = 180, className }: BarChartProps) {
  const [active, setActive] = useState<number | null>(null);
  const top = niceMax(Math.max(0, ...data.map((item) => item.value)));
  const every = Math.max(1, Math.ceil(data.length / 7));
  const current = active === null ? undefined : data[active];

  function onKeyDown(event: KeyboardEvent) {
    const last = data.length - 1;
    const next = { ArrowRight: Math.min(last, (active ?? -1) + 1), ArrowLeft: Math.max(0, (active ?? data.length) - 1), Home: 0, End: last }[event.key];
    if (event.key === "Escape") setActive(null);
    if (next === undefined) return;
    event.preventDefault();
    setActive(next);
  }

  return (
    <>
      <style href="bora-bar-chart" precedence="default">
        {css}
      </style>
      <figure className={className ? `bora-chart ${className}` : "bora-chart"}>
        {data.length === 0 ? (
          <p style={{ height }}>No data for this period.</p>
        ) : (
          <>
            <div className="bora-chart__plot" style={{ height }} role="group" aria-label={`${label}. Use the arrow keys to read each bar.`} tabIndex={0} onKeyDown={onKeyDown} onBlur={() => setActive(null)} onPointerLeave={() => setActive(null)}>
              {[1, 0.5, 0].map((step) => (
                <div key={step} className="bora-chart__line" style={{ bottom: `${step * 100}%` }} aria-hidden="true"><span>{format(top * step)}</span></div>
              ))}
              <div className="bora-chart__bars" aria-hidden="true">
                {data.map((item, index) => (
                  <div key={index} data-active={index === active || undefined} onPointerEnter={() => setActive(index)} onPointerDown={() => setActive(index)}>
                    <i style={{ height: `${(Math.max(0, item.value) / top) * 100}%` }} />
                  </div>
                ))}
              </div>
              {current && active !== null && (
                <div className="bora-chart__tip" aria-hidden="true" style={{ left: `${((active + 0.5) / data.length) * 100}%`, bottom: `${(Math.max(0, current.value) / top) * 100}%`, translate: `${active < data.length * 0.15 ? "-10%" : active > data.length * 0.85 ? "-90%" : "-50%"} -8px` }}>
                  <strong>{format(current.value)}</strong> {current.label}
                </div>
              )}
            </div>
            <div className="bora-chart__labels" aria-hidden="true">
              {data.map((item, index) => <span key={index}>{index % every === 0 ? <span>{item.label}</span> : null}</span>)}
            </div>
            <span className="bora-chart__sr" role="status">{current ? `${current.label}: ${format(current.value)}` : ""}</span>
            <div className="bora-chart__sr">
              <table>
                <caption>{label}</caption>
                <tbody>{data.map((item, index) => <tr key={index}><th scope="row">{item.label}</th><td>{format(item.value)}</td></tr>)}</tbody>
              </table>
            </div>
          </>
        )}
      </figure>
    </>
  );
}

/** Rounds the top of the axis up to 1, 2, 4, 5 or 10 times a power of ten. */
function niceMax(max: number) {
  if (!(max > 0)) return 1;
  const power = 10 ** Math.floor(Math.log10(max));
  return ([1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((step) => step * power >= max) ?? 10) * power;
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
.bora-chart { position: relative; width: 100%; min-width: 0; margin: 0; color: var(--_muted); font-size: 12px; font-variant-numeric: tabular-nums; line-height: 16px; }
.bora-chart > p { display: grid; place-items: center; margin: 0; font-size: 13px; }
.bora-chart__plot { position: relative; margin: 10px 0 0 44px; border-radius: 4px; }
.bora-chart__plot:focus-visible { outline: 2px solid var(--_focus); outline-offset: 6px; }
.bora-chart__line { position: absolute; inset-inline: 0; border-top: 1px solid var(--_edge); }
.bora-chart__line span { position: absolute; right: 100%; padding-inline-end: 8px; translate: 0 -50%; white-space: nowrap; }
.bora-chart__bars { position: absolute; inset: 0; display: flex; }
.bora-chart__bars > div { display: flex; flex: 1; align-items: flex-end; justify-content: center; min-width: 0; padding-inline: 1px; }
.bora-chart__bars i { width: 100%; max-width: 24px; border-radius: 4px 4px 0 0; background: var(--_chart); transition: height 360ms var(--_ease), opacity 120ms; }
.bora-chart__bars:has([data-active]) > div:not([data-active]) i { opacity: 0.45; }
.bora-chart__tip { position: absolute; z-index: 1; padding: 6px 10px; border-radius: 8px; background: var(--_surface); box-shadow: var(--_shadow-float); white-space: nowrap; pointer-events: none; }
.bora-chart__tip strong { color: var(--_ink); font-weight: 550; }
.bora-chart__labels { display: flex; margin: 8px 0 0 44px; }
.bora-chart__labels > span { display: flex; flex: 1; justify-content: center; min-width: 0; height: 16px; white-space: nowrap; }
.bora-chart__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@media (forced-colors: active) { .bora-chart__bars i { background: CanvasText; } }
@media (prefers-reduced-motion: reduce) { .bora-chart__bars i { transition: none; } }
`;
