"use client";

import { useState, type ReactNode } from "react";
import { AgentMark } from "./agent-mark";
import { AppShell, type AppShellProps } from "./app-shell";
import { FlowCanvas, type FlowCanvasProps } from "./flow-canvas";

export type FlowPiece = {
  id: string;
  label: string;
  /** Shown while people look for it, and read to screen readers. */
  hint: string;
  /** An app logo or an icon, 20 pixels wide. */
  logo?: ReactNode;
  /** The name of an agent, to show its creature. */
  agent?: string;
};

export type FlowScreenProps = {
  /** Everything App Shell needs except its content. Put Publish in its actions. */
  shell: Omit<AppShellProps, "children" | "panel" | "panelLabel" | "defaultSlim">;
  /** What people can put on the canvas, in groups: "When it starts", "Agents", "Apps". */
  pieces: { label: string; items: FlowPiece[] }[];
  /** Adds a piece. Without a place, put it after the selected step. */
  onAdd: (id: string, place?: { x: number; y: number }) => void;
  flow: Omit<FlowCanvasProps, "onDrop">;
  /** Settings of the selected step. */
  settings?: ReactNode;
  className?: string;
};

/** Build a flow with your hands: take a piece, let it go on the canvas and tie it to the next. */
export function FlowScreen({ shell, pieces, onAdd, flow, settings, className }: FlowScreenProps) {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const found = pieces.map((group) => ({ ...group, items: group.items.filter((item) => `${item.label} ${item.hint}`.toLowerCase().includes(needle)) })).filter((group) => group.items.length);
  return (
    <AppShell {...shell} defaultSlim panel={settings} panelLabel="Step settings" className={className}>
      <style href="bora-flow-screen" precedence="default">
        {css}
      </style>
      <div className="bora-loft">
        <div className="bora-loft__pieces" role="group" aria-label="Pieces">
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a piece" aria-label="Find a piece" />
          <div>
            {found.map((group) => (
              <div key={group.label}>
                <p>{group.label}</p>
                <ul>
                  {group.items.map((item) => (
                    <li key={item.id}>
                      <button type="button" draggable title={item.hint} aria-label={`Add ${item.label}. ${item.hint}`} onDragStart={(event) => { event.dataTransfer.setData("text/plain", item.id); event.dataTransfer.effectAllowed = "copy"; }} onClick={() => onAdd(item.id)}>
                        <span>{item.agent ? <AgentMark name={item.agent} size={24} label={null} /> : item.logo}</span>{item.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            {found.length === 0 && <p role="status">Nothing called “{query.trim()}”</p>}
          </div>
        </div>
        <div className="bora-loft__canvas"><FlowCanvas {...flow} onDrop={onAdd} /></div>
      </div>
    </AppShell>
  );
}

const css = `
.bora-loft {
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
:where(.dark, [data-theme="dark"]) .bora-loft {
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
.bora-loft { box-sizing: border-box; display: flex; flex-direction: column; gap: 8px; height: 100%; min-height: 620px; padding: 0 8px 8px; color: var(--_ink); font-size: 14px; line-height: 20px; }
.bora-loft__pieces { flex: none; min-width: 0; }
.bora-loft__pieces > input { box-sizing: border-box; width: 100%; height: 36px; margin: 0; padding: 0 12px; border: 0; border-radius: 14px 5px 14px 5px; outline: 0; background: var(--_subtle); color: inherit; font: inherit; }
.bora-loft__pieces > input::placeholder { color: var(--_muted); opacity: 1; }
.bora-loft__pieces > input:focus-visible { outline: 2px solid var(--_focus); }
.bora-loft__pieces > div { display: flex; gap: 6px; overflow: auto; padding: 8px 2px 4px; scrollbar-width: none; }
.bora-loft__pieces > div > div { flex: none; }
.bora-loft__pieces p { margin: 0 0 2px; padding-inline: 8px; color: var(--_muted); font-size: 12px; }
.bora-loft__pieces ul { display: flex; margin: 0; padding: 0; color: inherit; list-style: none; }
.bora-loft__pieces li { margin: 0; }
.bora-loft__pieces button { display: flex; align-items: center; gap: 9px; width: 100%; min-height: 38px; margin: 0; padding: 0 10px 0 7px; border: 0; border-radius: 15px 6px 15px 6px; background: none; color: inherit; font: inherit; text-align: start; white-space: nowrap; cursor: grab; transition: background-color 180ms, transform 320ms var(--_ease), box-shadow 320ms; }
.bora-loft__pieces button:active { cursor: grabbing; }
.bora-loft__pieces button:focus-visible { outline: 2px solid var(--_focus); }
.bora-loft__pieces button > span { display: grid; flex: none; place-items: center; width: 26px; }
.bora-loft__canvas { flex: 1; min-width: 0; min-height: 0; border-radius: 14px 6px 20px 6px; background: var(--_subtle); }
@container (min-width: 820px) {
  .bora-loft { flex-direction: row; min-height: 0; }
  .bora-loft__pieces { display: flex; flex-direction: column; width: 196px; min-height: 0; padding-inline-start: 6px; }
  .bora-loft__pieces > div { display: block; flex: 1; min-height: 0; overflow: hidden auto; }
  .bora-loft__pieces > div > div { margin-bottom: 16px; }
  .bora-loft__pieces ul { display: block; }
}
@media (hover: hover) { .bora-loft__pieces button:hover { background: var(--_surface); box-shadow: var(--_shadow); transform: rotate(-1deg) translateX(3px); } }
@media (pointer: coarse) { .bora-loft__pieces button, .bora-loft__pieces > input { min-height: 44px; } }
@media (prefers-reduced-motion: reduce) { .bora-loft__pieces button { transition: none; } }
`;
