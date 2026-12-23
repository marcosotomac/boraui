"use client";

import { useMemo, useRef, useState, type KeyboardEvent } from "react";
import { AgentMark } from "./agent-mark";
import { StatusIcon, type Status } from "./status-icon";

export type AgentNode = {
  id: string;
  name: string;
  /** What this agent was asked to do. */
  task?: string;
  status: Status;
  durationMs?: number;
  /** This agent's own cost, without its children. */
  cost?: number;
  children?: AgentNode[];
};

export type AgentTreeProps = {
  agents: AgentNode[];
  /** Accessible name of the tree. */
  label?: string;
  selectedId?: string;
  onSelect?: (agent: AgentNode) => void;
  currency?: string;
  className?: string;
};

export function AgentTree({ agents, label = "Agents", selectedId, onSelect, currency = "USD", className }: AgentTreeProps) {
  const [closed, setClosed] = useState<ReadonlySet<string>>(new Set());
  const [focusId, setFocusId] = useState<string>();
  const root = useRef<HTMLUListElement>(null);
  const money = useMemo(() => new Intl.NumberFormat("en-US", { style: "currency", currency, minimumFractionDigits: 2, maximumFractionDigits: 3 }), [currency]);

  const visible: { node: AgentNode; parent?: AgentNode }[] = [];
  const walk = (nodes: AgentNode[], parent?: AgentNode) => {
    for (const node of nodes) {
      visible.push({ node, parent });
      if (node.children?.length && !closed.has(node.id)) walk(node.children, node);
    }
  };
  walk(agents);
  const has = (id?: string) => visible.some(({ node }) => node.id === id);
  // Exactly one row is reachable with Tab, even after its branch closes
  const tabId = has(focusId) ? focusId : has(selectedId) ? selectedId : visible[0]?.node.id;

  function toggle(id: string, open: boolean) {
    const next = new Set(closed);
    if (open) next.delete(id);
    else next.add(id);
    setClosed(next);
  }
  function focus(id?: string) {
    if (!id) return;
    setFocusId(id);
    root.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(id)}"]`)?.focus();
  }
  function onKeyDown(event: KeyboardEvent, node: AgentNode) {
    const index = visible.findIndex((item) => item.node.id === node.id);
    const parent = visible[index]?.parent;
    const branch = Boolean(node.children?.length);
    const open = branch && !closed.has(node.id);
    const actions: Record<string, () => void> = {
      ArrowDown: () => focus(visible[index + 1]?.node.id),
      ArrowUp: () => focus(visible[index - 1]?.node.id),
      Home: () => focus(visible[0]?.node.id),
      End: () => focus(visible.at(-1)?.node.id),
      ArrowRight: () => (branch && !open ? toggle(node.id, true) : open && focus(node.children![0].id)),
      ArrowLeft: () => (open ? toggle(node.id, false) : focus(parent?.id)),
      Enter: () => onSelect?.(node),
      " ": () => onSelect?.(node),
    };
    const action = actions[event.key];
    if (!action || event.metaKey || event.ctrlKey || event.altKey) return;
    event.preventDefault();
    event.stopPropagation();
    action();
  }

  const render = (node: AgentNode, level: number) => {
    const branch = Boolean(node.children?.length);
    const open = branch && !closed.has(node.id);
    const cost = totalCost(node);
    return (
      <li
        key={node.id}
        role="treeitem"
        data-id={node.id}
        aria-level={level}
        aria-expanded={branch ? open : undefined}
        aria-selected={onSelect ? node.id === selectedId : undefined}
        aria-description={STATUS[node.status]}
        tabIndex={node.id === tabId ? 0 : -1}
        onFocus={(event) => event.target === event.currentTarget && setFocusId(node.id)}
        onKeyDown={(event) => event.target === event.currentTarget && onKeyDown(event, node)}
      >
        <div className="bora-tree__row" data-clickable={onSelect ? true : undefined} onClick={() => { focus(node.id); onSelect?.(node); }}>
          {branch ? (
            <span className="bora-tree__toggle" aria-hidden="true" onClick={(event) => { event.stopPropagation(); toggle(node.id, !open); }}>
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5.8 3.6c.3 2.4 1.8 3.6 4.6 4.4-2.8.8-4.3 2-4.6 4.4" /></svg>
            </span>
          ) : (
            <span className="bora-tree__toggle" />
          )}
          <AgentMark name={node.name} status={node.status} size={22} label={null} />
          <span className="bora-tree__name">{node.name}</span>
          <span className="bora-tree__task">{node.task}</span>
          <StatusIcon status={node.status} label={null} />
          {node.durationMs !== undefined && <span className="bora-tree__number">{duration(node.durationMs)}</span>}
          {cost !== undefined && <span className="bora-tree__number bora-tree__cost">{money.format(cost)}</span>}
        </div>
        {open && <ul role="group">{node.children!.map((child) => render(child, level + 1))}</ul>}
      </li>
    );
  };

  return (
    <>
      <style href="bora-agent-tree" precedence="default">
        {css}
      </style>
      <ul ref={root} role="tree" aria-label={label} className={className ? `bora-tree ${className}` : "bora-tree"}>
        {agents.map((agent) => render(agent, 1))}
      </ul>
    </>
  );
}

const STATUS: Record<Status, string> = { queued: "queued", running: "running", waiting: "waiting for you", success: "done", error: "failed", skipped: "skipped" };

/** A branch shows its own cost plus everything below it. */
function totalCost(node: AgentNode): number | undefined {
  const costs = [node.cost, ...(node.children ?? []).map(totalCost)].filter((cost) => cost !== undefined);
  return costs.length ? costs.reduce((sum, cost) => sum + cost, 0) : undefined;
}

function duration(ms: number) {
  if (ms < 59_950) return `${(ms / 1000).toFixed(1)} s`;
  const seconds = Math.round(ms / 1000);
  return `${Math.floor(seconds / 60)}m ${String(seconds % 60).padStart(2, "0")}s`;
}

const css = `
.bora-tree {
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
:where(.dark, [data-theme="dark"]) .bora-tree {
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
.bora-tree { box-sizing: border-box; width: 100%; margin: 0; padding: 6px; border-radius: var(--_radius-card); background: var(--_surface); color: var(--_ink); box-shadow: var(--_shadow); font-size: 13px; line-height: 20px; list-style: none; container-type: inline-size; }
.bora-tree ul { display: block; position: relative; color: inherit; margin: 0; padding: 0 0 0 20px; list-style: none; }
.bora-tree ul::before { content: ""; position: absolute; inset-block: 0 16px; left: 15px; width: 1px; background: var(--_edge); }
.bora-tree li { outline: none; animation: bora-tree-in 200ms var(--_ease); }
.bora-tree__row { display: flex; align-items: center; gap: 8px; min-height: 36px; padding: 0 8px 0 4px; border-radius: var(--_radius); }
.bora-tree__row[data-clickable] { cursor: pointer; }
.bora-tree li[aria-selected="true"] > .bora-tree__row { background: var(--_subtle); }
.bora-tree li:focus-visible > .bora-tree__row { outline: 2px solid var(--_focus); outline-offset: -2px; }
.bora-tree__toggle { display: grid; flex: none; place-items: center; width: 24px; height: 24px; margin-inline-end: -4px; color: var(--_muted); cursor: pointer; }
.bora-tree__toggle:empty { cursor: inherit; }
.bora-tree__toggle svg { width: 14px; height: 14px; transition: transform 200ms var(--_ease); }
.bora-tree li[aria-expanded="true"] > .bora-tree__row .bora-tree__toggle svg { transform: rotate(90deg); }
.bora-tree__name { flex: 0 1 auto; overflow: hidden; font-weight: 500; text-overflow: ellipsis; white-space: nowrap; }
.bora-tree__task { flex: 1 1 0; min-width: 0; overflow: hidden; color: var(--_muted); text-overflow: ellipsis; white-space: nowrap; }
.bora-tree__number { flex: none; min-width: 48px; color: var(--_muted); font-size: 12px; font-variant-numeric: tabular-nums; text-align: end; }
@container (max-width: 380px) { .bora-tree__cost { display: none; } }
@media (hover: hover) { .bora-tree__row[data-clickable]:hover { background: var(--_subtle); } }
@media (pointer: coarse) { .bora-tree__row { min-height: 44px; } .bora-tree__toggle { width: 32px; height: 44px; } }
@keyframes bora-tree-in { from { opacity: 0; transform: translateY(-4px); } }
@media (prefers-reduced-motion: reduce) { .bora-tree li { animation: none; } .bora-tree__toggle svg { transition: none; } }
`;
