"use client";

import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { AgentChat, type AgentChatProps } from "./agent-chat";
import { AppShell, type AppShellProps } from "./app-shell";
import { SegmentedControl } from "./segmented-control";

export type WorkbenchScreenProps = {
  /** Everything App Shell needs except its content. */
  shell: Omit<AppShellProps, "children" | "panel" | "panelLabel" | "defaultSlim">;
  /** The conversation that steers the work. */
  chat: AgentChatProps;
  /** What is being made: a Flow Canvas, a document, a page. */
  stage: ReactNode;
  /** The name of that side: "Agents", "Flow", "Page". */
  stageLabel: string;
  /** How it is going, over the stage: "2 of 4 done". */
  stageNote?: ReactNode;
  /** Results or logs under the stage. */
  shelf?: ReactNode;
  /** Shows a mark on the chat side when a person has to answer there. */
  waiting?: boolean;
  className?: string;
};

const [NARROW, WIDE] = [300, 560];

/** Talk on one side, watch it happen on the other. The edge between them moves. */
export function WorkbenchScreen({ shell, chat, stage, stageLabel, stageNote, shelf, waiting, className }: WorkbenchScreenProps) {
  const [side, setSide] = useState<"chat" | "stage">("chat");
  const [width, setWidth] = useState(368);
  const grip = useRef<{ x: number; width: number; scale: number } | undefined>(undefined);
  const resize = (next: number) => setWidth(Math.round(Math.min(WIDE, Math.max(NARROW, next))));
  return (
    <AppShell {...shell} defaultSlim className={className}>
      <style href="bora-workbench-screen" precedence="default">
        {css}
      </style>
      <div className="bora-bench" data-side={side} style={{ "--chat": `${width}px` } as CSSProperties}>
        <div className="bora-bench__sides"><SegmentedControl label="Show" value={side} onChange={setSide} options={[{ value: "chat", label: waiting && side !== "chat" ? "Chat, needs you" : "Chat" }, { value: "stage", label: stageLabel }]} /></div>
        <section className="bora-bench__chat" aria-label={`Chat about ${stageLabel}`}><AgentChat {...chat} /></section>
        <div
          role="separator"
          tabIndex={0}
          aria-orientation="vertical"
          aria-label="Width of the chat"
          aria-valuemin={NARROW}
          aria-valuemax={WIDE}
          aria-valuenow={width}
          className="bora-bench__edge"
          onKeyDown={(event) => { const by = { ArrowLeft: -24, ArrowRight: 24 }[event.key]; if (by) { event.preventDefault(); resize(width + by); } }}
          onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); const bench = event.currentTarget.parentElement!; grip.current = { x: event.clientX, width, scale: bench.getBoundingClientRect().width / bench.offsetWidth || 1 }; }}
          onPointerMove={(event) => { if (grip.current) resize(grip.current.width + (event.clientX - grip.current.x) / grip.current.scale); }}
          onPointerUp={() => { grip.current = undefined; }}
          onPointerCancel={() => { grip.current = undefined; }}
        />
        <section className="bora-bench__stage" aria-label={stageLabel}>
          {stageNote && <div className="bora-bench__note">{stageNote}</div>}
          <div className="bora-bench__work">{stage}</div>
          {shelf && <div className="bora-bench__shelf">{shelf}</div>}
        </section>
      </div>
    </AppShell>
  );
}

const css = `
.bora-bench {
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
:where(.dark, [data-theme="dark"]) .bora-bench {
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
.bora-bench { box-sizing: border-box; display: flex; flex-direction: column; height: 100%; min-height: 620px; padding: 0 8px 8px; color: var(--_ink); font-size: 14px; line-height: 20px; }
.bora-bench__sides { display: grid; justify-items: center; padding: 4px 0 10px; }
.bora-bench__chat, .bora-bench__stage { flex: 1; min-width: 0; min-height: 0; }
.bora-bench__chat { display: grid; }
.bora-bench__chat > .bora-chat { min-height: 0; }
.bora-bench[data-side="chat"] > .bora-bench__stage, .bora-bench[data-side="stage"] > .bora-bench__chat, .bora-bench__edge { display: none; }
.bora-bench__stage { position: relative; display: flex; flex-direction: column; overflow: hidden; border-radius: 14px 6px 20px 6px; background: var(--_subtle); }
.bora-bench__work { flex: 1; min-height: 0; }
.bora-bench__note { position: absolute; z-index: 2; top: 14px; right: 14px; display: flex; align-items: center; gap: 8px; min-height: 32px; padding: 0 14px; border-radius: 15px 6px 15px 6px; background: var(--_surface); box-shadow: var(--_shadow); font-size: 13px; }
.bora-bench__shelf { flex: none; max-height: 42%; overflow: auto; background: var(--_surface); border-radius: 22px 8px 0 0; box-shadow: var(--_shadow-float); }
@container (min-width: 820px) {
  .bora-bench { flex-direction: row; min-height: 0; }
  .bora-bench__sides { display: none; }
  .bora-bench__chat { flex: 0 0 var(--chat); }
  .bora-bench[data-side] > :is(.bora-bench__chat, .bora-bench__stage) { display: flex; }
  .bora-bench__edge { position: relative; display: block; flex: none; width: 14px; cursor: col-resize; touch-action: none; }
  .bora-bench__edge::before { content: ""; position: absolute; top: calc(50% - 22px); left: 5px; width: 4px; height: 44px; border-radius: 4px; background: var(--_line); opacity: 0.35; transition: opacity 200ms, transform 320ms var(--_ease); }
  .bora-bench__edge:is(:focus-visible, :active)::before { background: var(--_focus); opacity: 1; transform: scaleY(1.4); }
  .bora-bench__edge:focus-visible { outline: none; }
}
@media (hover: hover) { .bora-bench__edge:hover::before { opacity: 1; transform: scaleY(1.4); } }
@media (prefers-reduced-motion: reduce) { .bora-bench__edge::before { transition: none; } }
`;
