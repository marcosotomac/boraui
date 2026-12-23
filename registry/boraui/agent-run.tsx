"use client";

import { useState, type ReactNode } from "react";
import { AgentTree, type AgentNode } from "./agent-tree";
import { Badge } from "./badge";
import { Button } from "./button";
import { ContextMeter } from "./context-meter";
import type { Status } from "./status-icon";
import { TaskPlan, type TaskPlanProps } from "./task-plan";
import { TraceWaterfall, type TraceSpan } from "./trace-waterfall";

export type AgentRunProps = {
  /** What the run was asked to do. */
  title: string;
  status: Status;
  /** Short facts under the title: who started it, when, total cost. */
  details?: ReactNode;
  tasks: TaskPlanProps["tasks"];
  agents: AgentNode[];
  /** Span ids that match an agent id are selected together with it. */
  spans: TraceSpan[];
  context?: { parts: { label: string; tokens: number }[]; limit: number };
  /** Shown while the run is active. */
  onStop?: () => void;
  /** Shown when the run failed. */
  onRetry?: () => void;
  className?: string;
};

export function AgentRun({ title, status, details, tasks, agents, spans, context, onStop, onRetry, className }: AgentRunProps) {
  const [selected, setSelected] = useState<string>();
  const active = status === "running" || status === "queued" || status === "waiting";
  return (
    <>
      <style href="bora-agent-run" precedence="default">
        {css}
      </style>
      <section className={className ? `bora-run ${className}` : "bora-run"} aria-label={title}>
        <header>
          <div>
            <h2>{title}</h2>
            <div className="bora-run__details">
              <Badge tone={TONE[status]}>{LABEL[status]}</Badge>
              {details}
            </div>
          </div>
          {active && onStop && <Button variant="secondary" onClick={onStop}>Stop run</Button>}
          {status === "error" && onRetry && <Button onClick={onRetry}>Run again</Button>}
        </header>
        <div className="bora-run__grid">
          <div>
            <TaskPlan tasks={tasks} />
            {context && <ContextMeter {...context} />}
          </div>
          <div>
            <AgentTree agents={agents} selectedId={selected} onSelect={(agent) => setSelected(agent.id)} />
            <TraceWaterfall spans={spans} selectedId={selected} onSelect={(span) => setSelected(span.id)} />
          </div>
        </div>
      </section>
    </>
  );
}

const LABEL: Record<Status, string> = { queued: "Queued", running: "Running", waiting: "Waiting for you", success: "Done", error: "Failed", skipped: "Skipped" };
const TONE = { queued: "neutral", running: "info", waiting: "warning", success: "success", error: "danger", skipped: "neutral" } as const;

const css = `
.bora-run {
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
:where(.dark, [data-theme="dark"]) .bora-run {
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
.bora-run { width: 100%; min-width: 0; color: var(--_ink); font-size: 13px; line-height: 20px; container-type: inline-size; }
.bora-run header { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 20px; }
.bora-run h2 { margin: 0; font-size: 18px; font-weight: 550; line-height: 26px; letter-spacing: -0.02em; text-wrap: balance; }
.bora-run__details { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; margin-top: 6px; color: var(--_muted); font-variant-numeric: tabular-nums; }
.bora-run__grid, .bora-run__grid > div { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 12px; }
@container (min-width: 760px) { .bora-run__grid { grid-template-columns: minmax(0, 2fr) minmax(0, 3fr); } }
`;
