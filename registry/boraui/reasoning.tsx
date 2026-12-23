"use client";

import { useEffect, useState, type ReactNode } from "react";
import { ShimmerText } from "./shimmer-text";

export type ReasoningProps = {
  /** The reasoning summary your provider lets you show. */
  children?: ReactNode;
  /** The same thinking as a line of steps. While streaming, the last one is the one in progress. */
  steps?: { title: string; detail?: string; logo?: ReactNode }[];
  streaming?: boolean;
  /** Epoch ms. Shows a live timer while streaming. */
  startedAt?: number;
  /** Total time in ms, shown once it ends. */
  durationMs?: number;
  /** What it is working on right now. */
  label?: string;
  defaultOpen?: boolean;
  className?: string;
};

export function Reasoning({ children, steps, streaming = false, startedAt, durationMs, label = "Thinking", defaultOpen = false, className }: ReasoningProps) {
  const [now, setNow] = useState<number>();
  useEffect(() => {
    if (!streaming || startedAt === undefined) return;
    const tick = () => setNow(Date.now());
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [streaming, startedAt]);
  const seconds = (ms: number) => {
    const total = Math.max(1, Math.round(ms / 1000));
    return total < 60 ? `${total} s` : `${Math.floor(total / 60)} min ${total % 60} s`;
  };
  const title = (
    <>
      {/* A tangle while it thinks. It pulls straight and ties a bow when it is done. */}
      <svg className="bora-reasoning__knot" viewBox="0 0 30 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path className="bora-reasoning__tangle" pathLength={1} d="M1 13C5 4 14-1 18 5s-6 14-10 9S14 2 20 6s1 12-4 9 4-9 13-5" />
        <path className="bora-reasoning__string" pathLength={1} d="M1 11c4-2.500 8-2 14-1s10 1 14-1" />
        <path className="bora-reasoning__bow" d="M15 10c-2.500-4.500-7-4.200-7-.500s4.500 4.500 7 .500Zm0 0c2.500-4.500 7-4.200 7-.500s-4.500 4.500-7 .500Z" />
      </svg>
      {streaming ? (
        <>
          <ShimmerText>{label}</ShimmerText>
          {now !== undefined && startedAt !== undefined && now - startedAt >= 1000 && (
            <span className="bora-reasoning__time" aria-hidden="true">{seconds(now - startedAt)}</span>
          )}
        </>
      ) : durationMs === undefined ? "Thought process" : `Thought for ${seconds(durationMs)}`}
    </>
  );
  const root = className ? `bora-reasoning ${className}` : "bora-reasoning";

  return (
    <>
      <style href="bora-reasoning" precedence="default">
        {css}
      </style>
      {children || steps?.length ? (
        <details className={root} open={defaultOpen} data-streaming={streaming || undefined}>
          <summary>
            {title}
            <svg className="bora-reasoning__more" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5.8 3.6c.3 2.4 1.8 3.6 4.6 4.4-2.8.8-4.3 2-4.6 4.4" />
            </svg>
          </summary>
          <div className="bora-reasoning__body">
            {!!steps?.length && (
              <ol>
                {steps.map((step, index) => (
                  <li key={index} data-live={(streaming && index === steps.length - 1) || undefined}>
                    <span className="bora-reasoning__node" aria-hidden="true">{step.logo ?? <i />}</span>
                    <strong>{step.title}</strong>
                    {step.detail && <p>{step.detail}</p>}
                  </li>
                ))}
              </ol>
            )}
            {children && <div className="bora-reasoning__text">{children}</div>}
          </div>
        </details>
      ) : (
        <div className={root} data-streaming={streaming || undefined}>
          <div className="bora-reasoning__row">{title}</div>
        </div>
      )}
    </>
  );
}

const css = `
.bora-reasoning {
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
:where(.dark, [data-theme="dark"]) .bora-reasoning {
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
.bora-reasoning { width: 100%; color: var(--_muted); font-size: 13px; line-height: 20px; interpolate-size: allow-keywords; }
.bora-reasoning summary, .bora-reasoning__row { display: flex; align-items: center; gap: 9px; width: fit-content; min-height: 32px; font-variant-numeric: tabular-nums; }
.bora-reasoning summary { border-radius: 8px; list-style: none; cursor: pointer; transition: color 180ms; }
.bora-reasoning summary::-webkit-details-marker { display: none; }
.bora-reasoning summary:focus-visible { outline: 2px solid var(--_focus); outline-offset: 2px; }
.bora-reasoning__more { width: 14px; height: 14px; margin-inline-start: -3px; transition: transform 320ms var(--_ease); }
.bora-reasoning[open] .bora-reasoning__more { transform: rotate(90deg); }
.bora-reasoning__knot { flex: none; width: 33px; height: 22px; overflow: visible; color: var(--_ink); }
.bora-reasoning__knot path { transition: stroke-dashoffset 800ms var(--_ease), opacity 320ms, scale 600ms var(--_ease); }
.bora-reasoning__tangle { stroke-dasharray: 1; stroke-dashoffset: 1; opacity: 0; }
.bora-reasoning__string { stroke-dasharray: 1; stroke-dashoffset: 0; }
.bora-reasoning__bow { fill: var(--_success); stroke: var(--_success); transform-box: fill-box; transform-origin: center; transition-delay: 260ms; }
.bora-reasoning[data-streaming] .bora-reasoning__tangle { stroke-dasharray: 0.82 0.18; stroke-dashoffset: 0; opacity: 1; animation: bora-reasoning-tangle 2.6s linear infinite; }
.bora-reasoning[data-streaming] .bora-reasoning__string { stroke-dashoffset: 1; opacity: 0; }
.bora-reasoning[data-streaming] .bora-reasoning__bow { scale: 0; opacity: 0; transition-delay: 0ms; }
.bora-reasoning__body { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; padding: 10px 0 6px; overflow-wrap: anywhere; }
.bora-reasoning__body p { margin: 0 0 8px; text-wrap: pretty; }
.bora-reasoning__body p:last-child { margin: 0; }
.bora-reasoning__text { padding: 12px 16px; border-radius: 20px 7px 20px 7px; background: var(--_subtle); }
.bora-reasoning ol { margin: 0; padding: 0; list-style: none; }
.bora-reasoning li { position: relative; padding: 2px 0 16px 47px; animation: bora-reasoning-step 480ms var(--_ease) backwards; }
.bora-reasoning li:last-child { padding-bottom: 2px; }
.bora-reasoning li:not(:last-child)::before { content: ""; position: absolute; top: 24px; bottom: -2px; left: 16px; width: 1.5px; border-radius: 2px; background: var(--_line); opacity: 0.4; transform-origin: top; animation: bora-reasoning-thread 520ms var(--_ease) backwards; }
.bora-reasoning li strong { display: block; color: var(--_ink); font-weight: 500; }
.bora-reasoning__node { position: absolute; top: 1px; left: 6px; display: grid; place-items: center; width: 22px; height: 22px; }
.bora-reasoning__node > :not(i) { max-width: 18px; max-height: 18px; }
.bora-reasoning__node i { width: 9px; height: 9px; border-radius: 6px 2px 6px 2px; background: var(--_success); transition: background-color 240ms; }
.bora-reasoning [data-live] i { background: var(--_info); animation: bora-reasoning-sway 1.6s ease-in-out infinite; }
.bora-reasoning::details-content { height: 0; overflow: clip; opacity: 0; transition: height 360ms var(--_ease), opacity 240ms, content-visibility 360ms allow-discrete; }
.bora-reasoning[open]::details-content { height: auto; opacity: 1; }
@media (hover: hover) { .bora-reasoning summary:hover { color: var(--_ink); } }
@media (pointer: coarse) { .bora-reasoning summary { min-height: 44px; } }
@keyframes bora-reasoning-tangle { to { stroke-dashoffset: -1; } }
@keyframes bora-reasoning-step { from { opacity: 0; transform: translateY(-6px); } }
@keyframes bora-reasoning-thread { from { scale: 1 0; } }
@keyframes bora-reasoning-sway { 0%, 100% { transform: rotate(-18deg); } 50% { transform: rotate(24deg) scale(1.15); } }
@media (prefers-reduced-motion: reduce) { .bora-reasoning::details-content, .bora-reasoning svg, .bora-reasoning path { transition: none !important; } .bora-reasoning *, .bora-reasoning li::before { animation: none !important; } }
`;
