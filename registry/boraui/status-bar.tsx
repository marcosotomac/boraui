"use client";

import { useState, type KeyboardEvent, type ReactNode } from "react";

export type StatusPeriod = {
  /** When: "Aug 21". */
  label: string;
  state: "up" | "slow" | "down" | "none";
  /** What happened, in a few words. */
  note?: string;
};

export type StatusBarProps = {
  /** The service: "API". */
  name: string;
  /** Oldest first. The last one is now. */
  periods: StatusPeriod[];
  /** The logo of the service. */
  mark?: ReactNode;
  className?: string;
};

const WORDS = { up: "Working", slow: "Slow", down: "Down", none: "No data" };

/** How a service has been, day by day. The bars rise under the pointer like grass, and the bad days are already marked. */
export function StatusBar({ name, periods, mark, className }: StatusBarProps) {
  const { at, on, pick, onKeyDown } = usePick(periods.length);
  if (!periods.length) return null;
  const now = periods[at], today = periods[periods.length - 1], known = periods.filter((period) => period.state !== "none");
  const good = known.length ? (known.reduce((sum, period) => sum + { up: 1, slow: 0.9, down: 0, none: 0 }[period.state], 0) / known.length) * 100 : 0;
  const across = ((at + 0.5) / periods.length) * 100;
  return (
    <>
      <style href="bora-status-bar" precedence="default">
        {css}
      </style>
      <figure className={className ? `bora-uptime ${className}` : "bora-uptime"}>
        <figcaption><span className="bora-uptime__name">{mark}<b>{name}</b></span><span className="bora-uptime__now" data-state={today.state}><i aria-hidden="true" />{WORDS[today.state]}</span></figcaption>
        <div className="bora-uptime__plot" role="group" tabIndex={0} aria-label={`${name}, ${periods.length} periods. Use the arrow keys to read each one.`} onKeyDown={onKeyDown} onBlur={() => pick()} onPointerLeave={() => pick()}>
          {periods.map((period, i) => { const far = Math.abs(i - at); return <span key={`${period.label}${i}`} aria-hidden="true" onPointerEnter={() => pick(i)} onPointerDown={() => pick(i)}><i data-state={period.state} style={{ animationDelay: `${i * 13}ms`, transform: `scaleY(${on ? 1 + Math.max(0, 0.34 - far * 0.1) : 1})` }} /></span>; })}
          <span className="bora-uptime__tip" data-on={on} aria-hidden="true" style={{ left: `${across}%`, top: 0, translate: `${-across}% calc(-100% - 14px)` }}><b>{WORDS[now.state]}</b><span>{now.label}{now.note && `. ${now.note}`}</span></span>
        </div>
        <div className="bora-uptime__foot"><span>{periods[0].label}</span><span>{good.toFixed(1)}% good</span><span>{today.label}</span></div>
        <span className="bora-uptime__sr" role="status">{on ? `${now.label}: ${WORDS[now.state]}${now.note ? `. ${now.note}` : ""}` : ""}</span>
        <div className="bora-uptime__sr"><table><caption>{name}</caption><tbody>{periods.map((period, i) => <tr key={i}><th scope="row">{period.label}</th><td>{WORDS[period.state]}</td><td>{period.note}</td></tr>)}</tbody></table></div>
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
.bora-uptime {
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
:where(.dark, [data-theme="dark"]) .bora-uptime {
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
.bora-uptime { --_c1: var(--bora-c1, #257de0); --_c2: var(--bora-c2, #c27d16); --_c3: var(--bora-c3, #0b9080); --_c4: var(--bora-c4, #c0452b); --_c5: var(--bora-c5, #7a62c0); --_c6: var(--bora-c6, #5a8f2c); position: relative; box-sizing: border-box; width: 100%; min-width: 0; margin: 0; color: var(--_muted); font-size: 12px; line-height: 17px; font-variant-numeric: tabular-nums; text-align: start; }
:where(.dark, [data-theme="dark"]) .bora-uptime { --_c1: var(--bora-c1, #338ced); --_c2: var(--bora-c2, #c98a2b); --_c3: var(--bora-c3, #1f9c8d); --_c4: var(--bora-c4, #d65a40); --_c5: var(--bora-c5, #8f7fd0); --_c6: var(--bora-c6, #5b9f3a); }
.bora-uptime figcaption { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 18px; margin-bottom: 16px; font-size: 13px; line-height: 19px; }
.bora-uptime figcaption b, .bora-uptime__tip b { color: var(--_ink); font-weight: 550; }
.bora-uptime__legend { display: flex; flex-wrap: wrap; gap: 4px 16px; margin: 0; padding: 0; list-style: none; }
.bora-uptime__legend li { display: flex; align-items: center; gap: 7px; margin: 0; }
.bora-uptime__legend i { width: 8px; height: 8px; border-radius: 3px 1px 3px 1px; }
.bora-uptime__plot { position: relative; border-radius: 6px; touch-action: pan-y; user-select: none; -webkit-user-select: none; }
.bora-uptime__plot:focus-visible { outline: 2px solid var(--_focus); outline-offset: 6px; }
.bora-uptime__tip { position: absolute; z-index: 3; display: grid; gap: 2px; min-width: 112px; padding: 9px 13px; border-radius: 16px 6px 16px 6px; background: var(--_surface); box-shadow: var(--_shadow-float); white-space: nowrap; opacity: 0; pointer-events: none; transition: opacity 200ms, left 380ms var(--_ease), top 380ms var(--_ease), translate 380ms var(--_ease); }
.bora-uptime__tip[data-on="true"] { opacity: 1; }
.bora-uptime__tip > span { display: flex; align-items: center; gap: 7px; }
.bora-uptime__tip > span > strong { margin-inline-start: auto; padding-inline-start: 14px; color: var(--_ink); font-weight: 500; }
.bora-uptime__tip > span > i { width: 8px; height: 8px; border-radius: 3px 1px 3px 1px; }
.bora-uptime__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@media (prefers-reduced-motion: reduce) { .bora-uptime, .bora-uptime * { animation: none !important; transition: none !important; } }
.bora-uptime__name, .bora-uptime__now { display: flex; align-items: center; gap: 9px; }
.bora-uptime figcaption { margin-bottom: 12px; font-size: 14px; }
.bora-uptime__now i { width: 9px; height: 9px; border-radius: 50%; background: var(--_c3); }
.bora-uptime__now[data-state="slow"] i { background: var(--_c2); border-radius: 2px; }
.bora-uptime__now[data-state="down"] i { background: var(--_c4); border-radius: 1px; rotate: 45deg; }
.bora-uptime__now[data-state="none"] i { background: var(--_line); }
.bora-uptime__plot { display: flex; height: 34px; }
.bora-uptime__plot > span:not(.bora-uptime__tip) { display: grid; align-items: end; flex: 1; min-width: 0; padding-inline: min(1.5px, 12%); }
.bora-uptime__plot > span > i { height: 100%; border-radius: 5px; background: var(--_c3); transform-origin: 50% 100%; transition: transform 420ms var(--_ease), background-color 420ms; animation: bora-uptime-in 640ms var(--_ease) backwards; }
.bora-uptime__plot i[data-state="slow"] { background: linear-gradient(transparent 32%, var(--_c2) 32%); border-radius: 0 0 5px 5px; }
.bora-uptime__plot i[data-state="down"] { background: linear-gradient(transparent 64%, var(--_c4) 64%); border-radius: 0 0 5px 5px; }
.bora-uptime__plot i[data-state="none"] { background: var(--_subtle); }
.bora-uptime__foot { display: flex; justify-content: space-between; gap: 12px; margin-top: 9px; }
.bora-uptime .bora-uptime__tip { white-space: normal; width: max-content; max-width: 240px; }
@keyframes bora-uptime-in { from { transform: scaleY(0); } }
@media (max-width: 520px) { .bora-uptime__plot > span:not(.bora-uptime__tip) { padding-inline: 0.75px; } }
`;
