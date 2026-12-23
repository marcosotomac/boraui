"use client";

import { useState } from "react";
import { AgentIcon } from "./agent-icon";
import { AgentMark } from "./agent-mark";
import { Button } from "./button";
import { SmoothHeight } from "./smooth-height";
import { SourceImport, type SourceImportProps } from "./source-import";
import { Switch } from "./switch";

export type MemorySource = {
  id: string;
  name: string;
  enabled: boolean;
  lastMatch?: { question: string; passage: string };
};

export type MemoryScreenProps = {
  /** The agent whose retrieval permissions are being edited. */
  agent: string;
  /** Source ids must be unique within the agent. */
  sources: MemorySource[];
  /** Change retrieval access in the host app. Without it, the view is read-only. */
  onAccessChange?: (id: string, enabled: boolean) => void;
  /** Add accepted documents to sources in the host app. */
  onImport?: SourceImportProps["onImport"];
  extensions?: SourceImportProps["extensions"];
  className?: string;
};

export function MemoryScreen({ agent, sources, onAccessChange, onImport, extensions, className }: MemoryScreenProps) {
  const [selected, select] = useState<string>();
  const [adding, setAdding] = useState(false);
  const [saving, setSaving] = useState(false);
  const current = sources.find((source) => source.id === selected) ?? sources[0];
  const importing = adding && !!onImport;
  const count = sources.filter((source) => source.enabled).length;
  return (
    <section className={className ? `bora-memory ${className}` : "bora-memory"} aria-label={`${agent} memory`}>
      <style href="bora-memory" precedence="default">{css}</style>
      <div className="bora-memory__head">
        <AgentMark name={agent} size={40} label={null} />
        <div>
          <strong>{agent} memory</strong>
          <div>{count} of {sources.length} sources in use</div>
        </div>
        {onImport && <Button variant={importing ? "secondary" : "primary"} aria-expanded={importing} disabled={saving}
          onClick={() => setAdding(!adding)}>{importing ? "Back to sources" : "Add sources"}</Button>}
      </div>
      <SmoothHeight>
        {importing ? (
          <SourceImport agent={agent} extensions={extensions} onImport={async (files) => {
            setSaving(true);
            try {
              await onImport(files);
              setAdding(false);
            } finally {
              setSaving(false);
            }
          }} />
        ) : current ? (
          <div className="bora-memory__split">
            <div role="group" aria-label="Memory sources" className="bora-memory__list">
              {sources.map((source) => (
                <button type="button" key={source.id} aria-pressed={source.id === current.id} onClick={() => select(source.id)}>
                  <AgentIcon name={source.enabled ? "memory" : "source"} size={19} />
                  <span title={source.name}>{source.name}</span>
                  {!source.enabled && <small>Off</small>}
                </button>
              ))}
            </div>
            <div className="bora-memory__detail">
              <strong>{current.name}</strong>
              <Switch label="Use in answers" checked={current.enabled} disabled={!onAccessChange}
                onChange={(event) => onAccessChange?.(current.id, event.target.checked)} />
              <div key={current.id} className="bora-memory__match">
                <span><AgentIcon name="retrieve" size={17} />Last retrieval</span>
                {current.lastMatch ? (
                  <>
                    <p>{current.lastMatch.question}</p>
                    <blockquote>{current.lastMatch.passage}</blockquote>
                  </>
                ) : <p>No passages retrieved yet.</p>}
              </div>
            </div>
          </div>
        ) : <p className="bora-memory__empty">This agent has no sources yet.</p>}
      </SmoothHeight>
    </section>
  );
}

const css = `
.bora-memory {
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
:where(.dark, [data-theme="dark"]) .bora-memory {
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
.bora-memory { container-type: inline-size; width: 100%; color: var(--_ink); font-size: 14px; line-height: 1.5; background: var(--_surface); box-shadow: var(--_shadow); border-radius: var(--_radius-card); overflow-wrap: anywhere; }
.bora-memory strong { font-size: 16px; font-weight: 550; letter-spacing: -.02em; color: var(--_ink); }
.bora-memory__head { display: flex; gap: 12px; flex-wrap: wrap; align-items: center; padding: 20px; border-bottom: 1px solid var(--_edge); color: var(--_muted); font-size: 13px; }
.bora-memory__head > div { flex: 1 1 120px; min-width: 0; }
.bora-memory__split { display: grid; grid-template-columns: minmax(0, 36%) minmax(0, 1fr); }
.bora-memory__list { padding: 14px; max-height: 340px; overflow: auto; }
.bora-memory__list button { width: 100%; display: flex; align-items: center; gap: 10px; min-height: 44px; padding: 8px 12px; border: 0; border-radius: var(--_radius); background: none; color: var(--_muted); text-align: start; font: inherit; cursor: pointer; transition: background 220ms, color 220ms; }
.bora-memory__list button:hover, .bora-memory__list button[aria-pressed=true] { color: var(--_ink); background: var(--_subtle); }
.bora-memory__list button:focus-visible { outline: 2px solid var(--_focus); outline-offset: 2px; }
.bora-memory__list button span { flex: 1; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.bora-memory__detail { padding: 24px; border-inline-start: 1px solid var(--_edge); }
.bora-memory__detail .bora-switch { margin-block: 12px 20px; }
.bora-memory__match { padding-top: 18px; border-top: 1px solid var(--_edge); }
.bora-memory__match span { display: flex; align-items: center; gap: 6px; color: var(--_muted); font-size: 13px; }
.bora-memory__match p { margin: 10px 0; font-weight: 500; }
.bora-memory__match blockquote { margin: 0; padding: 12px 16px; border-radius: var(--_radius); background: var(--_subtle); color: var(--_ink); }
.bora-memory__empty { margin: 0; padding: 60px 20px; text-align: center; color: var(--_muted); }
.bora-memory .bora-import { width: calc(100% - 32px); margin: 16px auto; box-shadow: none; padding: 12px; }
@container (max-width: 560px) {
  .bora-memory__split { grid-template-columns: minmax(0, 1fr); }
  .bora-memory__list { max-height: 160px; padding: 10px; }
  .bora-memory__detail { border: 0; border-block-start: 1px solid var(--_edge); padding: 18px; }
}
@media (prefers-reduced-motion: no-preference) {
  .bora-memory__match { animation: bora-match 360ms var(--_ease); }
  @keyframes bora-match { from { opacity: 0; transform: translateY(5px); } }
}
@media (prefers-reduced-motion: reduce) { .bora-memory__list button { transition: none; } }
`;
