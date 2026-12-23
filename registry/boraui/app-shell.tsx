"use client";

import { useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { AgentMark } from "./agent-mark";
import type { Status } from "./status-icon";

export type ShellItem = {
  id: string;
  label: string;
  /** 18 pixels wide. */
  icon?: ReactNode;
  /** The name of an agent, to show its creature instead of an icon. */
  agent?: string;
  status?: Status;
  /** How many things wait inside. */
  count?: number;
};

export type AppShellProps = {
  workspace: { name: string; logo?: ReactNode };
  /** The main places of the app. */
  nav: ShellItem[];
  /** More places under a title: agents, projects, recent chats. */
  groups?: { label: string; items: ShellItem[] }[];
  /** The id of the open place. */
  current: string;
  onNavigate: (id: string) => void;
  /** Shows the search button. Open a Command Menu here. */
  onSearch?: () => void;
  /** The person, at the bottom of the sidebar. */
  account?: ReactNode;
  /** Title of the open place. */
  title: ReactNode;
  /** Buttons on the right of the title. */
  actions?: ReactNode;
  children: ReactNode;
  /** A second sheet on the right. It moves under the page when there is no room. */
  panel?: ReactNode;
  /** Starts with a narrow sidebar, for pages that need the room. */
  defaultSlim?: boolean;
  /** Accessible name of the panel. */
  panelLabel?: string;
  className?: string;
};

/** The frame of an app: a sidebar where agents live, a sheet for the page and another for its details. */
export function AppShell({ workspace, nav, groups = [], current, onNavigate, onSearch, account, title, actions, children, panel, panelLabel = "Details", defaultSlim = false, className }: AppShellProps) {
  const id = useId();
  const drawer = useRef<HTMLDialogElement>(null);
  const aside = useRef<HTMLElement>(null);
  const [slim, setSlim] = useState(defaultSlim);
  const [mark, setMark] = useState<{ y: number; h: number }>();

  // One highlight slides between places instead of jumping
  useLayoutEffect(() => {
    const el = aside.current?.querySelector<HTMLElement>("[aria-current]");
    setMark(el ? { y: el.offsetTop, h: el.offsetHeight } : undefined);
  }, [current, slim, groups.length, nav.length]);

  const item = (entry: ShellItem, after?: () => void) => (
    <li key={entry.id}>
      <button type="button" title={slim && !after ? entry.label : undefined} aria-current={entry.id === current ? "page" : undefined} onClick={() => { onNavigate(entry.id); after?.(); }}>
        {entry.agent ? <AgentMark name={entry.agent} status={entry.status} size={24} label={null} /> : entry.icon && <span className="bora-shell__icon">{entry.icon}</span>}
        <span className="bora-shell__label">{entry.label}</span>
        {entry.count ? <small>{entry.count}</small> : null}
      </button>
    </li>
  );
  const places = (where: string, after?: () => void) => (
    <nav aria-label="Main">
      {!after && mark && <i style={{ "--y": `${mark.y}px`, height: mark.h } as CSSProperties} />}
      <ul>{nav.map((entry) => item(entry, after))}</ul>
      {groups.map((group) => (
        <div key={group.label}>
          <p id={`${id}${where}${group.label}`}>{group.label}</p>
          <ul aria-labelledby={`${id}${where}${group.label}`}>{group.items.map((entry) => item(entry, after))}</ul>
        </div>
      ))}
    </nav>
  );
  const search = onSearch && (
    <button type="button" className="bora-shell__search" aria-label="Search" onClick={() => { drawer.current?.close(); onSearch(); }}>
      <svg viewBox="0 0 18 18" {...line}><path d="M12.6 12.8c-2 1.9-5.6 1.8-7.5-.3-2-2.3-1.7-6 .8-7.7 2.3-1.6 5.7-1 7.3 1.3 1.4 2.1 1.1 4.9-.6 6.7Zm0 0c.7 1.3 1.5 2 2.7 2.5" /></svg>
      <span className="bora-shell__label">Search</span>
    </button>
  );

  return (
    <>
      <style href="bora-app-shell" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-shell ${className}` : "bora-shell"}>
        <div className="bora-shell__body" data-slim={slim || undefined} data-panel={panel != null || undefined}>
          <aside ref={aside} aria-label="Sidebar">
            <div className="bora-shell__top">
              {workspace.logo}
              <strong className="bora-shell__label">{workspace.name}</strong>
              <button type="button" className="bora-shell__square" aria-expanded={!slim} aria-label={slim ? "Widen the sidebar" : "Narrow the sidebar"} onClick={() => setSlim(!slim)}>
                <svg viewBox="0 0 18 18" {...line}><path d="M7.5 3h6A1.5 1.5 0 0 1 15 4.5v5.5a5 5 0 0 1-5 5H4.5A1.5 1.5 0 0 1 3 13.5v-6A4.5 4.5 0 0 1 7.5 3ZM7.2 3.2v11.6" /></svg>
              </button>
            </div>
            {search}
            {places("a")}
            {account && <div className="bora-shell__account">{account}</div>}
          </aside>
          <dialog ref={drawer} aria-label="Menu" onClick={(event) => event.target === event.currentTarget && event.currentTarget.close()}>
            <div>
              <div className="bora-shell__top">{workspace.logo}<strong>{workspace.name}</strong></div>
              {search}
              {places("d", () => drawer.current?.close())}
              {account && <div className="bora-shell__account">{account}</div>}
            </div>
          </dialog>
          <section className="bora-shell__sheet" aria-labelledby={`${id}title`}>
            <header>
              <button type="button" className="bora-shell__square bora-shell__open" aria-label="Open the menu" onClick={() => drawer.current?.showModal()}>
                <svg viewBox="0 0 18 18" {...line}><path d="M3 6c4-2.4 8 2.4 12 0M3 12.3c2.5-1.5 5 1.5 7.5 0" /></svg>
              </button>
              <h2 id={`${id}title`}>{title}</h2>
              {actions && <div className="bora-shell__actions">{actions}</div>}
            </header>
            <div className="bora-shell__page">{children}</div>
          </section>
          {panel != null && <section className="bora-shell__panel" aria-label={panelLabel}>{panel}</section>}
        </div>
      </div>
    </>
  );
}

const line = { width: 18, height: 18, fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

const css = `
.bora-shell {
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
:where(.dark, [data-theme="dark"]) .bora-shell {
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
.bora-shell { width: 100%; height: 100%; min-height: 0; container-type: inline-size; background: linear-gradient(var(--_subtle), var(--_subtle)) var(--_surface); color: var(--_ink); font-size: 13px; line-height: 20px; text-align: start; }
.bora-shell__body { box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; min-height: 100%; padding: 8px; }
.bora-shell__body > aside { display: none; }
.bora-shell aside, .bora-shell dialog > div { box-sizing: border-box; flex-direction: column; min-height: 0; padding: 8px 4px 4px; }
:where(.bora-shell button) { margin: 0; border: 0; background: none; color: inherit; font: inherit; cursor: pointer; }
:where(.bora-shell) :is(.bora-shell__square, .bora-shell__search, nav li button):focus-visible { outline: 2px solid var(--_focus); outline-offset: 1px; }
.bora-shell__top { display: flex; align-items: center; gap: 9px; min-height: 36px; padding-inline: 9px 0; }
.bora-shell__top > strong { flex: 1; min-width: 0; overflow: hidden; font-size: 14px; font-weight: 550; letter-spacing: -0.015em; text-overflow: ellipsis; white-space: nowrap; }
.bora-shell__square { display: grid; flex: none; place-items: center; width: 34px; height: 34px; padding: 0; border-radius: 12px 5px 12px 5px; color: var(--_muted) !important; transition: background-color 180ms, border-radius 320ms var(--_ease); }
.bora-shell__search { display: flex; align-items: center; gap: 9px; width: 100%; min-height: 36px; margin: 8px 0 10px !important; padding: 0 9px; border-radius: 14px 6px 14px 6px; background: var(--_surface) !important; color: var(--_muted) !important; box-shadow: var(--_shadow); text-align: start; }
.bora-shell__search svg { flex: none; }
.bora-shell nav { position: relative; flex: 1; min-height: 0; overflow: hidden auto; scrollbar-width: none; }
.bora-shell nav > i { position: absolute; top: 0; right: 0; left: 0; border-radius: 14px 6px 14px 6px; background: color-mix(in srgb, var(--_ink) 7%, transparent); transform: translateY(var(--y)); transition: transform 480ms cubic-bezier(0.34, 1.25, 0.5, 1), height 300ms var(--_ease); }
.bora-shell nav p { margin: 18px 0 4px; padding-inline: 10px; color: var(--_muted); font-size: 12px; white-space: nowrap; transition: opacity 200ms; }
.bora-shell nav ul { display: block; margin: 0; padding: 0; color: inherit; list-style: none; }
.bora-shell nav li { display: block; margin: 0; }
.bora-shell nav li button { display: flex; align-items: center; gap: 9px; width: 100%; min-height: 34px; padding: 0 10px 0 8px; border-radius: 14px 6px 14px 6px; color: color-mix(in srgb, var(--_ink) 78%, transparent); text-align: start; transition: background-color 180ms, color 180ms; }
.bora-shell nav [aria-current] { color: var(--_ink); font-weight: 550; }
.bora-shell dialog nav [aria-current] { background: color-mix(in srgb, var(--_ink) 7%, transparent); }
.bora-shell__icon { display: grid; flex: none; place-items: center; width: 24px; height: 24px; }
.bora-shell nav .bora-shell__label { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bora-shell nav small { color: var(--_muted); font-size: 12px; font-variant-numeric: tabular-nums; }
.bora-shell__label { transition: opacity 220ms; }
.bora-shell__account { min-height: 40px; padding: 10px 8px 2px; }
.bora-shell__sheet, .bora-shell__panel { box-sizing: border-box; min-width: 0; min-height: 0; border-radius: 26px 10px 26px 10px; background: var(--_surface); box-shadow: var(--_shadow); }
.bora-shell__sheet { display: flex; flex-direction: column; overflow: hidden; }
.bora-shell__sheet > header { display: flex; flex: none; align-items: center; gap: 8px; min-height: 52px; padding-inline: 10px 12px; }
.bora-shell h2 { flex: 1; min-width: 0; margin: 0; overflow: hidden; font-size: 14px; font-weight: 550; line-height: 20px; letter-spacing: -0.012em; text-overflow: ellipsis; white-space: nowrap; }
.bora-shell__actions { display: flex; align-items: center; gap: 6px; }
.bora-shell__page { flex: 1; min-width: 0; min-height: 0; }
.bora-shell__panel { border-radius: 10px 26px 10px 26px; animation: bora-shell-in 620ms var(--_ease); }
.bora-shell dialog { width: min(292px, 84vw); max-width: none; height: 100dvh; max-height: none; margin: 0; padding: 0; border: 0; border-radius: 0 34px 12px 0; background: var(--_surface); color: var(--_ink); transform: translateX(-100%); transition: transform 380ms var(--_ease), overlay 380ms allow-discrete, display 380ms allow-discrete; }
.bora-shell dialog > div { display: flex; height: 100%; padding: 14px 12px; }
.bora-shell dialog nav li button { min-height: 44px; }
.bora-shell dialog[open] { transform: none; }
.bora-shell dialog::backdrop { background: rgb(0 0 0 / 0); transition: background-color 380ms, overlay 380ms allow-discrete, display 380ms allow-discrete; }
.bora-shell dialog[open]::backdrop { background: rgb(0 0 0 / 0.32); }
@starting-style { .bora-shell dialog[open] { transform: translateX(-100%); } .bora-shell dialog[open]::backdrop { background: rgb(0 0 0 / 0); } }
@container (min-width: 820px) {
  .bora-shell__body { grid-template-columns: 224px minmax(0, 1fr); grid-template-rows: minmax(0, 1fr); height: 100%; transition: grid-template-columns 520ms var(--_ease); }
  .bora-shell__body > aside { display: flex; }
  .bora-shell__body[data-slim] { grid-template-columns: 50px minmax(0, 1fr); }
  .bora-shell__body[data-slim] .bora-shell__label { opacity: 0; }
  .bora-shell__body[data-slim] nav p { opacity: 0; }
  .bora-shell__body[data-slim] > aside nav li:not(:has(svg, img)) { display: none; }
  .bora-shell__body[data-slim] nav small { display: none; }
  .bora-shell__body[data-slim] .bora-shell__top { padding-inline: 4px; }
  .bora-shell__body[data-slim] .bora-shell__top > :not(button), .bora-shell__body[data-slim] .bora-shell__account { display: none; }
  .bora-shell__open { display: none; }
  .bora-shell__sheet > header { padding-inline-start: 22px; }
  .bora-shell__page { overflow: hidden auto; }
}
@container (min-width: 1100px) {
  .bora-shell__body[data-panel] { grid-template-columns: 224px minmax(0, 1fr) 320px; }
  .bora-shell__body[data-panel][data-slim] { grid-template-columns: 50px minmax(0, 1fr) 320px; }
  .bora-shell__panel { overflow: hidden auto; }
}
@container (min-width: 820px) and (max-width: 1099.9px) {
  .bora-shell__body[data-panel] { grid-template-rows: minmax(0, 1fr) minmax(0, 38%); }
  .bora-shell__body[data-panel] > aside { grid-row: 1 / 3; }
  .bora-shell__panel { overflow: hidden auto; }
}
@keyframes bora-shell-in { from { opacity: 0; transform: translateX(16px); } }
@media (hover: hover) {
  .bora-shell nav li button:not([aria-current]):hover { background: color-mix(in srgb, var(--_ink) 4%, transparent); color: var(--_ink); }
  .bora-shell__square:hover { border-radius: 12px; background: color-mix(in srgb, var(--_ink) 6%, transparent) !important; }
}
@media (pointer: coarse) { .bora-shell__square { width: 44px; height: 44px; } }
@media (prefers-reduced-motion: reduce) { .bora-shell *, .bora-shell__body { transition: none !important; animation: none !important; } }
`;
