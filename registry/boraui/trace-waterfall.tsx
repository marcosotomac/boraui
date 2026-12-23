"use client";

import { useEffect, useState } from "react";

export type TraceSpan = {
  id: string;
  parentId?: string;
  name: string;
  kind: "agent" | "model" | "tool";
  /** Epoch ms, or ms from any shared origin when every span has ended. */
  start: number;
  /** Leave it out while the span runs. */
  end?: number;
  error?: boolean;
};

export type TraceWaterfallProps = {
  /** In any order. Children go under their parent. */
  spans: TraceSpan[];
  /** Accessible name of the table. */
  label?: string;
  selectedId?: string;
  onSelect?: (span: TraceSpan) => void;
  className?: string;
};

export function TraceWaterfall({ spans, label = "Trace", selectedId, onSelect, className }: TraceWaterfallProps) {
  const live = spans.some((span) => span.end === undefined);
  const [now, setNow] = useState<number>();
  useEffect(() => {
    if (!live) return;
    const tick = () => setNow(Date.now());
    tick();
    const timer = setInterval(tick, 200);
    return () => clearInterval(timer);
  }, [live]);

  const rows = order(spans);
  const from = Math.min(...spans.map((span) => span.start));
  const endOf = (span: TraceSpan) => Math.max(span.start, span.end ?? now ?? span.start);
  const total = Math.max(1, ...spans.map((span) => endOf(span) - from));
  const kinds = (["agent", "model", "tool"] as const).filter((kind) => spans.some((span) => span.kind === kind));

  if (!spans.length) {
    return (
      <>
        <style href="bora-trace-waterfall" precedence="default">{css}</style>
        <p className="bora-trace bora-trace__empty">No steps recorded yet.</p>
      </>
    );
  }

  return (
    <>
      <style href="bora-trace-waterfall" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-trace ${className}` : "bora-trace"}>
        <ul className="bora-trace__legend" aria-label="Colors">
          {kinds.map((kind) => (
            <li key={kind}><i data-kind={kind} aria-hidden="true" />{KIND[kind]}</li>
          ))}
        </ul>
        <table aria-label={label}>
          <thead>
            <tr>
              <th scope="col">Step</th>
              <th scope="col" className="bora-trace__axis">
                <span className="bora-trace__sr">Timeline</span>
                <span aria-hidden="true">0</span>
                <span aria-hidden="true">{duration(total / 2)}</span>
                <span aria-hidden="true">{duration(total)}</span>
              </th>
              <th scope="col" className="bora-trace__number">Time</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ span, depth }) => {
              const length = endOf(span) - span.start;
              const running = span.end === undefined;
              return (
                <tr key={span.id} data-selected={span.id === selectedId || undefined} data-clickable={onSelect ? true : undefined} onClick={onSelect && (() => onSelect(span))}>
                  <th scope="row" style={{ paddingInlineStart: 8 + Math.min(depth, 6) * 14 }}>
                    {onSelect ? (
                      <button type="button" aria-pressed={span.id === selectedId}>{span.name}</button>
                    ) : (
                      <span className="bora-trace__name" title={span.name}>{span.name}</span>
                    )}
                    <span className="bora-trace__sr">, {KIND[span.kind].toLowerCase()}{running ? ", running" : ""}</span>
                  </th>
                  <td className="bora-trace__track">
                    <div>
                      <i data-kind={span.kind} data-running={running || undefined} style={{ left: `${((span.start - from) / total) * 100}%`, width: `${(length / total) * 100}%` }} />
                    </div>
                  </td>
                  <td className="bora-trace__number" data-error={span.error || undefined}>
                    {span.error && "Failed, "}
                    {duration(length)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}

const KIND = { agent: "Agent", model: "Model", tool: "Tool" };

/** Depth-first by start time. Spans with a missing or circular parent still show up, at the top level. */
function order(spans: TraceSpan[]) {
  const ids = new Set(spans.map((span) => span.id));
  const sorted = [...spans].sort((a, b) => a.start - b.start);
  const seen = new Set<string>();
  const rows: { span: TraceSpan; depth: number }[] = [];
  const add = (span: TraceSpan, depth: number) => {
    if (seen.has(span.id)) return;
    seen.add(span.id);
    rows.push({ span, depth });
    for (const child of sorted) if (child.parentId === span.id) add(child, depth + 1);
  };
  for (const span of sorted) if (!span.parentId || !ids.has(span.parentId)) add(span, 0);
  for (const span of sorted) add(span, 0);
  return rows;
}

function duration(ms: number) {
  if (ms < 1000) return `${Math.round(ms)} ms`;
  if (ms < 59_950) return `${(ms / 1000).toFixed(1)} s`;
  const seconds = Math.round(ms / 1000);
  return `${Math.floor(seconds / 60)}m ${String(seconds % 60).padStart(2, "0")}s`;
}

const css = `
.bora-trace {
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
:where(.dark, [data-theme="dark"]) .bora-trace {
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
.bora-trace { --_model: #257de0; --_tool: #f47230; --_agent: #8b8b94; box-sizing: border-box; width: 100%; min-width: 0; margin: 0; padding: 12px 6px 6px; border-radius: var(--_radius-card); background: var(--_surface); color: var(--_ink); box-shadow: var(--_shadow); font-size: 13px; line-height: 20px; container-type: inline-size; }
:where(.dark, [data-theme="dark"]) .bora-trace { --_model: #338ced; --_tool: #e76624; --_agent: #7d7d87; }
.bora-trace__empty { padding: 24px; color: var(--_muted); text-align: center; }
.bora-trace__legend { display: flex; flex-wrap: wrap; gap: 4px 14px; margin: 0 8px 8px; padding: 0; color: var(--_muted); font-size: 12px; list-style: none; }
.bora-trace__legend li { display: flex; align-items: center; gap: 6px; }
.bora-trace__legend i { width: 10px; height: 10px; border-radius: 3px; }
.bora-trace [data-kind="agent"] { background: var(--_agent); }
.bora-trace [data-kind="model"] { background: var(--_model); }
.bora-trace [data-kind="tool"] { background: var(--_tool); }
.bora-trace table { width: 100%; border-spacing: 0; table-layout: fixed; }
.bora-trace th { overflow: hidden; font-weight: 400; text-align: start; }
.bora-trace thead th { height: 24px; padding: 0 8px; color: var(--_muted); font-size: 12px; }
.bora-trace thead th:first-child { width: 36%; }
.bora-trace thead th.bora-trace__number { width: 72px; }
.bora-trace th.bora-trace__axis { position: relative; font-variant-numeric: tabular-nums; }
.bora-trace__axis > span:not(.bora-trace__sr) { position: absolute; top: 2px; }
.bora-trace__axis > span:nth-child(2) { left: 8px; }
.bora-trace__axis > span:nth-child(3) { left: 50%; translate: -50%; }
.bora-trace__axis > span:nth-child(4) { right: 8px; }
.bora-trace tbody th, .bora-trace td { height: 30px; padding: 0 8px; }
.bora-trace tbody th { border-radius: var(--_radius) 0 0 var(--_radius); }
.bora-trace td:last-child { border-radius: 0 var(--_radius) var(--_radius) 0; }
.bora-trace__name, .bora-trace tbody button { display: block; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bora-trace tbody button { min-height: 24px; margin: 0; padding: 0 4px; border: 0; border-radius: 6px; background: none; color: inherit; font: inherit; cursor: pointer; }
.bora-trace tbody button:focus-visible { outline: 2px solid var(--_focus); outline-offset: -2px; }
.bora-trace tr[data-clickable] { cursor: pointer; }
.bora-trace tr[data-selected] > * { background: var(--_subtle); }
.bora-trace__track > div { position: relative; height: 30px; background: linear-gradient(90deg, var(--_edge) 1px, transparent 1px) 0 0 / 50% 100%; box-shadow: inset -1px 0 var(--_edge); }
.bora-trace__track i { position: absolute; top: 9px; min-width: 3px; height: 12px; border-radius: 3px; transition: left 200ms linear, width 200ms linear; }
.bora-trace__track i[data-running] { opacity: 0.75; border-start-end-radius: 0; border-end-end-radius: 0; }
.bora-trace__number { color: var(--_muted); font-size: 12px; font-variant-numeric: tabular-nums; text-align: end !important; white-space: nowrap; }
.bora-trace__number[data-error] { color: var(--_danger); }
.bora-trace:has([data-error]) thead th.bora-trace__number { width: 104px; }
.bora-trace__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@container (max-width: 420px) { .bora-trace__axis > span:nth-child(3) { display: none; } .bora-trace thead th:first-child { width: 42%; } }
@media (hover: hover) { .bora-trace tr[data-clickable]:hover > * { background: var(--_subtle); } }
@media (pointer: coarse) { .bora-trace tbody button { min-height: 44px; } }
@media (prefers-reduced-motion: reduce) { .bora-trace__track i { transition: none; } }
`;
