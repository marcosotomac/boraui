"use client";

import { useEffect, useState, type ReactNode } from "react";
import { ShimmerText } from "./shimmer-text";

export type ReasoningProps = {
  /** The reasoning summary your provider lets you show. */
  children?: ReactNode;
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

export function Reasoning({ children, streaming = false, startedAt, durationMs, label = "Thinking", defaultOpen = false, className }: ReasoningProps) {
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
  const title = streaming ? (
    <>
      <ShimmerText>{label}</ShimmerText>
      {now !== undefined && startedAt !== undefined && now - startedAt >= 1000 && (
        <span className="bora-reasoning__time" aria-hidden="true">{seconds(now - startedAt)}</span>
      )}
    </>
  ) : durationMs === undefined ? "Thought process" : `Thought for ${seconds(durationMs)}`;

  return (
    <>
      <style href="bora-reasoning" precedence="default">
        {css}
      </style>
      {children ? (
        <details className={className ? `bora-reasoning ${className}` : "bora-reasoning"} open={defaultOpen}>
          <summary>
            {title}
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5.8 3.6c.3 2.4 1.8 3.6 4.6 4.4-2.8.8-4.3 2-4.6 4.4" />
            </svg>
          </summary>
          <div className="bora-reasoning__body">{children}</div>
        </details>
      ) : (
        <div className={className ? `bora-reasoning ${className}` : "bora-reasoning"}>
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
.bora-reasoning summary, .bora-reasoning__row { display: flex; align-items: center; gap: 6px; width: fit-content; min-height: 28px; }
.bora-reasoning summary { border-radius: 6px; list-style: none; cursor: pointer; }
.bora-reasoning summary::-webkit-details-marker { display: none; }
.bora-reasoning summary:focus-visible { outline: 2px solid var(--_focus); outline-offset: 2px; }
.bora-reasoning summary svg { width: 14px; height: 14px; transition: transform 220ms var(--_ease); }
.bora-reasoning[open] summary svg { transform: rotate(90deg); }
.bora-reasoning__time { font-variant-numeric: tabular-nums; }
.bora-reasoning__body { margin: 4px 0 0; padding-inline-start: 12px; border-inline-start: 1px solid var(--_edge); overflow-wrap: anywhere; }
.bora-reasoning__body p { margin: 0 0 8px; }
.bora-reasoning__body p:last-child { margin: 0; }
.bora-reasoning::details-content { height: 0; overflow: clip; opacity: 0; transition: height 240ms var(--_ease), opacity 200ms, content-visibility 240ms allow-discrete; }
.bora-reasoning[open]::details-content { height: auto; opacity: 1; }
@media (hover: hover) { .bora-reasoning summary:hover { color: var(--_ink); } }
@media (pointer: coarse) { .bora-reasoning summary { min-height: 44px; } }
@media (prefers-reduced-motion: reduce) { .bora-reasoning::details-content, .bora-reasoning summary svg { transition: none; } }
`;
