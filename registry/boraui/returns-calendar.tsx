"use client";

import { useState, type KeyboardEvent, type ReactNode } from "react";

export type ReturnsCalendarProps = {
  /** Whose returns: "Apple, monthly returns". */
  label: string;
  /** Oldest first. Twelve months each, in percent, and null for the ones that haven't happened. */
  years: { year: number; months: (number | null)[] }[];
  mark?: ReactNode;
  className?: string;
};

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const sign = (value: number, digits = 1) => `${value > 0 ? "+" : value < 0 ? "−" : ""}${Math.abs(value).toFixed(digits)}%`;
const compound = (months: (number | null)[]) => (months.reduce<number>((all, month) => all * (1 + (month ?? 0) / 100), 1) - 1) * 100;

/** Good and bad months, year after year. The stronger the month, the stronger the color, and the year adds them up as money does. */
export function ReturnsCalendar({ label, years, mark, className }: ReturnsCalendarProps) {
  const { at, on, pick, onKeyDown } = usePick(years.length * 12, 1, 12);
  const row = Math.floor(at / 12), col = at % 12, now = years[row]?.months[col];
  const most = Math.max(1, ...years.flatMap((item) => item.months.map((month) => Math.abs(month ?? 0))));
  if (!years.length) return <p className={className}>No returns yet.</p>;
  const soFar = compound(years[row].months.slice(0, col + 1));
  return (
    <>
      <style href="bora-returns-calendar" precedence="default">
        {css}
      </style>
      <figure className={className ? `bora-returns ${className}` : "bora-returns"}>
        <figcaption><span className="bora-returns__name">{mark}<b>{label}</b></span></figcaption>
        <div className="bora-returns__plot" role="group" tabIndex={0} aria-label={`${label}. Use the arrow keys to read each month.`} onKeyDown={onKeyDown} onBlur={() => pick()} onPointerLeave={() => pick()}>
          <div className="bora-returns__grid" aria-hidden="true">
            <span />{MONTHS.map((month, i) => <span key={month} data-on={(on && i === col) || undefined}>{month[0]}</span>)}<span>Year</span>
            {years.map((item, y) => {
              const whole = compound(item.months);
              return [
                <span key={item.year} data-on={(on && y === row) || undefined}>{item.year}</span>,
                ...MONTHS.map((_, m) => {
                  const value = item.months[m] ?? null, i = y * 12 + m;
                  return (
                    <i key={`${item.year} ${m}`} data-none={value === null || undefined} data-off={(on && y !== row && m !== col) || undefined} data-on={(on && i === at) || undefined} onPointerEnter={() => pick(i)} onPointerDown={() => pick(i)}
                      style={value === null ? undefined : { background: `color-mix(in oklab, ${value >= 0 ? "var(--_c3)" : "var(--_c4)"} ${Math.round(12 + (Math.abs(value) / most) * 72)}%, var(--_surface))`, animationDelay: `${(y + m) * 26}ms` }}>
                      {value !== null && <b>{Math.abs(value) < 0.5 ? "0" : `${value < 0 ? "−" : ""}${Math.abs(value).toFixed(0)}`}</b>}
                    </i>
                  );
                }),
                <strong key={`${item.year} all`} data-up={whole >= 0}>{sign(whole)}</strong>,
              ];
            })}
          </div>
          <span className="bora-returns__tip" data-on={on} aria-hidden="true" style={{ left: `${8 + (col / 11) * 78}%`, top: `${((row + 1) / (years.length + 1)) * 100}%`, translate: `${-(col / 11) * 100}% calc(-100% - 8px)` }}>
            <b>{MONTHS[col]} {years[row].year}</b><span>Month<strong>{now === null || now === undefined ? "Not yet" : sign(now)}</strong></span>{now !== null && now !== undefined && <span>Year so far<strong>{sign(soFar)}</strong></span>}
          </span>
        </div>
        <span className="bora-returns__sr" role="status">{on ? `${MONTHS[col]} ${years[row].year}: ${now === null || now === undefined ? "not yet" : `${sign(now)}, year so far ${sign(soFar)}`}` : ""}</span>
        <div className="bora-returns__sr"><table><caption>{label}</caption><thead><tr><th scope="col">Year</th>{MONTHS.map((month) => <th key={month} scope="col">{month}</th>)}<th scope="col">Whole year</th></tr></thead><tbody>{years.map((item) => <tr key={item.year}><th scope="row">{item.year}</th>{MONTHS.map((_, m) => <td key={m}>{item.months[m] == null ? "" : sign(item.months[m]!)}</td>)}<td>{sign(compound(item.months))}</td></tr>)}</tbody></table></div>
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
.bora-returns {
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
:where(.dark, [data-theme="dark"]) .bora-returns {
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
.bora-returns { --_c1: var(--bora-c1, #257de0); --_c2: var(--bora-c2, #c27d16); --_c3: var(--bora-c3, #0b9080); --_c4: var(--bora-c4, #c0452b); --_c5: var(--bora-c5, #7a62c0); --_c6: var(--bora-c6, #5a8f2c); position: relative; box-sizing: border-box; width: 100%; min-width: 0; margin: 0; color: var(--_muted); font-size: 12px; line-height: 17px; font-variant-numeric: tabular-nums; text-align: start; }
:where(.dark, [data-theme="dark"]) .bora-returns { --_c1: var(--bora-c1, #338ced); --_c2: var(--bora-c2, #c98a2b); --_c3: var(--bora-c3, #1f9c8d); --_c4: var(--bora-c4, #d65a40); --_c5: var(--bora-c5, #8f7fd0); --_c6: var(--bora-c6, #5b9f3a); }
.bora-returns figcaption { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 18px; margin-bottom: 16px; font-size: 13px; line-height: 19px; }
.bora-returns figcaption b, .bora-returns__tip b { color: var(--_ink); font-weight: 550; }
.bora-returns__legend { display: flex; flex-wrap: wrap; gap: 4px 16px; margin: 0; padding: 0; list-style: none; }
.bora-returns__legend li { display: flex; align-items: center; gap: 7px; margin: 0; }
.bora-returns__legend i { width: 8px; height: 8px; border-radius: 3px 1px 3px 1px; }
.bora-returns__plot { position: relative; border-radius: 6px; touch-action: pan-y; user-select: none; -webkit-user-select: none; }
.bora-returns__plot:focus-visible { outline: 2px solid var(--_focus); outline-offset: 6px; }
.bora-returns__tip { position: absolute; z-index: 3; display: grid; gap: 2px; min-width: 112px; padding: 9px 13px; border-radius: 16px 6px 16px 6px; background: var(--_surface); box-shadow: var(--_shadow-float); white-space: nowrap; opacity: 0; pointer-events: none; transition: opacity 200ms, left 380ms var(--_ease), top 380ms var(--_ease), translate 380ms var(--_ease); }
.bora-returns__tip[data-on="true"] { opacity: 1; }
.bora-returns__tip > span { display: flex; align-items: center; gap: 7px; }
.bora-returns__tip > span > strong { margin-inline-start: auto; padding-inline-start: 14px; color: var(--_ink); font-weight: 500; }
.bora-returns__tip > span > i { width: 8px; height: 8px; border-radius: 3px 1px 3px 1px; }
.bora-returns__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@media (prefers-reduced-motion: reduce) { .bora-returns, .bora-returns * { animation: none !important; transition: none !important; } }
.bora-returns { container-type: inline-size; }
.bora-returns__name { display: flex; align-items: center; gap: 9px; }
.bora-returns__grid { display: grid; grid-template-columns: 42px repeat(12, minmax(0, 1fr)) 62px; gap: 3px; align-items: center; }
.bora-returns__grid > span { text-align: center; transition: color 260ms; }
.bora-returns__grid > span:nth-child(14n + 1) { text-align: start; }
.bora-returns__grid > span:nth-child(14) { text-align: end; }
.bora-returns__grid > span[data-on] { color: var(--_ink); }
.bora-returns__grid i { display: grid; place-items: center; aspect-ratio: 1; border-radius: 9px 3px 9px 3px; color: var(--_ink); font-style: normal; transition: opacity 280ms, scale 420ms var(--_ease), background-color 620ms; animation: bora-returns-in 620ms var(--_ease) backwards; }
.bora-returns__grid i[data-none] { box-shadow: inset 0 0 0 1px var(--_edge); }
.bora-returns__grid i[data-off] { opacity: 0.32; }
.bora-returns__grid i[data-on] { scale: 1.12; }
.bora-returns__grid i b { font-weight: 450; }
.bora-returns__grid strong { font-weight: 500; text-align: end; }
.bora-returns__grid strong[data-up="true"] { color: var(--_success); }
.bora-returns__grid strong[data-up="false"] { color: var(--_danger); }
@container (max-width: 520px) { .bora-returns__grid { grid-template-columns: 32px repeat(12, minmax(0, 1fr)) 48px; gap: 2px; font-size: 11px; } .bora-returns__grid i { border-radius: 5px 2px 5px 2px; } .bora-returns__grid i b { display: none; } }
@keyframes bora-returns-in { from { opacity: 0; scale: 0.5; } }
`;
