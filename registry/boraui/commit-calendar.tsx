"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";

export type CalendarDay = {
  /** Like "2026-03-14". */
  date: string;
  count: number;
};

export type CommitCalendarProps = {
  /** What is counted: "Contributions on GitHub". */
  label: string;
  /** Every day in a row, oldest first. A year fits well. */
  days: CalendarDay[];
  /** How one and several are called. */
  unit?: [one: string, many: string];
  className?: string;
};

const long = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" });
const short = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });
const utc = (date: string) => new Date(`${date}T00:00:00Z`);

/** The calendar every developer knows, a year of days in one bar. A breeze fills it in, and the days near the pointer rise to meet it. */
export function CommitCalendar({ label, days, unit = ["contribution", "contributions"], className }: CommitCalendarProps) {
  const root = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState<number>();
  const [shown, setShown] = useState(false);
  const first = utc(days[0].date).getUTCDay();
  const weeks = Math.ceil((first + days.length) / 7);
  const total = days.reduce((sum, item) => sum + item.count, 0);
  // Four levels with as many busy days in each, so one huge day doesn't fade the rest
  const marks = useMemo(() => { const busy = days.map((item) => item.count).filter(Boolean).sort((a, b) => a - b); return [0.25, 0.5, 0.75].map((part) => busy[Math.floor(busy.length * part)] ?? Infinity); }, [days]);
  const level = (count: number) => (count ? 1 + marks.filter((mark) => count > mark).length : 0);
  const months = days.flatMap((item, i) => (item.date.endsWith("-01") ? [{ week: Math.floor((first + i) / 7), name: short.format(utc(item.date)) }] : []));
  const say = (item: CalendarDay) => `${item.count ? item.count.toLocaleString("en-US") : "No"} ${item.count === 1 ? unit[0] : unit[1]}`;

  useEffect(() => {
    if (typeof IntersectionObserver !== "function") { setShown(true); return; }
    const seen = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setShown(true); seen.disconnect(); } }, { threshold: 0.35 });
    seen.observe(root.current!);
    return () => seen.disconnect();
  }, []);

  function point(event: PointerEvent) {
    const box = grid.current!.getBoundingClientRect();
    const week = Math.max(0, Math.min(weeks - 1, Math.floor(((event.clientX - box.left) / box.width) * weeks)));
    const weekday = Math.max(0, Math.min(6, Math.floor(((event.clientY - box.top) / box.height) * 7)));
    setAt(Math.max(0, Math.min(days.length - 1, week * 7 + weekday - first)));
  }
  function onKeyDown(event: KeyboardEvent) {
    const now = at ?? days.length - 1;
    const next = { ArrowRight: now + 7, ArrowLeft: now - 7, ArrowDown: now + 1, ArrowUp: now - 1, Home: 0, End: days.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setAt(Math.max(0, Math.min(days.length - 1, next)));
  }
  const cell = at === undefined ? undefined : { week: Math.floor((first + at) / 7), day: (first + at) % 7 };
  const valued = at ?? days.length - 1;
  return (
    <>
      <style href="bora-commit-calendar" precedence="default">
        {css}
      </style>
      <div ref={root} className={className ? `bora-calendar ${className}` : "bora-calendar"} data-shown={shown || undefined} style={{ "--weeks": weeks } as CSSProperties}>
        <ol className="bora-calendar__months" aria-hidden="true">{months.map((item) => <li key={item.week} style={{ left: `${(item.week / weeks) * 100}%` }}>{item.name}</li>)}</ol>
        <div ref={grid} className="bora-calendar__days" role="slider" tabIndex={0} aria-label={label} aria-valuemin={0} aria-valuemax={days.length - 1} aria-valuenow={valued} aria-valuetext={`${long.format(utc(days[valued].date))}: ${say(days[valued])}`}
          onPointerMove={point} onPointerDown={point} onPointerLeave={() => setAt(undefined)} onFocus={(event) => { if (event.currentTarget.matches(":focus-visible")) setAt((now) => now ?? days.length - 1); }} onBlur={() => setAt(undefined)} onKeyDown={onKeyDown}>
          {days.map((item, i) => {
            const [week, weekday] = [Math.floor((first + i) / 7), (first + i) % 7];
            const far = cell ? Math.hypot(cell.week - week, cell.day - weekday) : 9;
            return <i key={item.date} data-level={level(item.count)} data-near={far < 0.5 ? 0 : far < 1.500 ? 1 : far < 2.300 ? 2 : undefined} style={{ gridColumn: week + 1, gridRow: weekday + 1, "--d": week * 13 + weekday * 24 } as CSSProperties} />;
          })}
          {cell && at !== undefined && <p style={{ left: `${((cell.week + 0.5) / weeks) * 100}%`, top: `${(cell.day / 7) * 100}%` }} data-side={cell.week < weeks * 0.16 ? "start" : cell.week > weeks * 0.84 ? "end" : undefined} aria-hidden="true"><b>{say(days[at])}</b><span>{long.format(utc(days[at].date))}</span></p>}
        </div>
        <footer>
          <span>{total.toLocaleString("en-US")} {total === 1 ? unit[0] : unit[1]}</span>
          <span aria-hidden="true">Less{[0, 1, 2, 3, 4].map((step) => <i key={step} data-level={step} />)}More</span>
        </footer>
      </div>
    </>
  );
}

const css = `
.bora-calendar {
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
:where(.dark, [data-theme="dark"]) .bora-calendar {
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
.bora-calendar { --_0: #ebecee; --_1: #b7dfc4; --_2: #6dbd8c; --_3: #2f9367; --_4: #14664a; width: 100%; min-width: 0; color: var(--_muted); font-size: 12.5px; line-height: 18px; text-align: start; container-type: inline-size; }
:where(.dark, [data-theme="dark"]) .bora-calendar { --_0: #26262b; --_1: #1d4937; --_2: #2a7a56; --_3: #45b07c; --_4: #8fe3b4; }
.bora-calendar__months { position: relative; height: 18px; margin: 0 0 6px; padding: 0; overflow: hidden; list-style: none; }
.bora-calendar__months > li { position: absolute; margin: 0; }
.bora-calendar__days { position: relative; display: grid; grid-template-columns: repeat(var(--weeks), minmax(0, 1fr)); grid-template-rows: repeat(7, auto); gap: clamp(1px, 0.36cqw, 4px); cursor: crosshair; touch-action: pan-y; }
.bora-calendar__days:focus-visible { outline: 2px solid var(--_focus); outline-offset: 6px; border-radius: 4px; }
.bora-calendar i { display: block; aspect-ratio: 1; border-radius: 34% 14% 34% 14%; background: var(--_0); }
.bora-calendar i[data-level="1"] { background: var(--_1); }
.bora-calendar i[data-level="2"] { background: var(--_2); }
.bora-calendar i[data-level="3"] { background: var(--_3); }
.bora-calendar i[data-level="4"] { background: var(--_4); }
.bora-calendar__days > i { opacity: 0; scale: 0.3; transition: opacity 520ms calc(var(--d) * 1ms), scale 640ms calc(var(--d) * 1ms) var(--_ease), translate 360ms var(--_ease), border-radius 360ms var(--_ease); }
.bora-calendar[data-shown] .bora-calendar__days > i { opacity: 1; scale: 1; }
.bora-calendar__days > i[data-near] { translate: 0 -1px; }
.bora-calendar__days > i[data-near="1"] { translate: 0 -2px; }
.bora-calendar__days > i[data-near="0"] { z-index: 1; border-radius: 50%; box-shadow: 0 0 0 2px var(--_surface), 0 0 0 3.500px var(--_ink); translate: 0 -3px; }
.bora-calendar__days > p { position: absolute; z-index: 2; display: grid; width: max-content; margin: 0; padding: 8px 13px 9px; border-radius: 16px 16px 16px 6px; background: var(--_surface); box-shadow: var(--_shadow-float); pointer-events: none; translate: -50% calc(-100% - 12px); transition: left 300ms var(--_ease), top 300ms var(--_ease); }
.bora-calendar__days > p[data-side="start"] { translate: -12px calc(-100% - 12px); }
.bora-calendar__days > p[data-side="end"] { border-radius: 16px 16px 6px 16px; translate: calc(-100% + 12px) calc(-100% - 12px); }
.bora-calendar__days b { color: var(--_ink); font-size: 14px; font-weight: 550; letter-spacing: -0.015em; }
.bora-calendar > footer { display: flex; align-items: center; justify-content: space-between; margin-top: 14px; }
.bora-calendar > footer > span { display: flex; align-items: center; gap: 4px; }
.bora-calendar > footer i { width: 11px; margin: 0 1px; }
.bora-calendar > footer i:first-of-type { margin-left: 6px; }
.bora-calendar > footer i:last-of-type { margin-right: 6px; }
@media (max-width: 640px) { .bora-calendar__months > li:nth-child(even) { display: none; } }
@media (prefers-reduced-motion: reduce) { .bora-calendar__days > i, .bora-calendar__days > p { transition: none; } .bora-calendar__days > i { opacity: 1; scale: 1; } }
`;
