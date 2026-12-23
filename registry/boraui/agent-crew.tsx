"use client";

import { useMemo, useState } from "react";
import { AgentIcon } from "./agent-icon";
import { AgentMark } from "./agent-mark";
import { AiLogo, type AiBrand } from "./ai-logo";
import { AppLogo, type AppName } from "./app-logo";
import { Badge } from "./badge";
import { Button } from "./button";
import { EmptyState } from "./empty-state";
import { SegmentedControl } from "./segmented-control";
import { StatusIcon, type Status } from "./status-icon";

export type CrewMember = {
  id: string;
  /** Name of the agent. Drives its wind mark. */
  name: string;
  /** Role or specialty, like "Researcher" or "QA". */
  role: string;
  /** What this agent is working on right now. */
  task: string;
  status: Status;
  /** Model label, like "Claude Opus" or "Codex". */
  model?: string;
  /** Official AI brand logo for the model powering this agent. */
  brand?: AiBrand;
  /** Real connected apps this agent is working across. */
  apps?: AppName[];
  /** Elapsed time in milliseconds. */
  durationMs?: number;
  /** Spend for this agent in the crew's currency. */
  cost?: number;
};

export type AgentCrewProps = {
  /** Crew or mission name. */
  title?: string;
  /** Agents currently assigned to the work. */
  members: CrewMember[];
  /** Currently selected member id. */
  selectedId?: string;
  /** Called when the person opens an agent to inspect it. */
  onSelect?: (member: CrewMember) => void;
  /** Called when the person pauses or stops a running agent. */
  onInterrupt?: (member: CrewMember) => void | Promise<void>;
  /** Called when the person retries or resumes a failed or skipped agent. */
  onResume?: (member: CrewMember) => void | Promise<void>;
  /** ISO currency code. Defaults to USD. */
  currency?: string;
  className?: string;
};

/** Live roster of agents working together, with status filters, spend and per-agent control. */
export function AgentCrew({
  title = "Agent crew",
  members,
  selectedId,
  onSelect,
  onInterrupt,
  onResume,
  currency = "USD",
  className,
}: AgentCrewProps) {
  const [filter, setFilter] = useState<"all" | "active" | "attention">("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const money = useMemo(
    () => new Intl.NumberFormat("en-US", { style: "currency", currency, minimumFractionDigits: 2, maximumFractionDigits: 3 }),
    [currency],
  );

  const activeCount = members.filter((m) => m.status === "running" || m.status === "queued").length;
  const attentionCount = members.filter((m) => m.status === "waiting" || m.status === "error").length;
  const totalCost = members.reduce((sum, m) => sum + (m.cost ?? 0), 0);
  const hasCost = members.some((m) => m.cost !== undefined);

  const visible = members.filter((m) => {
    if (filter === "active") return m.status === "running" || m.status === "queued";
    if (filter === "attention") return m.status === "waiting" || m.status === "error";
    return true;
  });

  async function act(member: CrewMember, fn: (m: CrewMember) => void | Promise<void>) {
    if (busyId) return;
    setBusyId(member.id);
    setError(null);
    try {
      await fn(member);
    } catch (caught) {
      setError(caught instanceof Error && caught.message ? caught.message : `Could not update ${member.name}. Try again.`);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <style href="bora-agent-crew" precedence="default">
        {css}
      </style>
      <section className={className ? `bora-crew ${className}` : "bora-crew"} aria-label={title}>
        <header className="bora-crew__head">
          <div className="bora-crew__title">
            <h2>{title}</h2>
            <div className="bora-crew__summary">
              <span>{activeCount} running</span>
              {attentionCount > 0 && <Badge tone="warning">{attentionCount} needs attention</Badge>}
              {hasCost && <span>{money.format(totalCost)} total</span>}
            </div>
          </div>
          {members.length > 0 && (
            <SegmentedControl
              label="Filter agents"
              value={filter}
              onChange={(next) => setFilter(next as "all" | "active" | "attention")}
              options={[
                { value: "all", label: `All (${members.length})` },
                { value: "active", label: `Active (${activeCount})` },
                { value: "attention", label: `Attention (${attentionCount})` },
              ]}
            />
          )}
        </header>

        {error && <p className="bora-crew__error" role="alert">{error}</p>}

        {members.length === 0 ? (
          <EmptyState title="No agents assigned" description="When agents join this workspace, their live tasks and spend appear here." />
        ) : visible.length === 0 ? (
          <EmptyState
            title="No agents in this view"
            description="Switch back to see the full crew."
            action={<Button variant="secondary" size="sm" onClick={() => setFilter("all")}>Show all</Button>}
          />
        ) : (
          <ul className="bora-crew__list">
            {visible.map((member) => {
              const selected = member.id === selectedId;
              const running = member.status === "running" || member.status === "queued";
              const recoverable = member.status === "error" || member.status === "skipped";
              return (
                <li key={member.id} className="bora-crew__card" data-selected={selected || undefined}>
                  <div className="bora-crew__top">
                    <AgentMark name={member.name} status={member.status} size={36} label={null} />
                    <div className="bora-crew__who">
                      <div className="bora-crew__name-row">
                        {onSelect ? (
                          <button type="button" className="bora-crew__name-btn" aria-current={selected ? "true" : undefined} onClick={() => onSelect(member)}>
                            {member.name}
                          </button>
                        ) : (
                          <span className="bora-crew__name">{member.name}</span>
                        )}
                        <span className="bora-crew__role">{member.role}</span>
                      </div>
                      <p className="bora-crew__task">{member.task}</p>
                      {member.apps && member.apps.length > 0 && (
                        <div className="bora-crew__apps">
                          {member.apps.map((app) => (
                            <span key={app} className="bora-crew__app"><AppLogo app={app} size={14} /></span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="bora-crew__foot">
                    <span className="bora-crew__status">
                      <StatusIcon status={member.status} label={null} />
                      <span>{STATUS_LABEL[member.status]}</span>
                    </span>
                    <span className="bora-crew__meta">
                      {member.model && (
                        <span className="bora-crew__model">
                          {member.brand && <AiLogo brand={member.brand} size={13} label={null} />}
                          <span>{member.model}</span>
                        </span>
                      )}
                      {member.durationMs !== undefined && <span>{formatDuration(member.durationMs)}</span>}
                      {member.cost !== undefined && <span>{money.format(member.cost)}</span>}
                    </span>
                    <span className="bora-crew__actions">
                      {running && onInterrupt && (
                        <Button
                          size="sm"
                          variant="ghost"
                          icon={<AgentIcon name="interrupt" size={14} />}
                          loading={busyId === member.id}
                          disabled={busyId !== null && busyId !== member.id}
                          aria-label={`Stop ${member.name}`}
                          onClick={() => act(member, onInterrupt)}
                        >
                          Stop
                        </Button>
                      )}
                      {recoverable && onResume && (
                        <Button
                          size="sm"
                          variant="secondary"
                          icon={<AgentIcon name="replay" size={14} />}
                          loading={busyId === member.id}
                          disabled={busyId !== null && busyId !== member.id}
                          aria-label={`Retry ${member.name}`}
                          onClick={() => act(member, onResume)}
                        >
                          Retry
                        </Button>
                      )}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}

const STATUS_LABEL: Record<Status, string> = {
  queued: "Queued",
  running: "Running",
  waiting: "Waiting for you",
  success: "Done",
  error: "Failed",
  skipped: "Paused",
};

function formatDuration(ms: number) {
  if (ms < 1000) return `${Math.round(ms)} ms`;
  if (ms < 59_950) return `${(ms / 1000).toFixed(1)} s`;
  const seconds = Math.round(ms / 1000);
  return `${Math.floor(seconds / 60)}m ${String(seconds % 60).padStart(2, "0")}s`;
}

const css = `
.bora-crew {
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
:where(.dark, [data-theme="dark"]) .bora-crew {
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
.bora-crew { width: 100%; min-width: 0; color: var(--_ink); font-size: 13px; line-height: 20px; container-type: inline-size; }
.bora-crew__head { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 12px 16px; margin-bottom: 14px; }
.bora-crew h2 { margin: 0; font-size: 17px; font-weight: 550; line-height: 24px; letter-spacing: -0.015em; }
.bora-crew__summary { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; margin-top: 4px; color: var(--_muted); font-size: 12px; font-variant-numeric: tabular-nums; }
.bora-crew__error { margin: 0 0 12px; color: var(--_danger); font-size: 12px; }
.bora-crew__list { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; margin: 0; padding: 0; list-style: none; }
@container (min-width: 620px) { .bora-crew__list { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
.bora-crew__card { display: flex; flex-direction: column; gap: 12px; padding: 14px 16px; border-radius: var(--_radius-card); background: var(--_surface); box-shadow: var(--_shadow); animation: bora-crew-in 320ms var(--_ease); transition: box-shadow 300ms var(--_ease), transform 300ms var(--_ease), background-color 220ms; }
.bora-crew__card[data-selected] { box-shadow: 0 0 0 1.5px var(--_ink), 0 12px 30px -14px rgb(0 0 0 / 0.16); }
.bora-crew__top { display: flex; align-items: flex-start; gap: 11px; min-width: 0; }
.bora-crew__who { flex: 1; min-width: 0; }
.bora-crew__name-row { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 8px; }
.bora-crew__name, .bora-crew__name-btn { font-weight: 550; color: var(--_ink); overflow-wrap: anywhere; }
.bora-crew__name-btn { margin: -2px -4px; padding: 2px 4px; border: 0; border-radius: 6px; background: none; font: inherit; font-weight: 550; text-align: start; cursor: pointer; }
.bora-crew__name-btn:focus-visible { outline: 2px solid var(--_focus); outline-offset: 1px; }
.bora-crew__role { color: var(--_muted); font-size: 12px; }
.bora-crew__task { margin: 2px 0 0; color: var(--_muted); font-size: 12px; line-height: 18px; text-wrap: pretty; overflow-wrap: anywhere; }
.bora-crew__apps { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
.bora-crew__app { display: inline-grid; place-items: center; width: 24px; height: 24px; border-radius: 8px; background: var(--_subtle); }
.bora-crew__foot { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; margin-top: auto; padding-top: 10px; border-top: 1px solid var(--_edge); font-size: 12px; }
.bora-crew__status { display: inline-flex; align-items: center; gap: 6px; font-weight: 500; }
.bora-crew__meta { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; color: var(--_muted); font-variant-numeric: tabular-nums; }
.bora-crew__model { display: inline-flex; align-items: center; gap: 5px; }
.bora-crew__actions { margin-inline-start: auto; display: inline-flex; gap: 6px; }
@keyframes bora-crew-in { from { opacity: 0; transform: translateY(6px); } }
@media (hover: hover) {
  .bora-crew__card:hover { transform: translateY(-2px); box-shadow: var(--_shadow-float); }
  .bora-crew__name-btn:hover { background: var(--_subtle); }
}
@media (prefers-reduced-motion: reduce) { .bora-crew__card { animation: none; transition: none; transform: none; } }
`;
