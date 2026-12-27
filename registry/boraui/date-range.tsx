"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

export type DateRangeValue = { from: string; to: string };
export type DateRangeProps = {
  /** Two days as YYYY-MM-DD, or null. */
  value: DateRangeValue | null;
  /** Called with "Apply". */
  onApply: (value: DateRangeValue) => void;
  onCancel?: () => void;
  /** The current day as YYYY-MM-DD, in the time zone of the person. */
  today: string;
  /** Shortcuts. Defaults to the usual ones. */
  presets?: { label: string; from: string; to: string }[];
  /** First day that can be chosen. */
  min?: string;
  /** Last day that can be chosen. */
  max?: string;
  /** Language of the months and days. */
  locale?: string;
  className?: string;
};

const DAY = 86400000;
const time = (day: string) => Date.parse(`${day}T00:00:00Z`);
const text = (value: number) => new Date(value).toISOString().slice(0, 10);
const move = (day: string, by: number) => text(time(day) + by * DAY);
const month = (day: string, by = 0) => { const date = new Date(time(day)); return text(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + by, 1)); };
const real = (day: string) => /^\d{4}-\d{2}-\d{2}$/.test(day) && !Number.isNaN(time(day));
const order = (a: string, b: string): DateRangeValue => (a <= b ? { from: a, to: b } : { from: b, to: a });

function usual(today: string) {
  return [
    { label: "Today", from: today, to: today },
    { label: "Yesterday", from: move(today, -1), to: move(today, -1) },
    { label: "Last 7 days", from: move(today, -6), to: today },
    { label: "Last 30 days", from: move(today, -29), to: today },
    { label: "This month", from: month(today), to: today },
    { label: "Last month", from: month(today, -1), to: move(month(today), -1) },
    { label: "This year", from: `${today.slice(0, 4)}-01-01`, to: today },
  ];
}

/** Two dates chosen in one gesture. Press a day and pull: a ribbon unrolls week by week. */
export function DateRange({ value, onApply, onCancel, today, presets = usual(today), min = "0001-01-01", max = "9999-12-31", locale = "en-US", className }: DateRangeProps) {
  const id = useId();
  const root = useRef<HTMLElement>(null);
  const [range, setRange] = useState(value);
  /** The end that stays while the other one moves. */
  const [pin, setPin] = useState<string>();
  const [ghost, setGhost] = useState<DateRangeValue>();
  const [view, setView] = useState(month(value?.to ?? today, -1));
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    if (typeof ResizeObserver === "undefined") return;
    const panel = root.current!;
    const observer = new ResizeObserver(() => {
      setCompact(getComputedStyle(panel.querySelector(".bora-dates__month")!).display === "none");
    });
    observer.observe(panel);
    return () => observer.disconnect();
  }, []);
  const [way, setWay] = useState(1);
  const [focus, setFocus] = useState(value?.to ?? today);
  const pull = useRef<{ day: string; moved: boolean; second: boolean } | null>(null);
  const days = range ? Math.round((time(range.to) - time(range.from)) / DAY) + 1 : 0;
  const open = (day: string) => day >= min && day <= max;
  const say = (day: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(time(day));

  function look(next: string) {
    if (next === view) return;
    setWay(next > view ? 1 : -1);
    setView(next);
  }
  /** Brings a day into view when it isn't in either month. */
  function reveal(day: string) {
    if (compact) look(month(day, -1));
    else if (month(day) < view) look(month(day));
    else if (month(day) > month(view, 1)) look(month(day, -1));
  }
  function choose(day: string) {
    if (!open(day)) return;
    setFocus(day);
    if (pin) { setRange(order(pin, day)); setPin(undefined); }
    else { setPin(day); setRange({ from: day, to: day }); }
  }
  const under = (event: PointerEvent) => document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>("[data-day]")?.dataset.day;
  function down(event: PointerEvent) {
    const day = under(event);
    if (!day || event.button || !open(day)) return;
    const held = pin ?? (range && range.from !== range.to ? (day === range.from ? range.to : day === range.to ? range.from : undefined) : undefined);
    pull.current = { day, moved: false, second: Boolean(pin) };
    setFocus(day);
    if (held) { setPin(held); setRange(order(held, day)); } else { setPin(day); setRange({ from: day, to: day }); }
    if (event.pointerType === "touch") (event.target as HTMLElement).releasePointerCapture?.(event.pointerId);
  }
  function over(event: PointerEvent) {
    if (!pin) return;
    const day = under(event);
    if (!day || !open(day) || (!pull.current && event.pointerType === "touch")) return;
    if (pull.current && day !== pull.current.day) pull.current.moved = true;
    setRange(order(pin, day));
  }
  function up() {
    if (pull.current && (pull.current.moved || pull.current.second)) setPin(undefined);
    pull.current = null;
  }
  function keys(event: KeyboardEvent) {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key];
    let next = "";
    if (step) next = move(focus, step);
    else if (event.key === "PageUp" || event.key === "PageDown") {
      const first = month(focus, event.key === "PageUp" ? -1 : 1), last = Number(move(month(first, 1), -1).slice(8));
      next = `${first.slice(0, 8)}${String(Math.min(last, Number(focus.slice(8)))).padStart(2, "0")}`;
    } else if (event.key === "Escape" && pin) { event.stopPropagation(); setPin(undefined); return; }
    else if (event.key === "Enter" || event.key === " ") { event.preventDefault(); choose(focus); return; }
    if (!next) return;
    event.preventDefault();
    if (!open(next)) return;
    setFocus(next);
    reveal(next);
    if (pin) setRange(order(pin, next));
    requestAnimationFrame(() => root.current?.querySelector<HTMLElement>(`[data-day="${next}"]`)?.focus());
  }
  function write(end: "from" | "to", day: string) {
    if (!real(day) || !open(day)) return;
    const next = { ...(range ?? { from: day, to: day }), [end]: day };
    setPin(undefined);
    setRange(next.from <= next.to ? next : { from: day, to: day });
    setFocus(day);
    reveal(day);
  }

  const startDay = compact ? month(view, 1) : view;
  const first = focus >= startDay && focus < month(view, 2) ? focus : startDay < min ? min : startDay;
  return (
    <>
      <style href="bora-date-range" precedence="default">
        {css}
      </style>
      <section ref={root} className={className ? `bora-dates ${className}` : "bora-dates"} aria-label="Choose dates">
        <div className="bora-dates__sheet">
        <div className="bora-dates__presets" role="group" aria-label="Shortcuts" onPointerLeave={() => setGhost(undefined)}>
          {presets.map((preset) => (
            <button key={preset.label} type="button" aria-pressed={!pin && range?.from === preset.from && range.to === preset.to}
              onPointerEnter={(event) => event.pointerType === "mouse" && setGhost(preset)}
              onClick={() => { setPin(undefined); setGhost(undefined); setRange({ from: preset.from, to: preset.to }); setFocus(preset.to); look(month(preset.to, -1)); }}>{preset.label}</button>
          ))}
        </div>
        <div className="bora-dates__main">
          <div className="bora-dates__top">
            <label htmlFor={`${id}-from`}>From<input id={`${id}-from`} type="date" value={range?.from ?? ""} min={min} max={max} onChange={(event) => write("from", event.target.value)} /></label>
            <label htmlFor={`${id}-to`}>To<input id={`${id}-to`} type="date" value={range?.to ?? ""} min={min} max={max} onChange={(event) => write("to", event.target.value)} /></label>
            <span>
              <button type="button" aria-label="Previous month" onClick={() => look(month(view, -1))}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12 4.500C10.5 7 9 8.5 7 10c2 1.5 3.5 3 5 5.5" /></svg></button>
              <button type="button" aria-label="Next month" onClick={() => look(month(view, 1))}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M8 4.500C9.5 7 11 8.5 13 10c-2 1.5-3.5 3-5 5.5" /></svg></button>
            </span>
          </div>
          <div className="bora-dates__months" onPointerDown={down} onPointerMove={over} onPointerUp={up} onPointerCancel={up} onKeyDown={keys}
            onFocus={(event) => { const day = (event.target as HTMLElement).dataset.day; if (day) setFocus(day); }}>
            {[view, month(view, 1)].map((start) => (
              <div key={start} role="grid" aria-label={say(start, { month: "long", year: "numeric" })} className="bora-dates__month" data-way={way}>
                <strong aria-hidden="true">{say(start, { month: "long" })} <span>{start.slice(0, 4)}</span></strong>
                <div role="row">{[0, 1, 2, 3, 4, 5, 6].map((i) => <span key={i} role="columnheader" aria-label={say(move("2024-01-01", i), { weekday: "long" })}>{say(move("2024-01-01", i), { weekday: "short" }).slice(0, 2)}</span>)}</div>
                <Weeks start={start} range={range} ghost={ghost} pinned={Boolean(pin)} today={today} tab={first} open={open} say={say} />
              </div>
            ))}
          </div>
          <footer>
            <p aria-live="polite">{pin ? "Now choose the other end" : range ? <><b key={days}>{days}</b> {days === 1 ? "day" : "days"}</> : "Press a day and pull"}</p>
            {onCancel && <button type="button" onClick={onCancel}>Cancel</button>}
            <button type="button" data-main="" disabled={!range} onClick={() => range && onApply(range)}>Apply</button>
          </footer>
        </div>
        </div>
      </section>
    </>
  );
}

function Weeks({ start, range, ghost, pinned, today, tab, open, say }: { start: string; range: DateRangeValue | null; ghost?: DateRangeValue; pinned: boolean; today: string; tab: string; open: (day: string) => boolean; say: (day: string, options: Intl.DateTimeFormatOptions) => string }) {
  const last = move(month(start, 1), -1);
  const lead = (new Date(time(start)).getUTCDay() + 6) % 7;
  const total = Number(last.slice(8));
  // Always six, so the panel keeps its height from month to month
  return Array.from({ length: 6 }, (_, week) => {
    const from = Math.max(1, week * 7 - lead + 1), to = Math.min(total, week * 7 - lead + 7);
    const row = Array.from({ length: 7 }, (_, i) => week * 7 + i - lead + 1);
    return (
      <div key={week} role="row" aria-hidden={from > to || undefined}>
        {from <= to && <><Ribbon start={start} from={from} to={to} lead={lead} range={range} live={pinned} />{ghost && <Ribbon start={start} from={from} to={to} lead={lead} range={ghost} ghost />}</>}
        {row.map((number, i) => {
          if (number < 1 || number > total) return <span key={i} role="gridcell" />;
          const day = move(start, number - 1);
          const end = range && (day === range.from ? "from" : day === range.to ? "to" : undefined);
          return (
            <span key={i} role="gridcell" aria-selected={Boolean(range && day >= range.from && day <= range.to)}>
              <button type="button" data-day={day} data-end={end || undefined} data-today={day === today || undefined} tabIndex={day === tab ? 0 : -1} disabled={!open(day)} aria-label={say(day, { weekday: "long", month: "long", day: "numeric", year: "numeric" })} aria-current={day === today ? "date" : undefined}>{number}</button>
            </span>
          );
        })}
      </div>
    );
  });
}

/** The piece of the ribbon that falls in one week. */
function Ribbon({ start, from, to, lead, range, ghost, live }: { start: string; from: number; to: number; lead: number; range: DateRangeValue | null; ghost?: boolean; live?: boolean }) {
  const a = move(start, from - 1), b = move(start, to - 1);
  const on = Boolean(range && range.from <= b && range.to >= a);
  const left = on && range!.from > a ? Number(range!.from.slice(8)) : from;
  const right = on && range!.to < b ? Number(range!.to.slice(8)) : to;
  const column = (day: number) => (day + lead - 1) % 7;
  return <i aria-hidden="true" data-on={on || undefined} data-ghost={ghost || undefined} data-live={live || undefined} data-starts={(on && range!.from >= a) || undefined} data-ends={(on && range!.to <= b) || undefined}
    style={{ left: `${(column(left) / 7) * 100}%`, right: `${((6 - (on ? column(right) : column(left))) / 7) * 100}%` }} />;
}

const css = `
.bora-dates {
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
:where(.dark, [data-theme="dark"]) .bora-dates {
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
.bora-dates { container-type: inline-size; box-sizing: border-box; width: min(800px, 100%); overflow: hidden; border-radius: 32px 32px 32px 12px; background: var(--_surface); color: var(--_ink); box-shadow: var(--_shadow); font-size: 14px; line-height: 1.4; }
.bora-dates__sheet { display: flex; }
.bora-dates button { border: 0; background: none; color: inherit; font: inherit; cursor: pointer; }
.bora-dates :is(button, input):focus-visible { outline: 2px solid var(--_focus); outline-offset: 1px; }
.bora-dates__presets { display: flex; flex: none; flex-direction: column; gap: 2px; padding: 24px 0 24px 16px; }
.bora-dates__presets button { padding: 9px 16px; border-radius: 14px; color: var(--_muted); text-align: start; white-space: nowrap; transition: background-color 320ms, color 320ms, translate 350ms var(--_ease); }
.bora-dates__presets button:hover { color: var(--_ink); translate: 3px 0; }
.bora-dates__presets [aria-pressed="true"] { background: var(--_subtle); color: var(--_ink); font-weight: 500; }
.bora-dates__main { flex: 1; min-width: 0; padding: 20px 26px 20px 24px; }
.bora-dates__top { display: flex; align-items: end; gap: 22px; }
.bora-dates__top label { display: grid; color: var(--_muted); font-size: 13px; }
.bora-dates__top input { box-sizing: border-box; width: 142px; height: 34px; padding: 0; border: 0; border-radius: 6px; background: none; color: var(--_ink); font: inherit; font-size: 17px; font-weight: 500; letter-spacing: -0.02em; }
.bora-dates__top input::-webkit-calendar-picker-indicator { display: none; }
.bora-dates__top > span { display: flex; gap: 4px; margin-inline-start: auto; }
.bora-dates__top span button { display: grid; place-items: center; width: 38px; height: 38px; padding: 0; border-radius: 14px; transition: background-color 320ms; }
.bora-dates__top span button:hover { background: var(--_subtle); }
.bora-dates__top svg { width: 20px; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; transition: translate 320ms var(--_ease); }
.bora-dates__top button:first-child:hover svg { translate: -2px 0; }
.bora-dates__top button:last-child:hover svg { translate: 2px 0; }
.bora-dates__months { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 30px; margin-top: 18px; touch-action: none; user-select: none; -webkit-user-select: none; }
.bora-dates__month { min-width: 0; animation: bora-dates-next 360ms var(--_ease); }
.bora-dates__month[data-way="-1"] { animation-name: bora-dates-back; }
.bora-dates__month > strong { display: block; margin-bottom: 8px; padding-inline-start: 9px; font-size: 16px; font-weight: 500; letter-spacing: -0.02em; }
.bora-dates__month > strong span { color: var(--_muted); font-weight: 400; }
.bora-dates [role="row"] { position: relative; display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); height: 38px; }
.bora-dates [role="columnheader"] { align-self: center; color: var(--_muted); font-size: 12px; text-align: center; }
.bora-dates [role="gridcell"] { position: relative; display: grid; min-width: 0; }
.bora-dates [data-day] { position: relative; isolation: isolate; padding: 0; border-radius: 13px; font-variant-numeric: tabular-nums; transition: color 220ms; }
.bora-dates [data-day]::before { content: ""; position: absolute; inset: 3px 50%; z-index: -1; border-radius: 13px; background: var(--_subtle); opacity: 0; transition: inset 380ms var(--_ease), opacity 260ms; }
.bora-dates [data-day]:hover:not(:disabled)::before { inset: 3px 2px; opacity: 1; }
.bora-dates [data-day]:disabled { color: var(--_muted); opacity: 0.45; cursor: default; }
.bora-dates [data-today]::after { content: ""; position: absolute; bottom: 5px; left: calc(50% - 5px); width: 10px; height: 2px; border-radius: 2px; background: #c4822a; }
.bora-dates [data-day][data-end] { color: #fff; font-weight: 550; }
.bora-dates [data-day][data-end]::before { inset: 2px 1px; background: #262624; opacity: 1; }
.dark .bora-dates [data-day][data-end]::before { background: #666660; }
.bora-dates [data-end][data-today]::after { background: #f0b95c; }
.bora-dates [role="row"] > i { position: absolute; top: 3px; bottom: 3px; border-radius: 0; background: color-mix(in srgb, var(--_ink) 9%, transparent); opacity: 0; transition: left 340ms var(--_ease), right 340ms var(--_ease), opacity 260ms, border-radius 340ms; }
.bora-dates [role="row"] > i[data-live] { transition-duration: 160ms; }
.bora-dates [role="row"] > i[data-on] { opacity: 1; }
.bora-dates [role="row"] > i[data-starts] { border-start-start-radius: 14px; border-end-start-radius: 14px; }
.bora-dates [role="row"] > i[data-ends] { border-start-end-radius: 14px; border-end-end-radius: 14px; }
.bora-dates [role="row"] > i[data-ghost] { background: none; box-shadow: inset 0 0 0 1.5px color-mix(in srgb, #c4822a 65%, transparent); animation: bora-dates-ghost 300ms; }
.bora-dates footer { display: flex; align-items: center; gap: 8px; margin-top: 10px; }
.bora-dates footer p { margin: 0 auto 0 9px; color: var(--_muted); }
.bora-dates footer b { display: inline-block; min-width: 1ch; color: var(--_ink); font-size: 17px; font-weight: 550; font-variant-numeric: tabular-nums; animation: bora-dates-count 360ms var(--_ease); }
.bora-dates footer button { height: 40px; padding: 0 17px; border-radius: 15px; font-weight: 500; transition: background-color 320ms, scale 320ms var(--_ease); }
.bora-dates footer button:hover { background: var(--_subtle); }
.bora-dates footer button:enabled:active { scale: 0.96; }
.bora-dates footer button[data-main] { background: var(--_primary); color: var(--_on-primary); }
.bora-dates footer button:disabled { opacity: 0.5; cursor: default; }
@keyframes bora-dates-next { from { opacity: 0; transform: translateX(22px); } }
@keyframes bora-dates-back { from { opacity: 0; transform: translateX(-22px); } }
@keyframes bora-dates-ghost { from { opacity: 0; } }
@keyframes bora-dates-count { from { opacity: 0; transform: translateY(7px); } }
@container (max-width: 660px) {
  .bora-dates__sheet { flex-direction: column; }
  .bora-dates__presets { flex-direction: row; overflow-x: auto; padding: 14px 14px 3px; scroll-padding-inline: 14px; scrollbar-width: none; }
  .bora-dates__main { padding: 16px 16px 14px; }
  .bora-dates__top { gap: 8px; }
  .bora-dates__top > span { gap: 0; margin-inline-end: -8px; }
  .bora-dates__top span button { width: 40px; height: 40px; }
  .bora-dates__presets button, .bora-dates [role="row"] { min-height: 40px; }
  .bora-dates__top input { width: 104px; font-size: 16px; letter-spacing: -0.035em; }
  .bora-dates__months { grid-template-columns: minmax(0, 1fr); }
  .bora-dates__month:first-child { display: none; }
}
@container (max-width: 335px) {
  .bora-dates__top { position: relative; justify-content: space-between; }
  .bora-dates__top > span { position: absolute; z-index: 1; inset-block-start: calc(100% + 7px); inset-inline-end: 0; }
  .bora-dates__months { margin-top: 16px; }
  .bora-dates__month > strong { margin-inline-end: 76px; margin-bottom: 12px; padding-inline-start: 0; overflow-wrap: anywhere; }
  .bora-dates footer { flex-wrap: wrap; justify-content: end; }
  .bora-dates footer p { margin-inline-start: 0; }
}
@media (prefers-reduced-motion: reduce) { .bora-dates *, .bora-dates *::before { animation: none !important; transition: none !important; } }
`;
