"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { AgentMark, type AgentHue } from "./agent-mark";

export type KiteProgressProps = {
  /** What is moving: "Importing 2,400 contacts". */
  label: string;
  /** From 0 to 100. */
  value: number;
  /** The kite climbs while it runs, rests when paused, and falls on an error. */
  status?: "running" | "paused" | "done" | "error";
  /** Under the string: what is left, or what went wrong. */
  detail?: ReactNode;
  hue?: AgentHue;
  className?: string;
};

const HEIGHT = 124;

/** Progress as a kite on a string. Every step forward lifts it, and a stall lets it sink, so people see the pace too. */
export function KiteProgress({ label, value, status = "running", detail, hue = "blue", className }: KiteProgressProps) {
  const id = useId();
  const sky = useRef<HTMLDivElement>(null);
  const kite = useRef<HTMLSpanElement>(null);
  const string = useRef<SVGPathElement>(null);
  const tail = useRef<SVGPathElement>(null);
  const now = useRef({ x: 0, y: 0.2, vx: 0, vy: 0, wind: 0.35, last: 0 });
  const amount = Math.min(100, Math.max(0, status === "done" ? 100 : value));

  useEffect(() => {
    const state = now.current;
    state.wind = Math.min(1, state.wind + Math.max(0, amount - state.last) / 22 + 0.16);
    state.last = amount;
  }, [amount]);

  useEffect(() => {
    const state = now.current;
    const goal = () => (status === "error" ? 0 : status === "paused" ? 0.14 : status === "done" ? 0.92 : 0.26 + state.wind * 0.6);
    const paint = () => {
      if (!sky.current) return;
      const width = sky.current.offsetWidth;
      const x = 30 + (Math.max(0, width - 60) * state.x) / 100;
      const y = HEIGHT - 27 - state.y * (HEIGHT - 58);
      const pull = Math.max(-26, Math.min(26, state.vx * 0.5));
      kite.current!.style.transform = `translate(${x - 27}px, ${y - 27}px) rotate(${status === "error" ? 64 : 12 + pull * 0.7 - state.vy * 9}deg)`;
      string.current!.setAttribute("d", `M2 ${HEIGHT - 3}Q${x * 0.62} ${HEIGHT - 3 + (y - HEIGHT) * 0.08} ${x} ${y + 17}`);
      tail.current!.setAttribute("d", `M${x - 3} ${y + 21}c${-8 - pull * 0.5} 5 ${-3 - pull * 0.6} 11 ${-12 - pull * 0.8} 14s${-4 - pull * 0.3} 6 ${-13 - pull * 0.4} 5`);
    };
    if (typeof matchMedia !== "function" || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      Object.assign(state, { x: amount, y: goal(), vx: 0, vy: 0 });
      paint();
      return;
    }
    let before = performance.now();
    let frame = requestAnimationFrame(function fly(time) {
      const step = Math.min(0.04, (time - before) / 1000);
      before = time;
      state.wind *= 1 - step * 0.55; // the air calms down until the next step forward
      state.vx += ((amount - state.x) * 60 - state.vx * 13) * step;
      state.vy += ((goal() - state.y) * 34 - state.vy * 6) * step;
      state.x += state.vx * step;
      state.y += state.vy * step;
      paint();
      const calm = Math.abs(amount - state.x) + Math.abs(state.vx) + Math.abs(state.vy) + Math.abs(goal() - state.y) < 0.03 && state.wind < 0.02;
      if (!calm) frame = requestAnimationFrame(fly);
    });
    const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(paint);
    observer?.observe(sky.current!);
    return () => { cancelAnimationFrame(frame); observer?.disconnect(); };
  }, [amount, status]);

  return (
    <>
      <style href="bora-kite-progress" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-kite ${className}` : "bora-kite"} data-status={status}>
        <div className="bora-kite__words"><span id={id}>{label}</span><b>{Math.round(amount)}%</b></div>
        <div ref={sky} className="bora-kite__sky" role="progressbar" aria-labelledby={id} aria-valuenow={Math.round(amount)} aria-valuemin={0} aria-valuemax={100} aria-valuetext={status === "running" ? undefined : `${Math.round(amount)}%, ${status === "error" ? "failed" : status}`}>
          <svg aria-hidden="true"><path ref={tail} /><path ref={string} /></svg>
          <span ref={kite} className="bora-kite__kite"><span><AgentMark name="Kite" character="kite" hue={hue} size={54} label={null} status={status === "running" ? "running" : status === "paused" ? "queued" : status === "error" ? "error" : undefined} /></span></span>
          <i><i style={{ transform: `scaleX(${amount / 100})` }} /></i>
        </div>
        {detail && <div className="bora-kite__detail" role={status === "error" ? "alert" : undefined}>{detail}</div>}
      </div>
    </>
  );
}

const css = `
.bora-kite {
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
:where(.dark, [data-theme="dark"]) .bora-kite {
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
.bora-kite { width: 100%; min-width: 0; color: var(--_ink); font-size: 15px; line-height: 22px; text-align: start; }
.bora-kite__words { display: flex; justify-content: space-between; gap: 16px; }
.bora-kite__words b { font-weight: 500; font-variant-numeric: tabular-nums; }
.bora-kite__sky { position: relative; height: 124px; }
.bora-kite__sky > svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; fill: none; stroke: color-mix(in oklab, var(--_ink) 38%, transparent); stroke-width: 1.7; stroke-linecap: round; }
.bora-kite__kite { position: absolute; top: 0; left: 0; line-height: 0; }
.bora-kite__kite > span { display: block; }
.bora-kite__kite .bora-mark[data-status] { opacity: 1; }
.bora-kite[data-status="running"] .bora-kite__kite > span { animation: bora-kite-bob 2.7s ease-in-out infinite; }
.bora-kite__sky > i { position: absolute; inset: auto 0 0; height: 5px; overflow: clip; border-radius: 3px; background: color-mix(in oklab, var(--_ink) 10%, transparent); }
.bora-kite__sky > i > i { display: block; height: 100%; border-radius: 3px; background: var(--_ink); transform-origin: 0 0; transition: transform 700ms var(--_ease), background-color 300ms; }
.bora-kite[data-status="done"] .bora-kite__sky > i > i { background: var(--_success); }
.bora-kite[data-status="error"] .bora-kite__sky > i > i { background: var(--_danger); }
.bora-kite__detail { margin-top: 10px; color: var(--_muted); font-size: 14px; }
.bora-kite[data-status="error"] .bora-kite__detail { color: var(--_danger); }
@keyframes bora-kite-bob { 0%, 100% { transform: translateY(-2px) rotate(-3deg); } 50% { transform: translateY(3px) rotate(4deg); } }
@media (prefers-reduced-motion: reduce) { .bora-kite * { animation: none !important; transition: none !important; } }
`;
