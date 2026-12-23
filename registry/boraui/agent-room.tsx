"use client";

import { useState, type CSSProperties } from "react";
import { AgentMark } from "./agent-mark";
import type { Status } from "./status-icon";

export type RoomAgent = {
  id: string;
  name: string;
  status: Status;
  /** What it is doing, as a short phrase: "Drafting the copy". */
  activity?: string;
};

export type AgentRoomProps = {
  /** The first one leads. Up to seven fit comfortably. */
  agents: RoomAgent[];
  /** The latest piece of work that changed hands. A new id sends it flying once. */
  pass?: { id: string; from: string; to: string; label: string };
  /** Called with the agent someone picks. */
  onSelect?: (agent: RoomAgent) => void;
  /** Accessible name of the room. */
  label?: string;
  className?: string;
};

/** The team in one room. Work flies between agents, and whoever needs you walks up to the front. */
export function AgentRoom({ agents, pass, onSelect, label = "Agents at work", className }: AgentRoomProps) {
  const [picked, setPicked] = useState<string>();
  const waiting = agents.find((agent) => agent.status === "waiting");
  const front = waiting ?? agents.find((agent) => agent.id === picked) ?? agents[0];
  const back = agents.filter((agent) => agent !== front);
  const place = (id?: string): [number, number] => {
    const index = back.findIndex((agent) => agent.id === id);
    if (index < 0) return [50, back.length ? 66 : 48];
    const side = back.length === 1 ? 0 : (index / (back.length - 1)) * 2 - 1;
    return [50 + side * Math.min(36, 12 + back.length * 7), 21 + side * side * 13];
  };
  const [fromX, fromY] = place(pass?.from);
  const [toX, toY] = place(pass?.to);
  return (
    <>
      <style href="bora-agent-room" precedence="default">
        {css}
      </style>
      <div role="group" aria-label={label} className={className ? `bora-room ${className}` : "bora-room"}>
        <svg className="bora-room__air" viewBox="0 0 400 300" preserveAspectRatio="none" fill="none" stroke="currentColor" strokeLinecap="round" aria-hidden="true">
          <path pathLength="1" d="M-20 70c80-40 150 30 220 0s140-30 220 0" />
          <path pathLength="1" d="M-20 150c80-40 150 30 220 0s140-30 220 0" />
          <path pathLength="1" d="M-20 230c80-40 150 30 220 0s140-30 220 0" />
        </svg>
        {agents.map((agent) => {
          const [x, y] = place(agent.id);
          return (
            <button
              key={agent.id}
              type="button"
              data-front={agent === front || undefined}
              aria-pressed={agent === front}
              aria-description={agent.activity ? STATE[agent.status] : undefined}
              style={{ "--x": x, "--y": y } as CSSProperties}
              onClick={() => { setPicked(agent.id); onSelect?.(agent); }}
            >
              <AgentMark name={agent.name} status={agent.status} size={64} label={null} />
              <strong>{agent.name}</strong>
              <span>{agent.activity ?? STATE[agent.status]}</span>
            </button>
          );
        })}
        {pass && (
          <span key={pass.id} className="bora-room__pass" aria-hidden="true" style={{ "--fx": fromX, "--fy": fromY, "--tx": toX, "--ty": toY } as CSSProperties}>
            <span>{pass.label}</span>
          </span>
        )}
        <p role="status">{waiting ? `${waiting.name} needs you${waiting.activity ? `: ${waiting.activity}` : ""}` : ""}</p>
      </div>
    </>
  );
}

const STATE: Record<Status, string> = { queued: "Resting", running: "Working", waiting: "Needs you", success: "Done", error: "Stopped by an error", skipped: "Not needed" };

const css = `
.bora-room {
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
:where(.dark, [data-theme="dark"]) .bora-room {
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
.bora-room { position: relative; box-sizing: border-box; width: 100%; height: 320px; overflow: hidden; border-radius: var(--_radius-card); background: var(--_surface); color: var(--_ink); box-shadow: var(--_shadow); font-size: 13px; line-height: 18px; container-type: size; }
.bora-room__air { position: absolute; inset: 0; width: 100%; height: 100%; color: color-mix(in srgb, var(--_ink) 7%, transparent); }
.bora-room__air path { stroke-width: 2; vector-effect: non-scaling-stroke; }
.bora-room > button { position: absolute; top: 0; left: 0; display: grid; justify-items: center; width: 108px; margin: -44px 0 0 -54px; padding: 6px 4px; border: 0; border-radius: 16px; background: none; color: inherit; font: inherit; text-align: center; cursor: pointer; transform: translate(calc(var(--x) * 1cqw), calc(var(--y) * 1cqh)) scale(0.8); transition: transform 900ms var(--_ease); }
.bora-room > button[data-front] { z-index: 1; transform: translate(calc(var(--x) * 1cqw), calc(var(--y) * 1cqh)) scale(1.15); }
.bora-room > button:focus-visible { outline: 2px solid var(--_focus); }
.bora-room > button > .bora-mark { margin-bottom: 6px; transition: transform 400ms var(--_ease); }
.bora-room strong { max-width: 100%; overflow: hidden; font-weight: 550; text-overflow: ellipsis; white-space: nowrap; }
.bora-room button > span:last-child { width: 176px; margin-inline: -34px; color: var(--_muted); font-size: 12px; line-height: 16px; opacity: 0; transition: opacity 400ms; text-wrap: balance; }
.bora-room button[data-front] > span:last-child { opacity: 1; }
.bora-room__pass { position: absolute; z-index: 2; top: 0; left: 0; pointer-events: none; opacity: 0; animation: bora-room-fly 1.5s cubic-bezier(0.45, 0.05, 0.25, 1) both; }
.bora-room__pass span { display: block; width: max-content; max-width: 160px; overflow: hidden; padding: 4px 10px; border-radius: 13px 4px 13px 4px; background: var(--_primary); color: var(--_on-primary); font-size: 12px; line-height: 16px; text-overflow: ellipsis; white-space: nowrap; box-shadow: 0 8px 20px -6px rgb(0 0 0 / 0.35); transform: translate(-50%, -50%); animation: bora-room-lift 1.5s ease-in-out both; }
.bora-room p { position: absolute; width: 1px; height: 1px; margin: 0; overflow: hidden; clip-path: inset(50%); }
@keyframes bora-room-fly {
  0% { opacity: 0; transform: translate(calc(var(--fx) * 1cqw), calc(var(--fy) * 1cqh)); }
  18%, 80% { opacity: 1; }
  100% { opacity: 0; transform: translate(calc(var(--tx) * 1cqw), calc(var(--ty) * 1cqh)); }
}
@keyframes bora-room-lift { 0% { transform: translate(-50%, -50%) scale(0.5); } 50% { transform: translate(-50%, calc(-50% - 34px)) rotate(-5deg); } 100% { transform: translate(-50%, -50%) scale(0.5); } }
@container (max-width: 400px) { .bora-room > button { transform: translate(calc(var(--x) * 1cqw), calc(var(--y) * 1cqh)) scale(0.66); } }
@media (hover: hover) { .bora-room > button:hover > .bora-mark { transform: translateY(-4px); } }
@media (prefers-reduced-motion: reduce) { .bora-room > button, .bora-room > button > .bora-mark { transition: none; } .bora-room__pass { display: none; } }
`;
