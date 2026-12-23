"use client";

import { useId, useRef, type ReactNode } from "react";
import { AgentChat, type AgentChatProps } from "./agent-chat";
import { Button } from "./button";

export type ChatScreenProps = AgentChatProps & {
  /** Newest first. Threads with the same group are shown together. */
  threads: { id: string; title: string; group?: string; busy?: boolean }[];
  threadId?: string;
  onThreadChange: (id: string) => void;
  onNewThread: () => void;
  /** Product name or logo, top left. */
  brand?: ReactNode;
  /** Bottom of the sidebar: account or settings. */
  account?: ReactNode;
};

export function ChatScreen({ threads, threadId, onThreadChange, onNewThread, brand, account, className, ...chat }: ChatScreenProps) {
  const id = useId();
  const drawer = useRef<HTMLDialogElement>(null);
  const groups = [...new Set(threads.map((thread) => thread.group ?? ""))];
  const current = threads.find((thread) => thread.id === threadId);

  // The same list lives in the sidebar and, on narrow screens, in a drawer
  const sidebar = (place: string, after: () => void) => (
    <div className="bora-screen__side">
      <div className="bora-screen__brand">{brand}</div>
      <Button variant="secondary" icon={<svg viewBox="0 0 16 16" {...line}><path d="M8 2.8c-1 1.8 1 3.4 0 5.2s1 3.4 0 5.2M2.8 8c1.8 1 3.4-1 5.2 0s3.4-1 5.2 0" /></svg>} onClick={() => { onNewThread(); after(); }}>New chat</Button>
      <nav aria-label="Chats">
        {groups.map((group) => (
          <section key={group} aria-labelledby={group ? `${id}-${place}-${group}` : undefined}>
            {group && <p id={`${id}-${place}-${group}`}>{group}</p>}
            <ul>
              {threads.filter((thread) => (thread.group ?? "") === group).map((thread) => (
                <li key={thread.id}>
                  <button type="button" aria-current={thread.id === threadId ? "page" : undefined} onClick={() => { onThreadChange(thread.id); after(); }}>
                    <span>{thread.title}</span>
                    {thread.busy && <small>Working</small>}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
        {threads.length === 0 && <p>Your chats will show up here.</p>}
      </nav>
      {account && <div className="bora-screen__account">{account}</div>}
    </div>
  );

  return (
    <>
      <style href="bora-chat-screen" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-screen ${className}` : "bora-screen"}>
        <aside aria-label="Sidebar">{sidebar("aside", () => {})}</aside>
        <dialog ref={drawer} className="bora-screen__drawer" aria-label="Chats" onClick={(event) => event.target === event.currentTarget && event.currentTarget.close()}>
          {sidebar("drawer", () => drawer.current?.close())}
        </dialog>
        <div className="bora-screen__main">
          <header>
            <button type="button" className="bora-screen__open" aria-label="Open chats" onClick={() => drawer.current?.showModal()}>
              <svg viewBox="0 0 16 16" {...line}><path d="M2.5 5.2c3.7-2.3 7.3 2.3 11 0M2.5 11c2.3-1.5 4.7 1.5 7 0" /></svg>
            </button>
            <h1>{current?.title ?? "New chat"}</h1>
          </header>
          {/* A new key gives each chat its own scroll position and draft */}
          <AgentChat key={threadId ?? "new"} {...chat} />
        </div>
      </div>
    </>
  );
}

const line = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

const css = `
.bora-screen {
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
:where(.dark, [data-theme="dark"]) .bora-screen {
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
.bora-screen { display: grid; grid-template-columns: 1fr; grid-template-rows: minmax(0, 1fr); width: 100%; height: 100%; min-height: 0; background: var(--_surface); color: var(--_ink); font-size: 13px; line-height: 20px; }
.bora-screen > aside { display: none; min-height: 0; background: linear-gradient(var(--_subtle), var(--_subtle)) var(--_surface); }
.bora-screen__side { box-sizing: border-box; display: flex; flex-direction: column; gap: 12px; height: 100%; padding: 14px 10px 10px; }
.bora-screen__side > button { width: 100%; }
.bora-screen__brand { min-height: 24px; padding-inline: 10px; font-size: 14px; font-weight: 550; letter-spacing: -0.01em; }
.bora-screen nav { flex: 1; min-height: 0; overflow: auto; }
.bora-screen nav p { margin: 10px 0 4px; padding-inline: 10px; color: var(--_muted); font-size: 12px; }
.bora-screen ul { margin: 0; padding: 0; list-style: none; }
.bora-screen li button { display: flex; align-items: center; gap: 8px; width: 100%; min-height: 34px; margin: 0; padding: 0 10px; border: 0; border-radius: var(--_radius); background: none; color: inherit; font: inherit; text-align: start; cursor: pointer; transition: background-color 150ms; }
.bora-screen li button > span { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bora-screen li button[aria-current] { background: color-mix(in srgb, var(--_ink) 7%, transparent); }
.bora-screen li button:focus-visible, .bora-screen__open:focus-visible { outline: 2px solid var(--_focus); outline-offset: -2px; }
.bora-screen small { color: var(--_muted); font-size: 12px; }
.bora-screen__account { padding: 8px 10px 4px; color: var(--_muted); }
.bora-screen__main { display: flex; flex-direction: column; min-width: 0; min-height: 0; }
.bora-screen__main > header { display: flex; align-items: center; gap: 4px; min-height: 48px; padding-inline: 8px 16px; }
.bora-screen h1 { min-width: 0; margin: 0; overflow: hidden; font-size: 14px; font-weight: 500; line-height: 20px; letter-spacing: -0.01em; text-overflow: ellipsis; white-space: nowrap; }
.bora-screen__open { display: grid; place-items: center; width: 40px; height: 40px; margin: 0; padding: 0; border: 0; border-radius: var(--_radius); background: none; color: inherit; cursor: pointer; }
.bora-screen__open svg { width: 18px; height: 18px; }
.bora-screen__drawer { width: min(300px, 84vw); max-width: none; height: 100dvh; max-height: none; margin: 0; padding: 0; border: 0; border-radius: 0 22px 22px 0; background: var(--_surface); color: var(--_ink); transform: translateX(-100%); transition: transform 320ms cubic-bezier(0.32, 0.72, 0, 1), overlay 320ms allow-discrete, display 320ms allow-discrete; }
.bora-screen__drawer[open] { transform: none; }
.bora-screen__drawer::backdrop { background: rgb(0 0 0 / 0); transition: background-color 320ms, overlay 320ms allow-discrete, display 320ms allow-discrete; }
.bora-screen__drawer[open]::backdrop { background: rgb(0 0 0 / 0.3); }
@starting-style { .bora-screen__drawer[open] { transform: translateX(-100%); } .bora-screen__drawer[open]::backdrop { background: rgb(0 0 0 / 0); } }
@media (hover: hover) { .bora-screen li button:hover, .bora-screen__open:hover { background: color-mix(in srgb, var(--_ink) 5%, transparent); } }
@media (pointer: coarse) { .bora-screen li button { min-height: 44px; } }
@media (prefers-reduced-motion: reduce) { .bora-screen__drawer { transform: none; transition: none; } }
/* A full page follows the viewport */
@media (min-width: 860px) {
  .bora-screen { grid-template-columns: 248px minmax(0, 1fr); }
  .bora-screen > aside { display: block; }
  .bora-screen__open { display: none; }
  .bora-screen__main > header { padding-inline-start: 20px; }
}
`;
