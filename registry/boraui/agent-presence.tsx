"use client";

import { AgentMark, type AgentCharacter, type AgentHue } from "./agent-mark";
import type { Status } from "./status-icon";

export type PresentAgent = {
  name: string;
  character?: AgentCharacter;
  hue?: AgentHue;
  status: Status;
  /** What it is doing, as a short phrase: "Drafting the copy". */
  activity?: string;
};

export type AgentPresenceProps = {
  agents: PresentAgent[];
  /** Most marks shown. The rest become a number. */
  max?: number;
  /** Makes it a button, to open the list of agents for example. */
  onClick?: () => void;
  className?: string;
};

/** Who is around right now. An agent that needs a person always goes first. */
export function AgentPresence({ agents, max = 4, onClick, className }: AgentPresenceProps) {
  const sorted = [...agents].sort((a, b) => RANK[a.status] - RANK[b.status]);
  const waiting = agents.filter((agent) => agent.status === "waiting");
  const running = agents.filter((agent) => agent.status === "running");
  const lead = waiting[0] ?? running[0];
  const title =
    waiting.length === 1 ? `${waiting[0].name} needs you`
    : waiting.length > 1 ? `${waiting.length} agents need you`
    : running.length === 1 ? `${running[0].name} is working`
    : running.length > 1 ? `${running.length} agents working`
    : agents.length ? "Nothing running" : "No agents yet";
  const Tag = onClick ? "button" : "div";
  return (
    <>
      <style href="bora-agent-presence" precedence="default">
        {css}
      </style>
      <Tag {...(onClick && { type: "button" as const, onClick })} className={className ? `bora-presence ${className}` : "bora-presence"}>
        {sorted.length > 0 && (
          <span className="bora-presence__marks" aria-hidden="true">
            {sorted.slice(0, max).map((agent) => <AgentMark key={agent.name} name={agent.name} character={agent.character} hue={agent.hue} status={agent.status} size={32} label={null} />)}
            {sorted.length > max && <span className="bora-presence__more">+{sorted.length - max}</span>}
          </span>
        )}
        <span className="bora-presence__text" role={onClick ? undefined : "status"}>
          <strong>{title}</strong>
          {lead?.activity && <span>{lead.activity}</span>}
        </span>
      </Tag>
    </>
  );
}

const RANK: Record<Status, number> = { waiting: 0, running: 1, error: 2, queued: 3, success: 4, skipped: 5 };

const css = `
.bora-presence {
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
:where(.dark, [data-theme="dark"]) .bora-presence {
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
.bora-presence { display: inline-flex; align-items: center; gap: 12px; box-sizing: border-box; max-width: 100%; margin: 0; padding: 8px 18px 8px 8px; border: 0; border-radius: var(--_radius-card); background: var(--_surface); color: var(--_ink); box-shadow: var(--_shadow); font: inherit; font-size: 13px; line-height: 18px; text-align: start; }
button.bora-presence { cursor: pointer; transition: box-shadow 240ms var(--_ease), transform 240ms var(--_ease); }
button.bora-presence:active { transform: scale(0.985); }
.bora-presence:focus-visible { outline: 2px solid var(--_focus); outline-offset: 2px; }
.bora-presence__marks { display: flex; flex: none; }
.bora-presence__marks { gap: 3px; padding-inline-start: 4px; }
.bora-presence__more { border-radius: 11px; display: grid; place-items: center; min-width: 32px; height: 32px; box-sizing: border-box; padding: 0 6px; background: color-mix(in srgb, var(--_ink) 8%, var(--_surface)); color: var(--_muted); font-size: 12px; font-variant-numeric: tabular-nums; }
.bora-presence__text { min-width: 0; }
.bora-presence__text > * { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bora-presence__text strong { font-weight: 500; }
.bora-presence__text span { color: var(--_muted); }
@media (hover: hover) { button.bora-presence:hover { box-shadow: var(--_shadow-float); } }
@media (prefers-reduced-motion: reduce) { button.bora-presence { transform: none; transition: none; } }
`;
