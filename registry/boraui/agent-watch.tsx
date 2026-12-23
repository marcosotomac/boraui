"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { AgentMark } from "./agent-mark";
import { AiLogo, type AiBrand } from "./ai-logo";

export type WatchedStep = { title: string; /** The logo of its tool, 18 pixels wide. */ logo?: ReactNode; /** How long it took, in milliseconds. */ ms?: number };

export type AgentWatchProps = {
  agent: string;
  /** What it was asked to do: "Release 3.2 of the web app". */
  job: string;
  brand?: AiBrand;
  status: "running" | "paused" | "waiting" | "done" | "error";
  /** Finished steps, oldest first. */
  steps: WatchedStep[];
  /** The step in hand, and when it began. */
  now?: WatchedStep & { startedAt: number };
  /** How many steps it expects, to draw the ones to come. */
  total?: number;
  /** What it has cost so far, already formatted. */
  cost?: string;
  /** The exact thing it wants to run, waiting for a yes. */
  ask?: { command: string; onAllow: () => void; onDeny: () => void };
  onPause?: () => void;
  onResume?: () => void;
  onStop?: () => void;
  className?: string;
};

const clock = (ms: number) => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")}`;

/** One agent kept in view while you do something else. Each finished step ties a bow on its tail. */
export function AgentWatch({ agent, job, brand, status, steps, now, total, cost, ask, onPause, onResume, onStop, className }: AgentWatchProps) {
  const [time, setTime] = useState<number>();
  const ticking = status === "running" && now;
  useEffect(() => {
    if (!ticking) return;
    const tick = () => setTime(Date.now());
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [ticking]);
  const card = useRef<HTMLElement>(null);
  // The buttons go away with the answer, so the card keeps the focus
  const answer = (say: () => void) => () => { card.current?.focus(); say(); };
  const count = Math.max(total ?? 0, steps.length + (now ? 1 : 0), 1);
  const word = { running: now?.title ?? "Working", paused: "Paused", waiting: "Needs your yes", done: "Done", error: "It stopped" }[status];
  const wave = (x: number) => 22 + 9 * Math.sin(x / 26);
  const spot = (i: number) => 18 + ((i + 0.5) / count) * 264;
  function onKeyDown(event: KeyboardEvent) {
    if (!ask || event.target !== event.currentTarget) return;
    if (event.key.toLowerCase() === "y") ask.onAllow();
    if (event.key.toLowerCase() === "n") ask.onDeny();
  }
  return (
    <>
      <style href="bora-agent-watch" precedence="default">
        {css}
      </style>
      <article ref={card} className={className ? `bora-watch ${className}` : "bora-watch"} data-status={status} aria-label={`${agent}: ${job}`} tabIndex={ask ? 0 : -1} onKeyDown={onKeyDown}>
        <header>
          <AgentMark name={agent} status={{ running: "running", paused: "queued", waiting: "waiting", done: "success", error: "error" }[status] as "running"} size={46} label={null} />
          <div><b>{agent}{brand && <AiLogo brand={brand} size={14} />}</b><span>{job}</span></div>
          {cost && <span className="bora-watch__cost">{cost}</span>}
        </header>
        <svg className="bora-watch__tail" viewBox="0 0 300 44" role="img" aria-label={`${steps.length} of ${count} steps done`}>
          <path d={Array.from({ length: 61 }, (_, i) => `${i ? "L" : "M"}${i * 5} ${wave(i * 5).toFixed(1)}`).join("")} />
          {Array.from({ length: count }, (_, i) => (
            <g key={i} transform={`translate(${spot(i).toFixed(1)} ${wave(spot(i)).toFixed(1)}) rotate(${(Math.cos(spot(i) / 26) * 18).toFixed(1)})`}>
              <path className="bora-watch__bow" data-state={i < steps.length ? "done" : i === steps.length && now ? "now" : undefined} d="M0 0C-3-7-11-8-12-3S-6 5 0 0C3 7 11 8 12 3S6-5 0 0Z" />
            </g>
          ))}
        </svg>
        {ask && status === "waiting" ? (
          <div className="bora-watch__ask">
            <p>It wants to run</p>
            <code>{ask.command}</code>
            <div><button type="button" onClick={answer(ask.onAllow)}>Allow<kbd aria-hidden="true">Y</kbd></button><button type="button" onClick={answer(ask.onDeny)}>Not this<kbd aria-hidden="true">N</kbd></button></div>
          </div>
        ) : (
          <>
            <p className="bora-watch__now" role="status">{status === "running" && now?.logo}<span key={word}>{word}</span>{ticking && <time aria-hidden="true">{clock(time ? Math.max(0, time - now.startedAt) : 0)}</time>}</p>
            {steps.length > 0 && <ol>{steps.slice(-2).reverse().map((step, i) => <li key={steps.length - i} style={{ "--i": i } as CSSProperties}>{step.logo}<span>{step.title}</span>{step.ms !== undefined && <time>{(step.ms / 1000).toFixed(1)} s</time>}</li>)}</ol>}
          </>
        )}
        {(status === "running" || status === "paused") && (onPause || onResume || onStop) && (
          <footer>
            {status === "running" ? onPause && <button type="button" onClick={onPause}>Pause</button> : onResume && <button type="button" onClick={onResume}>Continue</button>}
            {onStop && <button type="button" onClick={onStop}>Stop</button>}
          </footer>
        )}
      </article>
    </>
  );
}

const css = `
.bora-watch {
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
:where(.dark, [data-theme="dark"]) .bora-watch {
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
.bora-watch { box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; width: 100%; max-width: 348px; padding: 18px; border-radius: 34px 12px 34px 12px; background: var(--_surface); color: var(--_ink); box-shadow: var(--_shadow); font-size: 14px; line-height: 20px; text-align: start; }
.bora-watch:focus-visible { outline: 2px solid var(--_focus); outline-offset: 3px; }
.bora-watch header { display: flex; align-items: center; gap: 12px; }
.bora-watch header > div { display: grid; flex: 1; min-width: 0; }
.bora-watch header b { display: flex; align-items: center; gap: 7px; font-size: 15px; font-weight: 550; letter-spacing: -0.015em; }
.bora-watch header div > span, .bora-watch li > span { overflow: hidden; color: var(--_muted); text-overflow: ellipsis; white-space: nowrap; }
.bora-watch__cost { align-self: start; color: var(--_muted); font-size: 13px; font-variant-numeric: tabular-nums; }
.bora-watch__tail { display: block; width: 100%; overflow: visible; }
.bora-watch__tail > path { fill: none; stroke: var(--_line); stroke-linecap: round; stroke-opacity: 0.55; stroke-width: 1.500; }
.bora-watch__bow { fill: var(--_surface); stroke: var(--_line); stroke-opacity: 0.6; stroke-width: 1.500; }
.bora-watch__bow[data-state="done"] { fill: var(--_success); stroke: none; animation: bora-watch-tie 620ms cubic-bezier(0.3, 1.800, 0.5, 1); }
.bora-watch__bow[data-state="now"] { stroke: var(--_info); stroke-opacity: 1; stroke-width: 2; fill: color-mix(in srgb, var(--_info) 18%, var(--_surface)); }
.bora-watch[data-status="running"] .bora-watch__bow[data-state="now"] { animation: bora-watch-flap 900ms ease-in-out infinite alternate; }
.bora-watch[data-status="waiting"] .bora-watch__bow[data-state="now"] { stroke: var(--_warning); fill: color-mix(in srgb, var(--_warning) 20%, var(--_surface)); }
.bora-watch[data-status="error"] .bora-watch__bow[data-state="now"] { stroke: var(--_danger); fill: color-mix(in srgb, var(--_danger) 20%, var(--_surface)); }
.bora-watch p, .bora-watch ol { margin: 0; padding: 0; }
.bora-watch__now, .bora-watch li { display: flex; align-items: center; gap: 9px; min-width: 0; }
.bora-watch__now > span { flex: 1; min-width: 0; overflow: hidden; font-weight: 550; text-overflow: ellipsis; white-space: nowrap; animation: bora-watch-in 420ms var(--_ease); }
.bora-watch time { flex: none; color: var(--_muted); font-size: 13px; font-variant-numeric: tabular-nums; }
.bora-watch ol { display: grid; gap: 5px; min-height: 45px; align-content: start; color: inherit; list-style: none; }
.bora-watch li { margin: 0; animation: bora-watch-in 420ms var(--_ease); }
.bora-watch li:nth-child(2) { opacity: 0.72; }
.bora-watch li > span { flex: 1; }
.bora-watch__ask { display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; }
.bora-watch__ask code { padding: 10px 13px; overflow-wrap: anywhere; border-radius: 16px 6px 16px 6px; background: var(--_subtle); font-family: ui-monospace, "SF Mono", Menlo, monospace; font-size: 12.500px; }
.bora-watch__ask > div, .bora-watch footer { display: flex; gap: 8px; margin-top: 4px; }
.bora-watch button { display: inline-flex; align-items: center; gap: 9px; min-height: 34px; margin: 0; padding: 0 14px; border: 0; border-radius: 14px 5px 14px 5px; background: var(--_subtle); color: inherit; font: inherit; font-size: 13px; cursor: pointer; }
.bora-watch__ask button { flex: 1; justify-content: center; min-height: 38px; }
.bora-watch__ask button:first-child { background: var(--_primary); color: var(--_on-primary); }
.bora-watch button:focus-visible { outline: 2px solid var(--_focus); outline-offset: 2px; }
.bora-watch kbd { font: inherit; font-size: 12px; opacity: 0.72; }
@keyframes bora-watch-tie { from { transform: scale(0) rotate(-60deg); } }
@keyframes bora-watch-flap { from { transform: rotate(-11deg) scale(0.94); } to { transform: rotate(11deg) scale(1.08); } }
@keyframes bora-watch-in { from { opacity: 0; transform: translateY(9px); } }
@media (pointer: coarse) { .bora-watch button { min-height: 44px; } .bora-watch kbd { display: none; } }
@media (prefers-reduced-motion: reduce) { .bora-watch * { animation: none !important; } }
`;
