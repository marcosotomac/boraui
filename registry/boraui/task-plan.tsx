"use client";

import type { ReactNode } from "react";
import { StatusIcon, type Status } from "./status-icon";

export type TaskPlanProps = {
  title?: string;
  /** Keep each id stable while the plan changes. */
  tasks: { id: string; title: string; status: Status; note?: ReactNode }[];
  className?: string;
};

export function TaskPlan({ title = "Plan", tasks, className }: TaskPlanProps) {
  const done = tasks.filter((task) => task.status === "success" || task.status === "skipped").length;
  return (
    <>
      <style href="bora-task-plan" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-plan ${className}` : "bora-plan"}>
        <div className="bora-plan__header">
          <span>{title}</span>
          <span className="bora-plan__count">{tasks.length ? `${done} of ${tasks.length} done` : "No steps yet"}</span>
        </div>
        {tasks.length > 0 && (
          <ol>
            {tasks.map((task) => (
              <li key={task.id} data-status={task.status} aria-current={task.status === "running" ? "step" : undefined}>
                <StatusIcon status={task.status} />
                <span className="bora-plan__text">
                  <span>{task.title}</span>
                  {task.note != null && <span className="bora-plan__note">{task.note}</span>}
                </span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </>
  );
}

const css = `
.bora-plan {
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
:where(.dark, [data-theme="dark"]) .bora-plan {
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
.bora-plan { box-sizing: border-box; width: 100%; padding: 12px 14px; border-radius: var(--_radius-card); background: var(--_surface); color: var(--_ink); box-shadow: var(--_shadow); font-size: 13px; line-height: 20px; overflow-wrap: anywhere; }
.bora-plan__header { display: flex; justify-content: space-between; gap: 12px; font-weight: 550; }
.bora-plan__count { color: var(--_muted); font-weight: 400; font-variant-numeric: tabular-nums; }
.bora-plan ol { margin: 6px 0 0; padding: 0; list-style: none; }
.bora-plan li { display: flex; gap: 8px; padding: 5px 0; animation: bora-plan-in 220ms var(--_ease); }
.bora-plan li > span:first-of-type { margin-top: 2px; }
.bora-plan__text { min-width: 0; color: var(--_muted); transition: color 200ms; }
.bora-plan__text > span { display: block; }
.bora-plan li[data-status="running"] .bora-plan__text > span:first-child, .bora-plan li[data-status="waiting"] .bora-plan__text > span:first-child { color: var(--_ink); font-weight: 500; }
.bora-plan li[data-status="error"] .bora-plan__text > span:first-child { color: var(--_ink); }
.bora-plan li[data-status="error"] .bora-plan__note { color: var(--_danger); }
.bora-plan li[data-status="skipped"] .bora-plan__text > span:first-child { text-decoration: line-through; }
@keyframes bora-plan-in { from { opacity: 0; transform: translateY(4px); } }
@media (prefers-reduced-motion: reduce) { .bora-plan li { animation: none; } }
`;
