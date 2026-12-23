"use client";

import type { ReactNode } from "react";
import { AgentMark } from "./agent-mark";

export type HandoffStatus = "passing" | "accepted" | "returned";

export type HandoffCardProps = {
  /** The agent that lets go of the work. */
  from: string;
  /** The agent, or person, that takes it. */
  to: string;
  /** What the next one has to do. */
  task: string;
  status: HandoffStatus;
  /** Why it was passed on, or why it came back. */
  reason?: ReactNode;
  /** What travels with the task. Nothing else is known to the next agent. */
  carries?: { label: string; detail?: string }[];
  className?: string;
};

/** The moment one agent gives its work to another, and exactly what goes with it. */
export function HandoffCard({ from, to, task, status, reason, carries, className }: HandoffCardProps) {
  return (
    <>
      <style href="bora-handoff-card" precedence="default">
        {css}
      </style>
      <div role="group" aria-label={`Handoff from ${from} to ${to}`} className={className ? `bora-handoff ${className}` : "bora-handoff"} data-status={status}>
        <div className="bora-handoff__route">
          <span className="bora-handoff__agent"><AgentMark name={from} size={44} label={null} />{from}</span>
          <svg className="bora-handoff__wind" viewBox="0 0 120 32" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
            <path className="bora-handoff__calm" d={WIND.join("")} />
            {WIND.map((d) => <path key={d} pathLength="1" d={d} />)}
          </svg>
          <span className="bora-handoff__agent"><AgentMark name={to} status={status === "accepted" ? "running" : undefined} size={44} label={null} />{to}</span>
        </div>
        <p className="bora-handoff__status" role="status">{status === "passing" ? `Passing to ${to}` : status === "accepted" ? `${to} took over` : `${to} sent it back`}</p>
        <p className="bora-handoff__task">{task}</p>
        {reason != null && <p className="bora-handoff__reason">{reason}</p>}
        {carries && carries.length > 0 && (
          <ul aria-label="Goes along">
            {carries.map((item) => (
              <li key={item.label}><span>{item.label}</span>{item.detail && <span>{item.detail}</span>}</li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}

const WIND = ["M2 7c20-8 38 8 58 0s38-8 58 0", "M2 16c20-8 38 8 58 0s38-8 58 0", "M2 25c20-8 38 8 58 0s38-8 58 0"];

const css = `
.bora-handoff {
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
:where(.dark, [data-theme="dark"]) .bora-handoff {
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
.bora-handoff { box-sizing: border-box; width: 100%; padding: 20px; border-radius: var(--_radius-card); background: var(--_surface); color: var(--_ink); box-shadow: var(--_shadow); font-size: 13px; line-height: 20px; }
.bora-handoff p { margin: 0; overflow-wrap: anywhere; }
.bora-handoff__route { display: grid; grid-template-columns: minmax(0, 1fr) minmax(48px, 120px) minmax(0, 1fr); align-items: start; margin-bottom: 18px; }
.bora-handoff__agent { display: grid; gap: 6px; justify-items: center; min-width: 0; overflow-wrap: anywhere; font-weight: 500; text-align: center; }
.bora-handoff__wind { width: 100%; height: 32px; margin-top: 6px; color: var(--_muted); mask-image: linear-gradient(90deg, transparent, #000 22% 78%, transparent); transition: color 400ms, opacity 400ms; }
.bora-handoff[data-status="passing"] .bora-handoff__wind { color: var(--_ink); }
.bora-handoff .bora-handoff__calm { opacity: 0; }
.bora-handoff[data-status="passing"] .bora-handoff__calm { opacity: 0.22; }
.bora-handoff[data-status="passing"] .bora-handoff__wind path:not(.bora-handoff__calm) { stroke-dasharray: 0.4 0.6; animation: bora-handoff-gust 1.9s linear infinite; }
.bora-handoff .bora-handoff__wind path:nth-child(3) { animation-delay: -1.3s; }
.bora-handoff .bora-handoff__wind path:nth-child(4) { animation-delay: -0.6s; }
.bora-handoff[data-status="accepted"] .bora-handoff__wind { opacity: 0.45; }
.bora-handoff[data-status="returned"] .bora-handoff__wind { color: var(--_danger); }
.bora-handoff[data-status="returned"] .bora-handoff__wind path { stroke-dasharray: 0.04 0.06; }
.bora-handoff__status { color: var(--_muted); }
.bora-handoff[data-status="returned"] .bora-handoff__status { color: var(--_danger); }
.bora-handoff__task { font-size: 15px; font-weight: 500; line-height: 22px; letter-spacing: -0.01em; text-wrap: pretty; }
.bora-handoff__reason { color: var(--_muted); text-wrap: pretty; }
.bora-handoff ul { display: block; color: inherit; margin: 14px 0 0; padding: 8px 12px; border-radius: var(--_radius); background: var(--_subtle); list-style: none; }
.bora-handoff li { display: flex; justify-content: space-between; gap: 16px; padding: 3px 0; }
.bora-handoff li span { min-width: 0; overflow-wrap: anywhere; }
.bora-handoff li span + span { color: var(--_muted); font-variant-numeric: tabular-nums; text-align: end; }
@keyframes bora-handoff-gust { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@media (prefers-reduced-motion: reduce) { .bora-handoff .bora-handoff__wind path { animation: none !important; } .bora-handoff__wind { transition: none; } }
`;
