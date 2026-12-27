"use client";

import { useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

export type HeatCalendarProps = {
  /** What is counted: "Runs per day". */
  label: string;
  /** One for each day, oldest first, without gaps. Dates as YYYY-MM-DD. */
  days: { date: string; value: number }[];
  /** What one is called and what many are called: ["run", "runs"]. */
  unit?: [one: string, many: string];
  /** Called when people drag over a few days, and with null when they let go of them. */
  onRange?: (range: { from: string; to: string; total: number } | null) => void;
  actions?: ReactNode;
  className?: string;
};

const say = (date: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-US", { ...options, timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));

/** A season of days at a glance. Drag over a stretch and it tells you what it adds up to. */
export function HeatCalendar({ label, days, unit = ["time", "times"], onRange, actions, className }: HeatCalendarProps) {
  const { at, on, pick, onKeyDown } = usePick(days.length, 7, 1);
  const [range, setRange] = useState<[number, number] | null>(null);
  const [pulling, setPulling] = useState(false);
  if (!days.length) return <p className={className}>Nothing yet.</p>;
  const lead = new Date(`${days[0].date}T00:00:00Z`).getUTCDay(), weeks = Math.ceil((lead + days.length) / 7);
  const most = Math.max(1, ...days.map((day) => day.value)), level = (value: number) => (value <= 0 ? 0 : Math.max(1, Math.ceil((value / most) * 4)));
  const [from, to] = range ? [Math.min(...range), Math.max(...range)] : [0, days.length - 1];
  const total = days.slice(from, to + 1).reduce((sum, day) => sum + day.value, 0);
  const count = (value: number) => `${value.toLocaleString("en-US")} ${value === 1 ? unit[0] : unit[1]}`;
  const day = days[at], col = Math.floor((lead + at) / 7), row = (lead + at) % 7, across = ((col + 0.5) / weeks) * 100;
  const spot = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const i = Math.min(weeks - 1, Math.max(0, Math.floor(((event.clientX - box.left) / box.width) * weeks))) * 7 + Math.min(6, Math.max(0, Math.floor(((event.clientY - box.top) / box.height) * 7))) - lead;
    return Math.min(days.length - 1, Math.max(0, i));
  };
  const tell = (next: [number, number] | null) => { if (!next) return onRange?.(null); const [a, b] = [Math.min(...next), Math.max(...next)]; onRange?.({ from: days[a].date, to: days[b].date, total: days.slice(a, b + 1).reduce((sum, item) => sum + item.value, 0) }); };
  const end = () => { if (!pulling) return; setPulling(false); const kept = range && range[0] !== range[1] ? range : null; setRange(kept); tell(kept); };
  function keys(event: KeyboardEvent) {
    const before = at;
    if (event.key === "Escape") { setRange(null); tell(null); }
    onKeyDown(event);
    const by = { ArrowRight: 7, ArrowLeft: -7, ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (!by) return;
    const next = on ? Math.min(days.length - 1, Math.max(0, before + by)) : before;
    if (event.shiftKey) { const stretch: [number, number] = [range?.[0] ?? before, next]; setRange(stretch); tell(stretch); }
  }
  const heads = Array.from({ length: weeks }, (_, w) => days[Math.max(0, w * 7 - lead)].date).map((date, w, all) => (w === 0 || date.slice(0, 7) !== all[w - 1].slice(0, 7) ? say(date, { month: "short" }) : ""));
  return (
    <>
      <style href="bora-heat-calendar" precedence="default">
        {css}
      </style>
      <figure className={className ? `bora-heat ${className}` : "bora-heat"} style={{ maxWidth: weeks * 40 }}>
        <figcaption><b>{label}</b>{actions}</figcaption>
        <div className="bora-heat__months" aria-hidden="true">{heads.map((name, w) => (name && (w > 1 || heads[2] === "") && !(w === 0 && heads[1]) ? <span key={w} style={{ left: `${(w / weeks) * 100}%` }}>{name}</span> : null))}</div>
        <div className="bora-heat__plot" role="group" tabIndex={0} aria-label={`${label}. Use the arrow keys to read each day, with Shift to add up a stretch.`} style={{ aspectRatio: `${weeks} / 7` }} onKeyDown={keys} onBlur={() => pick()}
          onPointerDown={(event) => { const i = spot(event); pick(i); setPulling(true); setRange([i, i]); event.currentTarget.setPointerCapture(event.pointerId); }}
          onPointerMove={(event) => { const i = spot(event); if (!on || i !== at) pick(i); if (pulling) setRange((old) => (old ? [old[0], i] : old)); }}
          onPointerUp={end} onPointerCancel={end} onPointerLeave={() => { if (!pulling) pick(); }}>
          {days.map((item, i) => <i key={item.date} aria-hidden="true" data-level={level(item.value)} data-off={(range && (i < from || i > to)) || undefined} data-on={(on && i === at) || undefined} style={{ gridColumn: Math.floor((lead + i) / 7) + 1, gridRow: ((lead + i) % 7) + 1, animationDelay: `${Math.floor((lead + i) / 7) * 22 + ((lead + i) % 7) * 14}ms` }} />)}
          <span className="bora-heat__tip" data-on={on && !pulling} aria-hidden="true" style={{ left: `${across}%`, top: `${(row / 7) * 100}%`, translate: `${-across}% calc(-100% - 8px)` }}><b>{count(day.value)}</b><span>{say(day.date, { weekday: "short", month: "short", day: "numeric" })}</span></span>
        </div>
        <div className="bora-heat__foot">
          <span role="status"><b>{count(total)}</b> {say(days[from].date, { month: "short", day: "numeric" })} to {say(days[to].date, { month: "short", day: "numeric" })}</span>
          <span className="bora-heat__key" aria-hidden="true">Less{[0, 1, 2, 3, 4].map((n) => <i key={n} data-level={n} />)}More</span>
        </div>
        <div className="bora-heat__sr"><table><caption>{label}</caption><tbody>{days.map((item) => <tr key={item.date}><th scope="row">{say(item.date, { month: "long", day: "numeric", year: "numeric" })}</th><td>{count(item.value)}</td></tr>)}</tbody></table></div>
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
.bora-heat {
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
:where(.dark, [data-theme="dark"]) .bora-heat {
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
.bora-heat { --_c1: var(--bora-c1, #257de0); --_c2: var(--bora-c2, #c27d16); --_c3: var(--bora-c3, #0b9080); --_c4: var(--bora-c4, #c0452b); --_c5: var(--bora-c5, #7a62c0); --_c6: var(--bora-c6, #5a8f2c); position: relative; box-sizing: border-box; width: 100%; min-width: 0; margin: 0; color: var(--_muted); font-size: 12px; line-height: 17px; font-variant-numeric: tabular-nums; text-align: start; }
:where(.dark, [data-theme="dark"]) .bora-heat { --_c1: var(--bora-c1, #338ced); --_c2: var(--bora-c2, #c98a2b); --_c3: var(--bora-c3, #1f9c8d); --_c4: var(--bora-c4, #d65a40); --_c5: var(--bora-c5, #8f7fd0); --_c6: var(--bora-c6, #5b9f3a); }
.bora-heat figcaption { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 18px; margin-bottom: 16px; font-size: 13px; line-height: 19px; }
.bora-heat figcaption b, .bora-heat__tip b { color: var(--_ink); font-weight: 550; }
.bora-heat__legend { display: flex; flex-wrap: wrap; gap: 4px 16px; margin: 0; padding: 0; list-style: none; }
.bora-heat__legend li { display: flex; align-items: center; gap: 7px; margin: 0; }
.bora-heat__legend i { width: 8px; height: 8px; border-radius: 3px 1px 3px 1px; }
.bora-heat__plot { position: relative; border-radius: 6px; touch-action: pan-y; user-select: none; -webkit-user-select: none; }
.bora-heat__plot:focus-visible { outline: 2px solid var(--_focus); outline-offset: 6px; }
.bora-heat__tip { position: absolute; z-index: 3; display: grid; gap: 2px; min-width: 112px; padding: 9px 13px; border-radius: 16px 6px 16px 6px; background: var(--_surface); box-shadow: var(--_shadow-float); white-space: nowrap; opacity: 0; pointer-events: none; transition: opacity 200ms, left 380ms var(--_ease), top 380ms var(--_ease), translate 380ms var(--_ease); }
.bora-heat__tip[data-on="true"] { opacity: 1; }
.bora-heat__tip > span { display: flex; align-items: center; gap: 7px; }
.bora-heat__tip > span > strong { margin-inline-start: auto; padding-inline-start: 14px; color: var(--_ink); font-weight: 500; }
.bora-heat__tip > span > i { width: 8px; height: 8px; border-radius: 3px 1px 3px 1px; }
.bora-heat__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@media (prefers-reduced-motion: reduce) { .bora-heat, .bora-heat * { animation: none !important; transition: none !important; } }
.bora-heat { margin-inline: auto; }
.bora-heat__months { position: relative; height: 17px; margin-bottom: 7px; }
.bora-heat__months span { position: absolute; }
.bora-heat__plot { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); grid-template-rows: repeat(7, minmax(0, 1fr)); cursor: crosshair; }
.bora-heat__plot > i { margin: 7%; border-radius: 28% 9% 28% 9%; transition: opacity 260ms, scale 420ms var(--_ease), background-color 620ms; animation: bora-heat-in 560ms var(--_ease) backwards; }
.bora-heat i[data-level="0"] { background: var(--_subtle); }
.bora-heat i[data-level="1"] { background: color-mix(in oklab, var(--_c3) 26%, var(--_surface)); }
.bora-heat i[data-level="2"] { background: color-mix(in oklab, var(--_c3) 50%, var(--_surface)); }
.bora-heat i[data-level="3"] { background: color-mix(in oklab, var(--_c3) 76%, var(--_surface)); }
.bora-heat i[data-level="4"] { background: var(--_c3); }
.bora-heat__plot > i[data-off] { opacity: 0.28; }
.bora-heat__plot > i[data-on] { scale: 1.2; box-shadow: 0 0 0 1.5px var(--_surface), 0 0 0 3px var(--_ink); }
.bora-heat__foot { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 6px 18px; margin-top: 13px; font-size: 13px; }
.bora-heat__foot b { color: var(--_ink); font-weight: 550; }
.bora-heat__key { display: flex; align-items: center; gap: 4px; font-size: 12px; }
.bora-heat__key i { width: 12px; height: 12px; border-radius: 4px 1px 4px 1px; }
.bora-heat__key i:first-of-type { margin-inline-start: 5px; }
.bora-heat__key i:last-of-type { margin-inline-end: 5px; }
@keyframes bora-heat-in { from { opacity: 0; scale: 0.2; } }
`;
