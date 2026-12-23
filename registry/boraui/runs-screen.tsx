"use client";

import { useMemo, useRef, useState, type ReactNode } from "react";
import { AgentIcon } from "./agent-icon";
import { AgentMark } from "./agent-mark";
import { AgentRun, type AgentRunProps } from "./agent-run";
import { AiLogo, type AiBrand } from "./ai-logo";
import { AppLogo, appTitle, type AppName } from "./app-logo";
import { Button } from "./button";
import { EmptyState } from "./empty-state";
import { SegmentedControl } from "./segmented-control";
import { StatusIcon } from "./status-icon";

export type RunRecord = Pick<AgentRunProps, "title" | "status" | "details" | "tasks" | "agents" | "spans" | "context"> & {
  id: string;
  /** Lead agent name. */
  agent: string;
  /** Official AI brand logo for the model running this job. */
  brand?: AiBrand;
  /** Connected apps touched during this run. */
  apps?: AppName[];
  /** Relative timestamp, like "4 min ago". */
  started: string;
  /** Elapsed time in milliseconds. */
  durationMs?: number;
  /** Total cost of the run. */
  cost?: number;
};

export type RunsScreenProps = {
  /** Workspace or page label. */
  title?: string;
  /** Runs ordered newest first. */
  runs: RunRecord[];
  /** Currently inspected run id. */
  runId?: string;
  onRunChange?: (id: string) => void;
  /** Called to start a new run. */
  onNewRun?: () => void;
  /** Called to stop an active run. */
  onStopRun?: (id: string) => void;
  /** Called to retry a failed run. */
  onRetryRun?: (id: string) => void;
  /** Extra panels shown below the selected run, such as checkpoints or token flow. */
  renderExtra?: (run: RunRecord) => ReactNode;
  /** ISO currency code. Defaults to USD. */
  currency?: string;
  className?: string;
};

/** Master-detail workbench for monitoring active and completed agent runs. */
export function RunsScreen({
  title = "Agent runs",
  runs,
  runId,
  onRunChange,
  onNewRun,
  onStopRun,
  onRetryRun,
  renderExtra,
  currency = "USD",
  className,
}: RunsScreenProps) {
  const [internalId, setInternalId] = useState<string | undefined>(runId ?? runs[0]?.id);
  const [filter, setFilter] = useState<"all" | "live" | "failed">("all");
  const [query, setQuery] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawer = useRef<HTMLDialogElement>(null);

  const money = useMemo(
    () => new Intl.NumberFormat("en-US", { style: "currency", currency, minimumFractionDigits: 2, maximumFractionDigits: 3 }),
    [currency],
  );

  const activeId = runId ?? internalId;
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return runs.filter((run) => {
      if (filter === "live" && run.status !== "running" && run.status !== "waiting" && run.status !== "queued") return false;
      if (filter === "failed" && run.status !== "error") return false;
      if (!q) return true;
      return run.title.toLowerCase().includes(q) || run.agent.toLowerCase().includes(q);
    });
  }, [runs, filter, query]);

  const current = runs.find((run) => run.id === activeId) ?? filtered[0] ?? runs[0];

  function openDrawer() {
    setDrawerOpen(true);
    requestAnimationFrame(() => drawer.current?.showModal?.());
  }

  function closeDrawer() {
    drawer.current?.close?.();
    setDrawerOpen(false);
  }

  function selectRun(id: string) {
    setInternalId(id);
    onRunChange?.(id);
    closeDrawer();
  }

  const listPanel = (
    <div className="bora-runs__rail">
      <div className="bora-runs__rail-head">
        <h2>{title}</h2>
        {onNewRun && (
          <Button size="sm" variant="secondary" icon={<AgentIcon name="agent" size={14} />} onClick={onNewRun}>
            New run
          </Button>
        )}
      </div>

      <label className="bora-runs__search">
        <AgentIcon name="retrieve" size={14} />
        <input
          type="search"
          value={query}
          placeholder="Search runs or agents…"
          aria-label="Search runs"
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>

      <SegmentedControl
        label="Filter runs"
        value={filter}
        onChange={(next) => setFilter(next as "all" | "live" | "failed")}
        options={[
          { value: "all", label: "All" },
          { value: "live", label: "Live" },
          { value: "failed", label: "Failed" },
        ]}
      />

      <nav className="bora-runs__nav" aria-label="Run list">
        {filtered.length === 0 ? (
          <div className="bora-runs__rail-empty">
            <p>{runs.length === 0 ? "No runs recorded yet." : "No runs match your filter."}</p>
            {(query || filter !== "all") && (
              <Button size="sm" variant="ghost" onClick={() => { setQuery(""); setFilter("all"); }}>
                Reset filters
              </Button>
            )}
          </div>
        ) : (
          <ul>
            {filtered.map((run) => {
              const selected = current?.id === run.id;
              return (
                <li key={run.id}>
                  <button type="button" aria-current={selected ? "true" : undefined} onClick={() => selectRun(run.id)}>
                    <AgentMark name={run.agent} status={run.status} size={30} label={null} />
                    <span className="bora-runs__item-main">
                      <span className="bora-runs__item-top">
                        <span className="bora-runs__item-title">{run.title}</span>
                        {run.brand && <AiLogo brand={run.brand} size={13} label={null} />}
                      </span>
                      <span className="bora-runs__item-meta">
                        <StatusIcon status={run.status} label={null} />
                        <span>{run.agent}</span>
                        <span>{run.started}</span>
                        {run.cost !== undefined && <span>{money.format(run.cost)}</span>}
                      </span>
                      {run.apps && run.apps.length > 0 && (
                        <span className="bora-runs__item-apps">
                          {run.apps.map((app) => <AppLogo key={app} app={app} size={13} label={null} />)}
                        </span>
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </nav>
    </div>
  );

  return (
    <>
      <style href="bora-runs-screen" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-runs ${className}` : "bora-runs"}>
        <div className="bora-runs__body">
          <aside className="bora-runs__aside" aria-label="Runs sidebar">{listPanel}</aside>
          <dialog
            ref={drawer}
            className="bora-runs__drawer"
            aria-label="Runs"
            onClose={() => setDrawerOpen(false)}
            onClick={(event) => event.target === event.currentTarget && closeDrawer()}
          >
            {drawerOpen && listPanel}
          </dialog>

          <div className="bora-runs__main">
            <div className="bora-runs__mobile-bar">
              <Button size="sm" variant="secondary" icon={<AgentIcon name="trace" size={14} />} onClick={openDrawer}>
                All runs ({runs.length})
              </Button>
            </div>

            {!current ? (
              <div className="bora-runs__empty">
                <EmptyState
                  title="No agent runs yet"
                  description="Start a run to follow its plan, subagents, timeline and context window in one place."
                  action={onNewRun && <Button onClick={onNewRun}>Start a run</Button>}
                />
              </div>
            ) : (
              <div key={current.id} className="bora-runs__detail">
                {(current.brand || (current.apps && current.apps.length > 0)) && (
                  <div className="bora-runs__strip">
                    {current.brand && (
                      <span className="bora-runs__chip">
                        <AiLogo brand={current.brand} size={14} label={null} />
                        <span>{current.agent}</span>
                      </span>
                    )}
                    {current.apps?.map((app) => (
                      <span key={app} className="bora-runs__chip">
                        <AppLogo app={app} size={14} label={null} />
                        <span>{appTitle(app)}</span>
                      </span>
                    ))}
                  </div>
                )}
                <AgentRun
                  key={current.id}
                  title={current.title}
                  status={current.status}
                  details={current.details ?? `${current.agent} · ${current.started}${current.durationMs !== undefined ? ` · ${formatDuration(current.durationMs)}` : ""}${current.cost !== undefined ? ` · ${money.format(current.cost)}` : ""}`}
                  tasks={current.tasks}
                  agents={current.agents}
                  spans={current.spans}
                  context={current.context}
                  onStop={onStopRun ? () => onStopRun(current.id) : undefined}
                  onRetry={onRetryRun ? () => onRetryRun(current.id) : undefined}
                />
                {renderExtra && <div className="bora-runs__extra">{renderExtra(current)}</div>}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

function formatDuration(ms: number) {
  if (ms < 59_950) return `${(ms / 1000).toFixed(1)} s`;
  const seconds = Math.round(ms / 1000);
  return `${Math.floor(seconds / 60)}m ${String(seconds % 60).padStart(2, "0")}s`;
}

const css = `
.bora-runs {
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
:where(.dark, [data-theme="dark"]) .bora-runs {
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
.bora-runs { width: 100%; height: 100%; min-height: 520px; overflow: hidden; border-radius: var(--_radius-card); background: var(--_surface); color: var(--_ink); box-shadow: var(--_shadow); font-size: 13px; line-height: 20px; container-type: inline-size; }
.bora-runs__body { display: grid; grid-template-columns: minmax(0, 1fr); width: 100%; height: 100%; min-height: 520px; }
.bora-runs__aside { display: none; min-height: 0; border-right: 1px solid var(--_edge); background: color-mix(in srgb, var(--_subtle) 45%, var(--_surface)); }
.bora-runs__rail { display: flex; flex-direction: column; gap: 10px; height: 100%; box-sizing: border-box; padding: 14px; }
.bora-runs__rail-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.bora-runs__rail-head h2 { margin: 0; font-size: 15px; font-weight: 550; letter-spacing: -0.01em; }
.bora-runs__search { display: flex; align-items: center; gap: 7px; height: 32px; padding: 0 10px; border-radius: var(--_radius); background: var(--_surface); box-shadow: 0 0 0 1px var(--_edge); color: var(--_muted); }
.bora-runs__search:focus-within { outline: 2px solid var(--_focus); outline-offset: 1px; }
.bora-runs__search input { flex: 1; min-width: 0; border: 0; outline: 0; background: none; color: var(--_ink); font: inherit; font-size: 12px; }
.bora-runs__search input::placeholder { color: var(--_muted); }
.bora-runs__nav { flex: 1; min-height: 0; overflow: auto; }
.bora-runs__nav ul { display: grid; gap: 3px; margin: 0; padding: 0; list-style: none; }
.bora-runs__nav button { display: flex; align-items: flex-start; gap: 10px; width: 100%; margin: 0; padding: 9px 10px; border: 0; border-radius: 12px; background: none; color: inherit; font: inherit; text-align: start; cursor: pointer; transition: background-color 220ms var(--_ease), box-shadow 260ms var(--_ease), transform 240ms var(--_ease); }
.bora-runs__nav button[aria-current] { background: var(--_surface); box-shadow: 0 0 0 1px var(--_edge), 0 6px 16px -10px rgb(0 0 0 / 0.16); }
.bora-runs__nav button:focus-visible { outline: 2px solid var(--_focus); outline-offset: -2px; }
.bora-runs__item-main { flex: 1; min-width: 0; display: grid; gap: 3px; }
.bora-runs__item-top { display: flex; align-items: center; justify-content: space-between; gap: 6px; min-width: 0; }
.bora-runs__item-title { font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bora-runs__item-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 8px; color: var(--_muted); font-size: 11px; font-variant-numeric: tabular-nums; }
.bora-runs__item-apps { display: inline-flex; flex-wrap: wrap; gap: 5px; margin-top: 2px; }
.bora-runs__rail-empty { padding: 18px 8px; color: var(--_muted); text-align: center; }
.bora-runs__rail-empty p { margin: 0 0 8px; }
.bora-runs__main { display: flex; flex-direction: column; min-width: 0; min-height: 0; overflow: auto; }
.bora-runs__mobile-bar { display: flex; padding: 12px 16px 0; }
.bora-runs__detail { display: grid; gap: 16px; padding: 18px 20px 24px; animation: bora-runs-in 340ms var(--_ease); }
.bora-runs__strip { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.bora-runs__chip { display: inline-flex; align-items: center; gap: 6px; height: 26px; padding: 0 10px 0 7px; border-radius: 99px; background: var(--_subtle); color: var(--_muted); font-size: 12px; font-weight: 500; }
.bora-runs__extra { display: grid; gap: 12px; }
.bora-runs__empty { display: grid; place-items: center; flex: 1; padding: 24px; }
.bora-runs__drawer { width: min(310px, 86vw); height: 100dvh; max-height: none; margin: 0; padding: 0; border: 0; background: var(--_surface); color: var(--_ink); box-shadow: var(--_shadow-float); }
.bora-runs__drawer::backdrop { background: rgb(0 0 0 / 0.35); backdrop-filter: blur(3px); }
@keyframes bora-runs-in { from { opacity: 0; transform: translateY(6px); } }
@container (min-width: 780px) {
  .bora-runs__body { grid-template-columns: 300px minmax(0, 1fr); }
  .bora-runs__aside { display: block; }
  .bora-runs__mobile-bar { display: none; }
}
@media (hover: hover) { .bora-runs__nav button:hover:not([aria-current]) { background: var(--_subtle); transform: translateX(2px); } }
@media (pointer: coarse) { .bora-runs__nav button { min-height: 44px; } }
@media (prefers-reduced-motion: reduce) {
  .bora-runs__nav button { transition: none; transform: none; }
  .bora-runs__detail { animation: none; }
}
`;
