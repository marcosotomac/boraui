"use client";

import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { AgentMark } from "./agent-mark";
import { AiLogo, type AiBrand } from "./ai-logo";
import { RollingNumber } from "./rolling-number";

export type Job = { id: string; title: string; /** Its app, 18 pixels wide. */ logo?: ReactNode };

export type JobWorker = {
  id: string;
  name: string;
  brand?: AiBrand;
  /** What it has in its hands. */
  job?: Job;
  /** From 0 to 1, when it is known. */
  progress?: number;
};

export type JobLineProps = {
  /** What these jobs are: "Emails to answer". */
  label: string;
  /** Next in line first. */
  waiting: Job[];
  workers: JobWorker[];
  done: number;
  failed?: number;
  paused?: boolean;
  onPause?: (paused: boolean) => void;
  onRetry?: () => void;
  /** How long the line was, from the oldest moment to now. */
  depth?: number[];
  /** Something that slows it down: "OpenAI asked us to wait 9 seconds". */
  notice?: string;
  className?: string;
};

/** The work waiting for your agents, pegged on a line. Whoever is free takes the next one down. */
export function JobLine({ label, waiting, workers, done, failed = 0, paused, onPause, onRetry, depth, notice, className }: JobLineProps) {
  const root = useRef<HTMLElement>(null);
  const width = useRef(0);
  const places = useRef(new Map<string, { x: number; y: number }>());
  const shown = waiting.slice(0, 5);
  const jobs = [...shown, ...workers.flatMap((worker) => worker.job ?? [])].map((job) => job.id).join(" ");

  // The same job glides from the line to the hands that take it
  useLayoutEffect(() => {
    const el = root.current!;
    const box = el.getBoundingClientRect();
    const scale = box.width / el.offsetWidth || 1;
    const still = typeof matchMedia !== "function" || matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Another width moves everything at once, and that is not a flight
    if (width.current !== el.offsetWidth) places.current.clear();
    width.current = el.offsetWidth;
    const next = new Map<string, { x: number; y: number }>();
    for (const item of el.querySelectorAll<HTMLElement>("[data-job]")) {
      const rect = item.getBoundingClientRect();
      const at = { x: (rect.left - box.left) / scale, y: (rect.top - box.top) / scale };
      const from = places.current.get(item.dataset.job!);
      next.set(item.dataset.job!, at);
      if (still || !item.animate) continue;
      if (from && Math.hypot(from.x - at.x, from.y - at.y) > 1) item.animate([{ translate: `${from.x - at.x}px ${from.y - at.y}px`, rotate: "-5deg" }, { rotate: "3deg", offset: 0.6 }, { translate: "0 0", rotate: "0deg" }], { duration: 720, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
      else if (!from && places.current.size) item.animate([{ opacity: 0, translate: "40px -10px" }, { opacity: 1, translate: "0 0" }], { duration: 520, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
    }
    places.current = next;
  }, [jobs]);

  const top = Math.max(1, ...(depth ?? [1]));
  const tide = depth && depth.length > 1 ? depth.map((value, i) => { const [x, y] = [(i / (depth.length - 1)) * 100, 40 - (value / top) * 36]; const px = ((i - 1) / (depth.length - 1)) * 100; const py = 40 - ((depth[i - 1] ?? 0) / top) * 36; return i ? `C${(px + x) / 2} ${py} ${(px + x) / 2} ${y} ${x} ${y}` : `M${x} ${y}`; }).join("") : undefined;
  return (
    <>
      <style href="bora-job-line" precedence="default">
        {css}
      </style>
      <section ref={root} className={className ? `bora-line ${className}` : "bora-line"} aria-label={label} data-paused={paused || undefined}>
        <header>
          <div><b>{label}</b><span>{waiting.length ? <><RollingNumber value={waiting.length} /> in line</> : "Nobody in line"}</span></div>
          {onPause && <button type="button" onClick={() => onPause(!paused)}>{paused ? "Continue" : "Pause"}</button>}
        </header>
        <div className="bora-line__rope">
          <svg viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 3C28 17 72 17 100 3" /></svg>
          <ol aria-label="In line">
            {shown.map((job, i) => <li key={job.id} data-job={job.id} style={{ "--i": i } as CSSProperties}>{job.logo}<span>{job.title}</span></li>)}
          </ol>
          {waiting.length > shown.length && <small>and {waiting.length - shown.length} more</small>}
        </div>
        <ul className="bora-line__hands">
          {workers.map((worker) => (
            <li key={worker.id}>
              <span className="bora-line__who">{worker.brand ? <AiLogo brand={worker.brand} size={20} label={null} /> : <AgentMark name={worker.name} size={26} status={worker.job && !paused ? "running" : "queued"} label={null} />}{worker.name}</span>
              {worker.job ? <span key={worker.job.id} data-job={worker.job.id} className="bora-line__job" data-known={worker.progress !== undefined || undefined} style={{ "--done": worker.progress ?? 0 } as CSSProperties}>{worker.job.logo}<span>{worker.job.title}</span></span> : <span className="bora-line__free">{paused ? "Resting" : "Free"}</span>}
            </li>
          ))}
        </ul>
        {notice && <p role="status">{notice}</p>}
        <footer>
          {tide && <svg viewBox="0 0 100 42" preserveAspectRatio="none" role="img" aria-label={`Length of the line, up to ${top}, now ${depth!.at(-1)}`}><path d={`${tide}L100 42L0 42Z`} /><path d={tide} /></svg>}
          <span><b><RollingNumber value={done} /></b> done</span>
          {failed > 0 && <span className="bora-line__failed"><b><RollingNumber value={failed} /></b> failed{onRetry && <button type="button" onClick={onRetry}>Try them again</button>}</span>}
        </footer>
      </section>
    </>
  );
}

const css = `
.bora-line {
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
:where(.dark, [data-theme="dark"]) .bora-line {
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
.bora-line { box-sizing: border-box; width: 100%; max-width: 620px; padding: 20px 20px 16px; border-radius: 34px 12px 34px 12px; background: var(--_surface); color: var(--_ink); box-shadow: var(--_shadow); font-size: 14px; line-height: 20px; text-align: start; container-type: inline-size; }
.bora-line header { display: flex; align-items: start; justify-content: space-between; gap: 12px; }
.bora-line header > div { display: grid; }
.bora-line b { font-weight: 550; letter-spacing: -0.015em; }
.bora-line header span, .bora-line footer, .bora-line small, .bora-line__free { color: var(--_muted); font-size: 13px; }
.bora-line button { min-height: 34px; margin: 0; padding: 0 13px; border: 0; border-radius: 14px 5px 14px 5px; background: var(--_subtle); color: var(--_ink); font: inherit; font-size: 13px; cursor: pointer; }
.bora-line button:focus-visible { outline: 2px solid var(--_focus); outline-offset: 2px; }
.bora-line ol, .bora-line ul { margin: 0; padding: 0; color: inherit; list-style: none; }
.bora-line li { min-width: 0; margin: 0; }
.bora-line__rope { position: relative; height: 128px; margin: 14px -20px 0; }
.bora-line__rope > svg { position: absolute; top: 0; left: 0; width: 100%; height: 26px; fill: none; stroke: var(--_line); stroke-linecap: round; stroke-width: 1.500; }
.bora-line__rope > svg > path { vector-effect: non-scaling-stroke; }
.bora-line__rope ol { display: flex; justify-content: center; gap: 10px; padding: 0 20px; }
.bora-line__rope li { position: relative; display: grid; flex: 0 1 104px; align-content: start; justify-items: start; gap: 7px; box-sizing: border-box; height: 88px; margin-top: calc(19px - (var(--i) - 2) * (var(--i) - 2) * 2.300px); padding: 13px 11px 0; border-radius: 5px 5px 20px 7px; background: var(--_surface); box-shadow: var(--_shadow); font-size: 13px; line-height: 17px; transform-origin: 50% -4px; }
.bora-line:not([data-paused]) .bora-line__rope li { animation: bora-line-swing 3.200s ease-in-out calc(var(--i) * -0.7s) infinite alternate; }
.bora-line__rope li::before { content: ""; position: absolute; top: -7px; left: 50%; width: 6px; height: 14px; margin-left: -3px; border-radius: 4px 2px 4px 2px; background: var(--_warning); }
.bora-line__rope li > span { display: -webkit-box; overflow: hidden; -webkit-box-orient: vertical; -webkit-line-clamp: 2; line-clamp: 2; }
.bora-line__rope small { position: absolute; right: 20px; bottom: -4px; }
.bora-line__hands { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 230px), 1fr)); gap: 8px 14px; margin-top: 16px !important; }
.bora-line__hands li { display: grid; gap: 6px; }
.bora-line__who { display: flex; align-items: center; gap: 8px; min-height: 26px; }
.bora-line__job, .bora-line__free { position: relative; display: flex; align-items: center; gap: 9px; box-sizing: border-box; height: 40px; min-width: 0; padding: 0 13px; border-radius: 16px 6px 16px 6px; }
.bora-line__job { overflow: hidden; background: var(--_surface); box-shadow: var(--_shadow); isolation: isolate; }
.bora-line__job > span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bora-line__job::before { content: ""; position: absolute; z-index: -1; inset: 0; background: color-mix(in srgb, var(--_info) 13%, transparent); transform: translateX(-100%); animation: bora-line-pass 1.700s ease-in-out infinite; }
.bora-line__job[data-known]::before { animation: none; transform: translateX(calc((var(--done) - 1) * 100%)); transition: transform 420ms var(--_ease); }
.bora-line[data-paused] .bora-line__job::before { animation-play-state: paused; }
.bora-line__free { border: 1.500px dashed color-mix(in srgb, var(--_line) 45%, transparent); }
.bora-line > p { margin: 14px 0 0; color: var(--_warning); font-size: 13px; }
.bora-line footer { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 18px; margin-top: 18px; }
.bora-line footer > svg { flex: 1 1 140px; min-width: 0; height: 38px; overflow: visible; }
.bora-line footer > svg > path { fill: color-mix(in srgb, var(--_chart) 13%, transparent); }
.bora-line footer > svg > path + path { fill: none; stroke: var(--_chart); stroke-width: 1.750; stroke-linecap: round; vector-effect: non-scaling-stroke; }
.bora-line footer b { color: var(--_ink); font-size: 17px; }
.bora-line .bora-line__failed b { color: var(--_danger); }
.bora-line__failed button { margin-inline-start: 10px; }
@container (max-width: 440px) { .bora-line__rope li:nth-child(n + 4) { display: none; } .bora-line__rope li { margin-top: calc(19px - (var(--i) - 1) * (var(--i) - 1) * 6px); } }
@keyframes bora-line-swing { from { transform: rotate(-1.800deg); } to { transform: rotate(1.800deg); } }
@keyframes bora-line-pass { 50% { transform: none; } 100% { transform: translateX(100%); } }
@media (pointer: coarse) { .bora-line button { min-height: 44px; } }
@media (prefers-reduced-motion: reduce) { .bora-line * { animation: none !important; transition: none !important; } }
`;
