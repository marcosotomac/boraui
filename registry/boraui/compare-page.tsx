"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { AgentMark } from "./agent-mark";

export type CompareLane = {
  title: string;
  /** Who does the work. Gives the lane its character. */
  agent?: string;
  /** In order. Each one says how many minutes it takes, waiting included. */
  steps: { title: string; minutes: number; logo?: ReactNode }[];
};

export type ComparePageProps = {
  /** A Site Header. */
  header?: ReactNode;
  title: string;
  description: ReactNode;
  /** The job both sides do: "Refund a damaged jacket". */
  job: string;
  /** The slower side first. */
  lanes: [CompareLane, CompareLane];
  /** Minutes after midnight when both begin. Defaults to 9:00. */
  startsAt?: number;
  /** One row for each thing people weigh. Say it plainly when the other side wins. */
  rows: { label: string; values: [ReactNode, ReactNode]; /** The side that comes out ahead, if one does. */ wins?: 0 | 1 }[];
  /** Cases where the first side is the better choice. */
  notFor?: { title: string; items: string[] };
  action?: ReactNode;
  footer?: ReactNode;
  className?: string;
};

const long = (minutes: number) => [Math.floor(minutes / 60) && `${Math.floor(minutes / 60)} h`, minutes % 60 && `${Math.round(minutes % 60)} min`].filter(Boolean).join(" ") || "0 min";

/** The same job done two ways against one clock that people can wind back and forth. */
export function ComparePage({ header, title, description, job, lanes, startsAt = 540, rows, notFor, action, footer, className }: ComparePageProps) {
  const totals = lanes.map((lane) => lane.steps.reduce((sum, step) => sum + step.minutes, 0));
  const end = Math.max(...totals);
  // The hand moves slowly at first, so the quick side can be seen working
  const [wind, setWind] = useState(0);
  const [playing, setPlaying] = useState(false);
  const race = useRef<HTMLDivElement>(null);
  const minute = Math.round(end * (wind / 100) ** 2.4);
  const clock = `${String(Math.floor(((startsAt + minute) / 60) % 24)).padStart(2, "0")}:${String((startsAt + minute) % 60).padStart(2, "0")}`;

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setWind(100);
      return;
    }
    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      setPlaying(true);
    }, { threshold: 0.4 });
    observer.observe(race.current!);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const passed = (now - last) / 110;
      last = now;
      setWind((value) => Math.min(100, value + passed));
      frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [playing]);
  useEffect(() => { if (wind >= 100) setPlaying(false); }, [wind]);

  return (
    <>
      <style href="bora-compare-page" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-versus ${className}` : "bora-versus"}>
        {header}
        <div className="bora-versus__hero">
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
        <div ref={race} className="bora-versus__race" role="group" aria-label={job}>
          <div className="bora-versus__clock">
            <div><p>{job}</p><time>{clock}</time></div>
            <button type="button" onClick={() => { if (wind >= 100) setWind(0); setPlaying(!playing); }}>{playing ? "Pause" : wind >= 100 ? "Watch again" : "Play"}</button>
            <input type="range" min={0} max={100} step={1} value={Math.round(wind)} style={{ "--wind": `${wind}%` } as CSSProperties} onChange={(event) => { setPlaying(false); setWind(Number(event.target.value)); }} aria-label="Time" aria-valuetext={`${clock}, ${long(minute)} in`} />
          </div>
          <div className="bora-versus__lanes">
            {lanes.map((lane, side) => {
              const done = minute >= totals[side];
              let from = 0;
              return (
                <section key={lane.title} aria-label={lane.title} data-side={side} data-done={done || undefined}>
                  <div className="bora-versus__head">
                    {lane.agent && <AgentMark name={lane.agent} size={44} status={done ? undefined : "running"} label={null} />}
                    <h2>{lane.title}</h2>
                    <p>{done ? `Done in ${long(totals[side])}` : `${long(minute)} so far`}</p>
                  </div>
                  <ol>
                    {lane.steps.map((step) => {
                      const start = from;
                      from += step.minutes;
                      const state = minute >= from ? "done" : minute >= start ? "now" : "later";
                      return (
                        <li key={step.title} data-state={state} aria-current={state === "now" ? "step" : undefined} style={{ "--part": Math.min(1, Math.max(0, (minute - start) / step.minutes)) } as CSSProperties}>
                          <span>{step.title}</span>{step.logo}<small>{long(step.minutes)}</small>
                        </li>
                      );
                    })}
                  </ol>
                </section>
              );
            })}
          </div>
        </div>
        <div className="bora-versus__table" tabIndex={0} role="region" aria-label="Side by side">
          <table>
            <thead><tr><td />{lanes.map((lane) => <th key={lane.title} scope="col">{lane.title}</th>)}</tr></thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label}>
                  <th scope="row">{row.label}</th>
                  {row.values.map((value, side) => <td key={side}><span data-wins={row.wins === side || undefined}>{value}</span></td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {notFor && <div className="bora-versus__not"><h2>{notFor.title}</h2><ul>{notFor.items.map((item) => <li key={item}>{item}</li>)}</ul></div>}
        {action && <div className="bora-versus__end">{action}</div>}
        {footer && <footer>{footer}</footer>}
      </div>
    </>
  );
}

const css = `
.bora-versus {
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
:where(.dark, [data-theme="dark"]) .bora-versus {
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
.bora-versus { box-sizing: border-box; width: 100%; min-width: 0; overflow: clip; background: var(--_surface); color: var(--_ink); font-size: 16px; line-height: 25px; text-align: start; container-type: inline-size; }
.bora-versus :is(p, h1, h2, ol, ul) { margin: 0; padding: 0; list-style: none; }
.bora-versus > :is(.bora-versus__hero, .bora-versus__race, .bora-versus__table, .bora-versus__not, .bora-versus__end) { box-sizing: border-box; width: min(100% - 40px, 1120px); margin-inline: auto; }
.bora-versus__hero { display: grid; gap: 16px; padding-top: clamp(28px, 4cqw, 52px); }
.bora-versus h1 { max-width: 13em; font-size: clamp(36px, 6cqw, 72px); font-weight: 500; line-height: 1.05; letter-spacing: -0.055em; text-wrap: balance; }
.bora-versus__hero p { max-width: 34em; color: var(--_muted); font-size: clamp(16px, 1.6cqw, 19px); line-height: 1.5; text-wrap: pretty; }
.bora-versus__race { margin-top: clamp(28px, 4cqw, 48px); padding: clamp(18px, 2.6cqw, 32px); border-radius: 52px 16px 52px 16px; background: color-mix(in oklab, #d6a24d 13%, var(--_surface)); }
.bora-versus__clock { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: end; gap: 10px 20px; }
.bora-versus__clock time { display: block; font-size: clamp(48px, 7cqw, 86px); font-weight: 500; line-height: 1; letter-spacing: -0.065em; font-variant-numeric: tabular-nums; }
.bora-versus__clock button { min-height: 40px; padding: 0 18px; border: 0; border-radius: 16px 6px 16px 6px; background: var(--_primary); color: var(--_on-primary); font: inherit; font-size: 14px; font-weight: 500; cursor: pointer; transition: border-radius 420ms var(--_ease); }
.bora-versus :is(.bora-versus__clock button, .bora-versus__clock input, .bora-versus__table):focus-visible { outline: 2px solid var(--_focus); outline-offset: 3px; }
.bora-versus__clock input { grid-column: 1 / -1; width: 100%; height: 28px; margin: 0; border-radius: 12px; background: none; appearance: none; cursor: grab; }
.bora-versus__clock input::-webkit-slider-runnable-track { height: 8px; border-radius: 4px; background: linear-gradient(90deg, var(--_primary) var(--wind), color-mix(in oklab, var(--_ink) 13%, transparent) var(--wind)); }
.bora-versus__clock input::-moz-range-track { height: 8px; border-radius: 4px; background: linear-gradient(90deg, var(--_primary) var(--wind), color-mix(in oklab, var(--_ink) 13%, transparent) var(--wind)); }
.bora-versus__clock input::-webkit-slider-thumb { width: 26px; height: 26px; margin-top: -9px; border: 6px solid var(--_primary); border-radius: 14px 5px 14px 5px; background: var(--_surface); appearance: none; }
.bora-versus__clock input::-moz-range-thumb { box-sizing: border-box; width: 26px; height: 26px; border: 6px solid var(--_primary); border-radius: 14px 5px 14px 5px; background: var(--_surface); }
.bora-versus__lanes { display: grid; gap: 14px; margin-top: 18px; }
.bora-versus__lanes > section { min-width: 0; padding: 18px; border-radius: 30px 10px 30px 10px; background: var(--_surface); }
.bora-versus__head { display: flex; align-items: center; gap: 12px; min-height: 48px; }
.bora-versus__head h2 { flex: 1; min-width: 0; font-size: 18px; font-weight: 500; letter-spacing: -0.02em; }
.bora-versus__head p { color: var(--_muted); font-size: 14px; font-variant-numeric: tabular-nums; }
[data-done] > .bora-versus__head p { color: var(--_success); font-weight: 500; }
.bora-versus__lanes ol { display: grid; gap: 6px; margin-top: 12px; }
.bora-versus__lanes ol li { position: relative; display: flex; align-items: center; gap: 10px; min-height: 46px; padding: 0 14px; overflow: clip; border-radius: 16px 6px 16px 6px; background: var(--_subtle); color: var(--_muted); font-size: 15px; line-height: 20px; transition: color 300ms; }
.bora-versus__lanes ol li::before { content: ""; position: absolute; inset: 0; background: color-mix(in oklab, #d6a24d 26%, transparent); transform: scaleX(var(--part)); transform-origin: 0 0; }
.bora-versus section[data-side="1"] li::before { background: color-mix(in oklab, #35a89a 24%, transparent); }
.bora-versus__lanes ol li > * { position: relative; }
.bora-versus__lanes ol li > span { flex: 1; min-width: 0; padding-block: 8px; }
.bora-versus__lanes ol li:not([data-state="later"]) { color: var(--_ink); }
.bora-versus small { flex: none; font-size: 13px; font-variant-numeric: tabular-nums; }
.bora-versus__table { margin-top: clamp(48px, 6cqw, 84px); overflow-x: auto; }
.bora-versus table { width: 100%; min-width: 560px; border-collapse: collapse; }
.bora-versus :is(th, td) { padding: 15px 20px 15px 0; border-bottom: 1px solid var(--_edge); font-weight: 400; text-align: start; vertical-align: top; }
.bora-versus thead th { font-weight: 500; }
.bora-versus tbody th { width: 30%; color: var(--_muted); }
.bora-versus td [data-wins] { font-weight: 500; text-decoration: underline; text-decoration-color: #35a89a; text-decoration-thickness: 2.5px; text-underline-offset: 5px; }
.bora-versus__not { display: grid; gap: 18px; margin-top: clamp(48px, 6cqw, 84px); }
.bora-versus__not h2 { font-size: clamp(26px, 3.4cqw, 38px); font-weight: 500; line-height: 1.12; letter-spacing: -0.04em; text-wrap: balance; }
.bora-versus__not li { padding: 14px 0; border-bottom: 1px solid var(--_edge); }
.bora-versus__end { margin-top: clamp(36px, 5cqw, 64px); }
.bora-versus footer { margin-top: clamp(56px, 7cqw, 96px); padding: 22px clamp(20px, 5cqw, 56px); border-top: 1px solid var(--_edge); color: var(--_muted); font-size: 13px; }
@container (min-width: 820px) { .bora-versus__lanes { grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: start; } .bora-versus__not { grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 40px; } }
@media (hover: hover) { .bora-versus__clock button:hover { border-radius: 20px; } }
@media (prefers-reduced-motion: reduce) { .bora-versus * { transition: none !important; } }
`;
