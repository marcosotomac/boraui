"use client";

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { AgentIcon } from "./agent-icon";
import { AgentMark } from "./agent-mark";
import { AiLogo, type AiBrand } from "./ai-logo";
import { AppLogo, type AppName } from "./app-logo";
import { Badge } from "./badge";
import { Button } from "./button";

export type Checkpoint = {
  id: string;
  /** Earlier checkpoint this one branched from. */
  parentId?: string;
  /** Short description of the state saved here. */
  label: string;
  /** Agent that created this snapshot. */
  agent?: string;
  /** Official AI model brand behind this snapshot. */
  brand?: AiBrand;
  /** Connected app touched at this checkpoint. */
  app?: AppName;
  /** What changed since the previous checkpoint. */
  summary?: string;
  /** Relative or formatted time, like "2 min ago". */
  time?: string;
  /** Branch name when this checkpoint starts or sits on a fork. */
  branch?: string;
  /** Number of files changed up to this snapshot. */
  filesChanged?: number;
  /** Tokens spent up to this snapshot. */
  tokens?: number;
  /** Extra details shown when this checkpoint is selected. */
  details?: ReactNode;
};

export type CheckpointTreeProps = {
  /** Checkpoints in order from earliest to latest. */
  checkpoints: Checkpoint[];
  /** Currently active checkpoint id. */
  currentId?: string;
  /** Accessible name of the checkpoint history. */
  label?: string;
  /** Called when the person confirms rewinding to a checkpoint. */
  onRewind?: (checkpoint: Checkpoint) => void | Promise<void>;
  /** Called when the person forks a new branch from a checkpoint. */
  onFork?: (checkpoint: Checkpoint) => void | Promise<void>;
  /** Called when a checkpoint is focused or clicked for inspection. */
  onSelect?: (checkpoint: Checkpoint) => void;
  className?: string;
};

/** Rewindable agent history: inspect branched snapshots, preview rollbacks, or fork a fresh path. */
export function CheckpointTree({
  checkpoints,
  currentId,
  label = "Checkpoints",
  onRewind,
  onFork,
  onSelect,
  className,
}: CheckpointTreeProps) {
  const [selectedId, setSelectedId] = useState<string | undefined>(currentId ?? checkpoints.at(-1)?.id);
  const [confirming, setConfirming] = useState<string | null>(null);
  const [busy, setBusy] = useState<"rewind" | "fork" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const selected = checkpoints.find((cp) => cp.id === selectedId) ?? checkpoints.find((cp) => cp.id === currentId) ?? checkpoints.at(-1);
  const isCurrent = selected && currentId === selected.id;
  const layout = computeGraph(checkpoints);
  const confirmIndex = confirming ? checkpoints.findIndex((cp) => cp.id === confirming) : -1;

  function select(cp: Checkpoint) {
    setSelectedId(cp.id);
    setConfirming(null);
    setError(null);
    setNotice(null);
    onSelect?.(cp);
  }

  function focusAt(index: number) {
    const target = checkpoints[index];
    if (!target) return;
    select(target);
    listRef.current?.querySelector<HTMLElement>(`[data-cp="${CSS.escape(target.id)}"]`)?.focus();
  }

  function onKeyDown(event: KeyboardEvent, index: number) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      const current = checkpoints[index];
      if (current) select(current);
      return;
    }
    const moves: Record<string, number> = {
      ArrowDown: Math.min(checkpoints.length - 1, index + 1),
      ArrowUp: Math.max(0, index - 1),
      Home: 0,
      End: checkpoints.length - 1,
    };
    if (!(event.key in moves)) return;
    event.preventDefault();
    focusAt(moves[event.key]);
  }

  async function runAction(kind: "rewind" | "fork", cp: Checkpoint, fn: (cp: Checkpoint) => void | Promise<void>) {
    if (busy) return;
    setBusy(kind);
    setError(null);
    setNotice(null);
    try {
      await fn(cp);
      setConfirming(null);
      setNotice(kind === "rewind" ? `Rewound to “${cp.label}”.` : `Forked from “${cp.label}”.`);
    } catch (caught) {
      setError(caught instanceof Error && caught.message ? caught.message : `Could not ${kind} this checkpoint. Try again.`);
    } finally {
      setBusy(null);
    }
  }

  const railWidth = Math.max(1, layout.lanes) * 18 + 8;

  return (
    <>
      <style href="bora-checkpoint-tree" precedence="default">
        {css}
      </style>
      <div role="group" className={className ? `bora-cp ${className}` : "bora-cp"} aria-label={label}>
        <div className="bora-cp__head">
          <span className="bora-cp__title">
            <AgentIcon name="checkpoint" size={16} />
            <span>{label}</span>
          </span>
          <span className="bora-cp__count">
            {layout.lanes > 1 ? `${layout.lanes} branches · ` : ""}
            {checkpoints.length} {checkpoints.length === 1 ? "snapshot" : "snapshots"}
          </span>
        </div>

        {checkpoints.length === 0 ? (
          <p className="bora-cp__empty">No checkpoints saved yet. Snapshots appear here as the agent edits files or runs tools.</p>
        ) : (
          <>
            <div ref={listRef} className="bora-cp__list" role="listbox" aria-label={label}>
              {checkpoints.map((cp, index) => {
                const info = layout.rows[index];
                const active = selected?.id === cp.id;
                const live = currentId === cp.id;
                const willDiscard = confirmIndex >= 0 && index > confirmIndex && info.lane === layout.rows[confirmIndex].lane;
                const cx = 12 + info.lane * 18;
                const parentX = info.parentLane !== null ? 12 + info.parentLane * 18 : cx;
                return (
                  <div
                    key={cp.id}
                    role="option"
                    aria-selected={active}
                    className="bora-cp__option"
                    data-cp={cp.id}
                    data-active={active || undefined}
                    data-current={live || undefined}
                    data-discard={willDiscard || undefined}
                    tabIndex={active ? 0 : -1}
                    onClick={() => select(cp)}
                    onKeyDown={(event) => onKeyDown(event, index)}
                  >
                    <svg className="bora-cp__graph" width={railWidth} height="48" viewBox={`0 0 ${railWidth} 48`} fill="none" aria-hidden="true">
                      {/* Passing vertical rails for other active branches */}
                      {info.passLanes.map((lane) => (
                        <line key={lane} x1={12 + lane * 18} y1="0" x2={12 + lane * 18} y2="48" className="bora-cp__wire" />
                      ))}
                      {/* Incoming curve from parent lane */}
                      {info.parentLane !== null && (
                        parentX === cx ? (
                          <line x1={cx} y1="0" x2={cx} y2="24" className="bora-cp__wire" data-branch={info.lane > 0 || undefined} />
                        ) : (
                          <path d={`M${parentX} 0 C${parentX} 14 ${cx} 10 ${cx} 24`} className="bora-cp__wire" data-branch="true" />
                        )
                      )}
                      {/* Outgoing line if another node continues on this lane */}
                      {info.continues && (
                        <line x1={cx} y1="24" x2={cx} y2="48" className="bora-cp__wire" data-branch={info.lane > 0 || undefined} />
                      )}
                      {/* Rewind wind-halo when confirming this node */}
                      {confirming === cp.id && (
                        <circle cx={cx} cy="24" r="9.5" className="bora-cp__halo" />
                      )}
                      <circle cx={cx} cy="24" r={live || active ? 5.5 : 4.2} className="bora-cp__dot" data-lane={info.lane > 0 ? "branch" : "main"} />
                    </svg>

                    {cp.agent && <AgentMark name={cp.agent} status={live ? "running" : willDiscard ? "skipped" : "success"} size={26} label={null} />}

                    <span className="bora-cp__main">
                      <span className="bora-cp__row">
                        {cp.app && <AppLogo app={cp.app} size={14} label={null} />}
                        <span className="bora-cp__label">{cp.label}</span>
                        {cp.brand && <AiLogo brand={cp.brand} size={13} label={null} />}
                        {live && <Badge tone="info">Current</Badge>}
                        {cp.branch && <Badge tone={info.lane > 0 ? "success" : "neutral"}>{cp.branch}</Badge>}
                        {willDiscard && <Badge tone="danger">Rewound</Badge>}
                      </span>
                      {cp.summary && <span className="bora-cp__summary">{cp.summary}</span>}
                    </span>

                    <span className="bora-cp__meta">
                      {cp.filesChanged !== undefined && <span>{cp.filesChanged} {cp.filesChanged === 1 ? "file" : "files"}</span>}
                      {cp.tokens !== undefined && <span>{compact(cp.tokens)} tok</span>}
                      {cp.time && <span>{cp.time}</span>}
                    </span>
                  </div>
                );
              })}
            </div>

            {selected && (
              <div key={selected.id} className="bora-cp__inspector">
                <div className="bora-cp__inspector-info">
                  <div className="bora-cp__inspector-top">
                    {selected.agent && <AgentMark name={selected.agent} size={22} label={null} />}
                    {selected.app && <AppLogo app={selected.app} size={15} label={null} />}
                    <strong>{selected.label}</strong>
                    {selected.brand && <AiLogo brand={selected.brand} size={14} label={null} />}
                    {selected.time && <span>{selected.time}</span>}
                  </div>
                  {selected.summary && <p>{selected.summary}</p>}
                  {selected.details && <div className="bora-cp__details">{selected.details}</div>}
                </div>

                {(onRewind || onFork) && (
                  <div className="bora-cp__actions">
                    {onRewind && !isCurrent && (
                      confirming === selected.id ? (
                        <div className="bora-cp__confirm">
                          <AgentIcon name="replay" size={14} />
                          <span>Later steps on this branch will be rewound.</span>
                          <Button size="sm" variant="danger" loading={busy === "rewind"} onClick={() => runAction("rewind", selected, onRewind)}>
                            Confirm rewind
                          </Button>
                          <Button size="sm" variant="ghost" disabled={busy !== null} onClick={() => setConfirming(null)}>
                            Cancel
                          </Button>
                        </div>
                      ) : (
                        <Button
                          size="sm"
                          variant="secondary"
                          icon={<AgentIcon name="replay" size={14} />}
                          disabled={busy !== null}
                          onClick={() => {
                            setConfirming(selected.id);
                            setError(null);
                            setNotice(null);
                          }}
                        >
                          Rewind here
                        </Button>
                      )
                    )}
                    {onFork && confirming !== selected.id && (
                      <Button
                        size="sm"
                        variant="ghost"
                        icon={<AgentIcon name="delegate" size={14} />}
                        loading={busy === "fork"}
                        disabled={busy !== null && busy !== "fork"}
                        onClick={() => runAction("fork", selected, onFork)}
                      >
                        Fork branch
                      </Button>
                    )}
                  </div>
                )}

                {error && <p className="bora-cp__error" role="alert">{error}</p>}
                {notice && <p className="bora-cp__notice" role="status">{notice}</p>}
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}

function computeGraph(checkpoints: Checkpoint[]) {
  const byId = new Map(checkpoints.map((cp) => [cp.id, cp]));
  const laneOf = new Map<string, number>();
  const seenChild = new Map<string, number>();
  let maxLane = 0;

  for (const cp of checkpoints) {
    if (!cp.parentId || !laneOf.has(cp.parentId)) {
      laneOf.set(cp.id, 0);
      continue;
    }
    const order = seenChild.get(cp.parentId) ?? 0;
    seenChild.set(cp.parentId, order + 1);
    const parentLane = laneOf.get(cp.parentId) ?? 0;
    const isNewBranch = order > 0 || Boolean(cp.branch && cp.branch !== byId.get(cp.parentId)?.branch);
    const lane = isNewBranch ? Math.min(3, Math.max(parentLane + 1, maxLane + (order > 0 ? 1 : 0))) : parentLane;
    laneOf.set(cp.id, lane);
    if (lane > maxLane) maxLane = lane;
  }

  const lastIndexOnLane = new Map<number, number>();
  checkpoints.forEach((cp, index) => lastIndexOnLane.set(laneOf.get(cp.id) ?? 0, index));

  const rows = checkpoints.map((cp, index) => {
    const lane = laneOf.get(cp.id) ?? 0;
    const parentLane = cp.parentId && laneOf.has(cp.parentId) ? (laneOf.get(cp.parentId) ?? 0) : null;
    const continues = (lastIndexOnLane.get(lane) ?? index) > index;
    const passLanes: number[] = [];
    for (let l = 0; l <= maxLane; l++) {
      if (l === lane) continue;
      const first = checkpoints.findIndex((item) => laneOf.get(item.id) === l);
      const last = lastIndexOnLane.get(l) ?? -1;
      if (first >= 0 && first < index && last > index) passLanes.push(l);
    }
    return { lane, parentLane, continues, passLanes };
  });

  return { rows, lanes: maxLane + 1 };
}

const compact = (value: number) => new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(value);

const css = `
.bora-cp {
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
:where(.dark, [data-theme="dark"]) .bora-cp {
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
.bora-cp { box-sizing: border-box; width: 100%; min-width: 0; overflow: hidden; border-radius: var(--_radius-card); background: var(--_surface); color: var(--_ink); box-shadow: var(--_shadow); font-size: 13px; line-height: 20px; container-type: inline-size; }
.bora-cp__head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 16px; border-bottom: 1px solid var(--_edge); }
.bora-cp__title { display: inline-flex; align-items: center; gap: 8px; font-weight: 550; }
.bora-cp__title svg { color: var(--_muted); }
.bora-cp__count { color: var(--_muted); font-size: 12px; font-variant-numeric: tabular-nums; }
.bora-cp__empty { margin: 0; padding: 24px 16px; color: var(--_muted); text-align: center; text-wrap: pretty; }
.bora-cp__list { display: grid; margin: 0; padding: 6px; }
.bora-cp__option { position: relative; display: flex; align-items: center; gap: 10px; box-sizing: border-box; width: 100%; min-height: 48px; margin: 0; padding: 0 10px 0 6px; border-radius: 12px; color: inherit; font: inherit; text-align: start; cursor: pointer; transition: background-color 220ms var(--_ease), opacity 280ms var(--_ease), transform 260ms var(--_ease); }
.bora-cp__option[data-active] { background: var(--_subtle); }
.bora-cp__option[data-discard] { opacity: 0.42; }
.bora-cp__option:focus-visible { outline: 2px solid var(--_focus); outline-offset: -2px; }
.bora-cp__graph { flex: none; display: block; overflow: visible; }
.bora-cp__wire { stroke: color-mix(in srgb, var(--_ink) 18%, transparent); stroke-width: 1.75; stroke-linecap: round; }
.bora-cp__wire[data-branch] { stroke: color-mix(in srgb, var(--_success) 55%, transparent); }
.bora-cp__dot { fill: var(--_surface); stroke: var(--_line); stroke-width: 2; transition: stroke 180ms, fill 180ms, transform 200ms var(--_ease); transform-box: fill-box; transform-origin: center; }
.bora-cp__dot[data-lane="branch"] { stroke: var(--_success); }
.bora-cp__option[data-active] .bora-cp__dot { stroke: var(--_ink); transform: scale(1.1); }
.bora-cp__option[data-current] .bora-cp__dot { fill: var(--_chart); stroke: var(--_chart); }
.bora-cp__halo { stroke: var(--_danger); stroke-width: 1.5; stroke-dasharray: 4 3; animation: bora-cp-orbit 4s linear infinite; transform-box: fill-box; transform-origin: center; }
.bora-cp__main { flex: 1; min-width: 0; display: grid; gap: 1px; padding-block: 7px; }
.bora-cp__row { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.bora-cp__label { font-weight: 500; overflow-wrap: anywhere; }
.bora-cp__summary { color: var(--_muted); font-size: 12px; line-height: 17px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bora-cp__meta { display: flex; flex: none; flex-wrap: wrap; justify-content: flex-end; gap: 4px 10px; color: var(--_muted); font-size: 12px; font-variant-numeric: tabular-nums; white-space: nowrap; }
.bora-cp__inspector { display: grid; gap: 10px; padding: 14px 16px; border-top: 1px solid var(--_edge); background: color-mix(in srgb, var(--_subtle) 55%, var(--_surface)); animation: bora-cp-in 300ms var(--_ease); }
.bora-cp__inspector-top { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.bora-cp__inspector-top strong { font-weight: 550; overflow-wrap: anywhere; }
.bora-cp__inspector-top span { color: var(--_muted); font-size: 12px; font-variant-numeric: tabular-nums; margin-inline-start: auto; }
.bora-cp__inspector-info p { margin: 4px 0 0; color: var(--_muted); text-wrap: pretty; }
.bora-cp__details { margin-top: 8px; }
.bora-cp__actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.bora-cp__confirm { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; color: var(--_danger); font-size: 12px; font-weight: 500; animation: bora-cp-in 240ms var(--_ease); }
.bora-cp__error { margin: 0; color: var(--_danger); font-size: 12px; }
.bora-cp__notice { margin: 0; color: var(--_success); font-size: 12px; }
@keyframes bora-cp-in { from { opacity: 0; transform: translateY(5px); } }
@keyframes bora-cp-orbit { to { transform: rotate(1turn); } }
@container (max-width: 360px) {
  .bora-cp__option { flex-wrap: wrap; padding-block: 4px; }
  .bora-cp__meta { width: 100%; justify-content: flex-start; padding-inline-start: 38px; padding-bottom: 6px; }
}
@media (hover: hover) { .bora-cp__option:hover { background: var(--_subtle); transform: translateX(2px); } }
@media (pointer: coarse) { .bora-cp__option { min-height: 48px; } }
@media (prefers-reduced-motion: reduce) {
  .bora-cp__option, .bora-cp__dot { transition: none; transform: none; }
  .bora-cp__halo, .bora-cp__inspector, .bora-cp__confirm { animation: none; }
}
`;
