"use client";

import type { ReactNode } from "react";
import { AgentChat, type AgentChatProps, type ChatPart } from "./agent-chat";
import { AppShell, type AppShellProps } from "./app-shell";

export type AnalystScreenProps = {
  /** Everything App Shell needs except its content. */
  shell: Omit<AppShellProps, "children" | "panel" | "panelLabel" | "defaultSlim">;
  /** Answers with charts come as parts of type "view". Give them a title so people can keep them. */
  chat: AgentChatProps;
  /** The ids of the views that people kept, in order. */
  kept: string[];
  onKeep: (kept: string[]) => void;
  /** Button to share or export the report. */
  share?: ReactNode;
  className?: string;
};

type View = Extract<ChatPart, { type: "view" }>;

/** Ask about the numbers and keep the answers worth showing. The report writes itself beside the chat. */
export function AnalystScreen({ shell, chat, kept, onKeep, share, className }: AnalystScreenProps) {
  const views = chat.messages.flatMap((message) => message.parts.filter((part): part is View => part.type === "view"));
  const report = kept.flatMap((id) => views.find((view) => view.id === id) ?? []);
  const messages = chat.messages.map((message) => ({
    ...message,
    parts: message.parts.map((part) => (part.type !== "view" ? part : {
      ...part,
      node: (
        <div className="bora-analyst__view">
          {part.node}
          {part.title && <button type="button" aria-pressed={kept.includes(part.id)} aria-label={`Keep ${part.title} in the report`} onClick={() => onKeep(kept.includes(part.id) ? kept.filter((id) => id !== part.id) : [...kept, part.id])}><Pin />{kept.includes(part.id) ? "In the report" : "Keep"}</button>}
        </div>
      ),
    })),
  }));
  return (
    <AppShell
      {...shell}
      className={className}
      panelLabel="Report"
      panel={(
        <div className="bora-analyst__report">
          <div><h3>Report</h3>{report.length > 0 && share}</div>
          {report.length === 0 ? (
            <div className="bora-analyst__empty">
              <svg viewBox="0 0 120 96" aria-hidden="true"><path d="M44 10h44c5 0 8 3 8 8v42c0 14-10 24-24 24H30c-4 0-6-2-6-6V30c0-12 8-20 20-20Z" /><path d="M42 56c8-14 14 2 20-9s9-6 16-16M42 68h22" /></svg>
              <p>Keep an answer and it lands here, ready to send.</p>
            </div>
          ) : (
            <ol>
              {report.map((view) => (
                <li key={view.id}>
                  <div><h4>{view.title}</h4><button type="button" aria-label={`Take ${view.title} out`} onClick={() => onKeep(kept.filter((id) => id !== view.id))}><svg viewBox="0 0 16 16" {...line}><path d="M4 4.300C6.500 7.200 8 9 12 11.700M11.800 4C9 7.400 7.500 8.500 4.200 12" /></svg></button></div>
                  {view.node}
                </li>
              ))}
            </ol>
          )}
        </div>
      )}
    >
      <style href="bora-analyst-screen" precedence="default">
        {css}
      </style>
      <div className="bora-analyst"><AgentChat {...chat} messages={messages} /></div>
    </AppShell>
  );
}

const line = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;
const Pin = () => <svg viewBox="0 0 16 16" {...line}><path d="M8.500 2.200c2.800-.4 5 1 5.200 3.600.200 2.600-2 4.500-4.700 4.200C6.200 9.700 4.700 8 5 5.700c.200-2 1.600-3.300 3.500-3.500ZM6.300 9.200C5 10.500 4.200 12 2.500 13.700" /></svg>;

const css = `
:is(.bora-analyst, .bora-analyst__report) {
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
:where(.dark, [data-theme="dark"]) :is(.bora-analyst, .bora-analyst__report) {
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
.bora-analyst { box-sizing: border-box; height: 100%; min-height: 560px; }
.bora-analyst__view { position: relative; box-sizing: border-box; padding: 20px 20px 16px; border-radius: 28px 10px 28px 10px; background: var(--_surface); box-shadow: var(--_shadow); }
.bora-analyst__view > button { display: flex; align-items: center; gap: 6px; min-height: 32px; margin: 14px 0 0 auto; padding: 0 12px 0 9px; border: 0; border-radius: 13px 5px 13px 5px; background: var(--_subtle); color: var(--_ink); font: inherit; font-size: 13px; cursor: pointer; }
.bora-analyst__view > button svg { width: 15px; height: 15px; transition: rotate 420ms cubic-bezier(0.3, 1.700, 0.5, 1); }
.bora-analyst__view > button[aria-pressed="true"] { color: var(--_success); }
.bora-analyst__view > button[aria-pressed="true"] svg { rotate: -42deg; }
.bora-analyst button:focus-visible, .bora-analyst__report button:focus-visible { outline: 2px solid var(--_focus); outline-offset: 2px; }
.bora-analyst__report { padding: 8px 16px 20px; color: var(--_ink); font-size: 13px; line-height: 19px; }
.bora-analyst__report > div:first-child { display: flex; align-items: center; justify-content: space-between; min-height: 40px; }
.bora-analyst__report :is(h3, h4) { margin: 0; font-size: 14px; font-weight: 550; line-height: 20px; letter-spacing: -0.012em; }
.bora-analyst__empty { display: grid; justify-items: center; gap: 14px; padding: 44px 24px; color: var(--_muted); text-align: center; }
.bora-analyst__empty p { max-width: 20em; margin: 0; text-wrap: balance; }
.bora-analyst__empty svg { width: 104px; fill: var(--_subtle); stroke: var(--_line); stroke-linecap: round; stroke-width: 2; }
.bora-analyst__empty svg path + path { fill: none; }
.bora-analyst__report ol { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; margin: 6px 0 0; padding: 0; color: inherit; list-style: none; }
.bora-analyst__report li { min-width: 0; padding: 12px 14px 16px; border-radius: 24px 8px 24px 8px; background: var(--_subtle); animation: bora-analyst-land 620ms var(--_ease); }
.bora-analyst__report li > div:first-child { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 8px; }
.bora-analyst__report li > div:first-child button { display: grid; flex: none; place-items: center; width: 28px; height: 28px; margin: 0; padding: 0; border: 0; border-radius: 50%; background: none; color: var(--_muted); cursor: pointer; }
.bora-analyst__report li button svg { width: 15px; height: 15px; }
.bora-analyst__report .bora-tide__hint { display: none; }
@keyframes bora-analyst-land { from { opacity: 0; transform: translateX(-34px) rotate(-3deg); } }
@media (pointer: coarse) { .bora-analyst__view > button { min-height: 44px; } .bora-analyst__report li > div:first-child button { width: 44px; height: 44px; } }
@media (prefers-reduced-motion: reduce) { .bora-analyst__report li { animation: none; } .bora-analyst__view > button svg { transition: none; } }
`;
