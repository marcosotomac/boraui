"use client";

import { useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { AgentMark } from "./agent-mark";
import { AppLogo, appTitle, type AppName } from "./app-logo";
import type { ShellItem } from "./app-shell";
import type { Status } from "./status-icon";

export type SidebarAgent = {
  id: string;
  name: string;
  /** What it has done or is doing: "215 replies today". */
  note: string;
  /** The apps it goes through, in order. */
  apps: AppName[];
  /** Off means asleep: it takes no more work. */
  on: boolean;
  status?: Status;
};

export type CrewSidebarProps = {
  workspace: { name: string; logo?: ReactNode };
  nav: ShellItem[];
  current: string;
  onNavigate: (id: string) => void;
  /** The ones people keep an eye on. Two to five. */
  agents: SidebarAgent[];
  onToggle: (id: string, on: boolean) => void;
  /** The last hours, oldest first, up to 24. Each one grows a blade of grass. */
  hours: { label: string; runs: number; failed?: number }[];
  account?: ReactNode;
  className?: string;
};

/** The side of an app where agents work all day. Put one to sleep with a switch, and read the day in the grass. */
export function CrewSidebar({ workspace, nav, current, onNavigate, agents, onToggle, hours, account, className }: CrewSidebarProps) {
  const [at, setAt] = useState<number>();
  const top = Math.max(1, ...hours.map((hour) => hour.runs));
  const total = hours.reduce((sum, hour) => sum + hour.runs, 0);
  const failed = hours.reduce((sum, hour) => sum + (hour.failed ?? 0), 0);
  const read = at === undefined ? undefined : hours[at];
  function onKeyDown(event: KeyboardEvent) {
    const next = { ArrowRight: Math.min(hours.length - 1, (at ?? -1) + 1), ArrowLeft: Math.max(0, (at ?? hours.length) - 1), Home: 0, End: hours.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setAt(next);
  }
  return (
    <>
      <style href="bora-crew-sidebar" precedence="default">
        {css}
      </style>
      <aside className={className ? `bora-aside ${className}` : "bora-aside"} aria-label="Sidebar">
        <div className="bora-aside__brand">{workspace.logo}<b>{workspace.name}</b></div>
        <nav aria-label="Main">
          <ul>{nav.map((item) => <li key={item.id}><button type="button" aria-current={item.id === current ? "page" : undefined} onClick={() => onNavigate(item.id)}><span>{item.icon}</span>{item.label}{item.count ? <small>{item.count}</small> : null}</button></li>)}</ul>
        </nav>
        <div className="bora-aside__agents">
          <h3>Your agents</h3>
          <ul>
            {agents.map((agent) => (
              <li key={agent.id} data-off={!agent.on || undefined}>
                <button type="button" aria-current={agent.id === current ? "page" : undefined} onClick={() => onNavigate(agent.id)}>
                  <AgentMark name={agent.name} status={agent.on ? agent.status : "queued"} size={36} label={null} />
                  <span><b>{agent.name}</b><small>{agent.on ? agent.note : "Asleep"}</small></span>
                </button>
                <div>
                  <span role="img" aria-label={`Uses ${agent.apps.map(appTitle).join(", ")}`}>{agent.apps.map((app) => <AppLogo key={app} app={app} size={15} label={null} />)}</span>
                  <button type="button" role="switch" aria-checked={agent.on} aria-label={`${agent.name} is working`} onClick={() => onToggle(agent.id, !agent.on)}><i /></button>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="bora-aside__day">
          <h3>{read ? read.label : "Last 24 hours"}</h3>
          <div role="group" aria-label={`Work by hour. ${total} runs, ${failed} failed. Use the arrow keys to read each hour.`} tabIndex={0} onKeyDown={onKeyDown} onBlur={() => setAt(undefined)} onPointerLeave={() => setAt(undefined)}>
            {hours.map((hour, i) => {
              const tall = 5 + (hour.runs / top) * 41;
              const lean = 1.500 + (hour.runs / top) * 3 + Math.sin(i * 2.300) * 1.500;
              return <svg key={i} viewBox="0 0 10 48" data-lit={at === i || undefined} data-failed={hour.failed ? true : undefined} style={{ "--i": i } as CSSProperties} onPointerEnter={() => setAt(i)} aria-hidden="true"><rect width="10" height="48" fill="transparent" /><path d={`M3 48C2.600 ${48 - tall * 0.5} ${2.500 + lean * 0.3} ${48 - tall * 0.8} ${3 + lean} ${48 - tall}C${4.500 + lean * 0.6} ${48 - tall * 0.6} 7.200 ${48 - tall * 0.4} 7 48Z`} /></svg>;
            })}
          </div>
          <p role="status">{read ? `${read.runs} runs${read.failed ? `, ${read.failed} failed` : ""}` : `${total.toLocaleString("en-US")} runs, ${failed ? `${failed} failed` : "all fine"}`}</p>
        </div>
        {account && <div className="bora-aside__account">{account}</div>}
      </aside>
    </>
  );
}

const css = `
.bora-aside {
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
:where(.dark, [data-theme="dark"]) .bora-aside {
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
.bora-aside { display: flex; flex-direction: column; box-sizing: border-box; width: 100%; max-width: 268px; height: 100%; min-height: 0; padding: 14px 10px 12px; overflow: hidden auto; border-radius: inherit; background: linear-gradient(var(--_subtle), var(--_subtle)) var(--_surface); color: var(--_ink); font-size: 14px; line-height: 20px; text-align: start; scrollbar-width: none; }
.bora-aside :is(ul, h3, p) { margin: 0; padding: 0; color: inherit; list-style: none; }
.bora-aside li { margin: 0; }
.bora-aside b { font-weight: 550; letter-spacing: -0.012em; }
.bora-aside h3 { margin-bottom: 7px; padding-inline: 8px; color: var(--_muted); font-size: 12px; font-weight: 400; line-height: 17px; }
.bora-aside small { color: var(--_muted); font-size: 12px; line-height: 16px; }
.bora-aside button { margin: 0; border: 0; background: none; color: inherit; font: inherit; text-align: start; cursor: pointer; }
.bora-aside :is(button, [tabindex]):focus-visible { outline: 2px solid var(--_focus); outline-offset: 1px; }
.bora-aside__brand { display: flex; align-items: center; gap: 9px; min-height: 32px; margin-bottom: 10px; padding-inline: 8px; }
.bora-aside nav button { display: flex; align-items: center; gap: 9px; width: 100%; min-height: 34px; padding: 0 10px 0 8px; border-radius: 14px 5px 14px 5px; transition: background-color 180ms, border-radius 360ms var(--_ease); }
.bora-aside nav button > span { display: grid; flex: none; place-items: center; width: 24px; }
.bora-aside nav small { margin-inline-start: auto; font-variant-numeric: tabular-nums; }
.bora-aside nav [aria-current] { background: color-mix(in srgb, var(--_ink) 7%, transparent); font-weight: 550; }
.bora-aside__agents { flex: 1; margin-top: 22px; }
.bora-aside__agents > ul { display: grid; gap: 8px; }
.bora-aside__agents li { padding: 11px 12px 10px; border-radius: 24px 8px 24px 8px; background: var(--_surface); box-shadow: var(--_shadow); transition: background-color 420ms, box-shadow 420ms; }
.bora-aside__agents li[data-off] { background: transparent; box-shadow: inset 0 0 0 1px var(--_edge); }
.bora-aside__agents li > button { display: flex; align-items: center; gap: 10px; width: 100%; padding: 0; border-radius: 14px 5px 14px 5px; }
.bora-aside__agents li > button > span:last-child { display: grid; min-width: 0; }
.bora-aside__agents li > button > span:last-child > * { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bora-aside__agents li > div { display: flex; align-items: center; justify-content: space-between; margin-top: 9px; }
.bora-aside__agents li > div > span { display: flex; gap: 8px; transition: opacity 320ms, filter 320ms; }
.bora-aside__agents li[data-off] > div > span { opacity: 0.55; filter: grayscale(1); }
.bora-aside [role="switch"] { position: relative; width: 38px; height: 23px; padding: 0; border-radius: 12px 5px 12px 5px; background: var(--_line); transition: background-color 320ms, border-radius 420ms var(--_ease); }
.bora-aside [role="switch"]::after { content: ""; position: absolute; inset: -9px -6px; }
.bora-aside [role="switch"] i { position: absolute; top: 3px; left: 3px; width: 17px; height: 17px; border-radius: 9px 4px 9px 4px; background: #fff; transition: transform 460ms cubic-bezier(0.34, 1.500, 0.5, 1), border-radius 320ms; }
.bora-aside [role="switch"][aria-checked="true"] { border-radius: 12px; background: var(--_success); }
.bora-aside [role="switch"][aria-checked="true"] i { border-radius: 9px; transform: translateX(15px); }
.bora-aside__day { margin-top: 20px; padding: 0 2px; }
.bora-aside__day > div { display: flex; align-items: end; margin-inline: 6px; border-bottom: 1.500px solid color-mix(in srgb, var(--_success) 40%, transparent); }
.bora-aside__day svg { flex: 1; min-width: 0; height: 48px; overflow: visible; fill: color-mix(in oklab, var(--_success) 62%, var(--_surface)); transform-origin: 50% 100%; transition: fill 160ms, transform 420ms var(--_ease); animation: bora-aside-grow 820ms var(--_ease) calc(var(--i) * 18ms) backwards; }
.bora-aside__day svg[data-failed] { fill: var(--_danger); }
.bora-aside__day svg[data-lit] { fill: var(--_ink); transform: rotate(9deg) scaleY(1.06); }
.bora-aside__day p { margin-top: 7px; padding-inline: 8px; color: var(--_muted); font-size: 12px; font-variant-numeric: tabular-nums; }
.bora-aside__account { margin-top: 14px; padding: 10px 8px 0; border-top: 1px solid var(--_edge); }
@keyframes bora-aside-grow { from { transform: scaleY(0); } }
@media (hover: hover) { .bora-aside nav button:not([aria-current]):hover { border-radius: 17px; background: color-mix(in srgb, var(--_ink) 4%, transparent); } }
@media (pointer: coarse) { .bora-aside nav button { min-height: 44px; } }
@media (prefers-reduced-motion: reduce) { .bora-aside * { animation: none !important; transition: none !important; } }
`;
