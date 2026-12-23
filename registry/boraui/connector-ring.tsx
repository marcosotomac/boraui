"use client";

import { useState, type CSSProperties } from "react";
import { AgentMark } from "./agent-mark";
import { AppLogo, appTitle, type AppName } from "./app-logo";
import { Button } from "./button";

export type Connector = {
  id: string;
  app: AppName;
  connected: boolean;
  /** What the agent can do with it, in plain words: "Reads threads and drafts replies". */
  can: string;
  /** The account in use: "ana@example.com". */
  account?: string;
};

export type ConnectorRingProps = {
  /** The agent in the middle. */
  agent: string;
  /** Four to ten fit comfortably. */
  connectors: Connector[];
  /** Start the real sign-in here and update connected when it ends. */
  onConnect: (connector: Connector) => void | Promise<void>;
  onDisconnect: (connector: Connector) => void | Promise<void>;
  className?: string;
};

/** The apps around an agent. Connecting one ties a thread of wind to it and pulls it closer. */
export function ConnectorRing({ agent, connectors, onConnect, onDisconnect, className }: ConnectorRingProps) {
  const [picked, setPicked] = useState<string>();
  const [busy, setBusy] = useState<string>();
  const [failed, setFailed] = useState<string>();
  const current = connectors.find((item) => item.id === picked) ?? connectors.find((item) => !item.connected) ?? connectors[0];
  const tied = connectors.filter((item) => item.connected).length;
  const place = (index: number, connected: boolean): [number, number] => {
    const angle = (index / connectors.length) * Math.PI * 2 - Math.PI / 2 + Math.PI / connectors.length;
    const reach = connected ? 0.84 : 1;
    return [50 + Math.cos(angle) * 40 * reach, 50 + Math.sin(angle) * 37 * reach];
  };
  async function toggle(item: Connector) {
    setPicked(item.id);
    setBusy(item.id);
    setFailed(undefined);
    try {
      await (item.connected ? onDisconnect(item) : onConnect(item));
    } catch {
      setFailed(item.id);
    }
    setBusy(undefined);
  }
  const at = connectors.indexOf(current);
  const [lookX, lookY] = current ? place(at, current.connected) : [50, 50];

  return (
    <>
      <style href="bora-connector-ring" precedence="default">
        {css}
      </style>
      <div role="group" aria-label={`Apps for ${agent}`} className={className ? `bora-ring ${className}` : "bora-ring"}>
        <div className="bora-ring__field">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" aria-hidden="true">
            {connectors.map((item, index) => {
              const [x, y] = place(index, true);
              const [dx, dy] = [(50 - y) * 0.22, (x - 50) * 0.22];
              const d = `M${x} ${y}C${x + (50 - x) * 0.35 + dx} ${y + (50 - y) * 0.35 + dy} ${x + (50 - x) * 0.65 - dx} ${y + (50 - y) * 0.65 - dy} 50 50`;
              return <g key={item.id} data-on={item.connected || undefined} data-busy={busy === item.id || undefined}><path d={d} /><path d={d} /></g>;
            })}
          </svg>
          <span className="bora-ring__agent"><AgentMark name={agent} size={92} label={null} look={[(lookX - 50) / 40, (lookY - 50) / 40]} status={busy ? "running" : undefined} /></span>
          {connectors.map((item, index) => {
            const [x, y] = place(index, item.connected);
            return (
              <button key={item.id} type="button" aria-pressed={item === current} aria-label={`${appTitle(item.app)}, ${item.connected ? "connected" : "not connected"}`} data-on={item.connected || undefined} style={{ "--x": x, "--y": y } as CSSProperties} onClick={() => setPicked(item.id)}>
                <AppLogo app={item.app} size={28} label={null} />
              </button>
            );
          })}
        </div>
        {current && (
          <div className="bora-ring__card">
            <div key={current.id}>
              <strong>{appTitle(current.app)}</strong>
              <p>{current.can}</p>
              <p role="status" data-failed={failed === current.id || undefined}>{failed === current.id ? "It didn’t connect. Try again." : busy === current.id ? "One moment" : current.connected ? current.account ?? "Connected" : `${tied} of ${connectors.length} connected`}</p>
            </div>
            <Button variant={current.connected ? "secondary" : "primary"} loading={busy === current.id} onClick={() => toggle(current)}>{current.connected ? "Disconnect" : "Connect"}</Button>
          </div>
        )}
      </div>
    </>
  );
}

const css = `
.bora-ring {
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
:where(.dark, [data-theme="dark"]) .bora-ring {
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
.bora-ring { box-sizing: border-box; width: 100%; padding: 10px; border-radius: 30px; background: var(--_surface); color: var(--_ink); box-shadow: var(--_shadow); font-size: 13px; line-height: 19px; text-align: start; }
.bora-ring__field { position: relative; height: 380px; border-radius: 22px; background: radial-gradient(closest-side, var(--_subtle), transparent); container-type: size; }
.bora-ring__field > svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.bora-ring__field > svg g path { stroke: color-mix(in srgb, var(--_ink) 14%, transparent); stroke-width: 2; stroke-linecap: round; vector-effect: non-scaling-stroke; opacity: 0; transition: opacity 500ms; }
.bora-ring__field > svg g:is([data-on], [data-busy]) path { opacity: 1; }
.bora-ring__field > svg g path + path { stroke: var(--_ink); stroke-dasharray: 26 134; animation: bora-ring-flow 2.8s linear infinite; }
.bora-ring__field > svg g:nth-child(2n) path + path { animation-delay: -1.1s; }
.bora-ring__field > svg g:nth-child(3n) path + path { animation-delay: -1.9s; }
.bora-ring__agent { position: absolute; top: 50%; left: 50%; display: grid; margin: -54px 0 0 -46px; }
.bora-ring__field button { position: absolute; top: 0; left: 0; display: grid; place-items: center; width: 58px; height: 58px; margin: -29px 0 0 -29px; padding: 0; border: 0; border-radius: 23px 8px 23px 8px; background: #fff; color: #18181b; box-shadow: 0 0 0 1px rgb(0 0 0 / 0.07), 0 10px 24px -12px rgb(0 0 0 / 0.28); cursor: pointer; transform: translate(calc(var(--x) * 1cqw), calc(var(--y) * 1cqh)); transition: transform 900ms cubic-bezier(0.34, 1.3, 0.5, 1), border-radius 700ms var(--_ease); }
.bora-ring__field button[data-on] { border-radius: 50%; }
.bora-ring__field button > svg { transition: transform 420ms var(--_ease), filter 500ms, opacity 500ms; }
.bora-ring__field button:not([data-on]) > svg { filter: saturate(0.25); opacity: 0.72; }
.bora-ring__field button:is([aria-pressed="true"], :hover) > svg { filter: none; opacity: 1; transform: scale(1.12); }
.bora-ring__field button[aria-pressed="true"] { outline: 2px solid var(--_ink); outline-offset: 3px; }
.bora-ring__field button:focus-visible { outline: 2px solid var(--_focus); outline-offset: 3px; }
.bora-ring__card { display: flex; align-items: center; justify-content: space-between; gap: 16px; min-height: 84px; padding: 8px 12px 8px 16px; }
.bora-ring__card > button { flex: none; }
.bora-ring__card > div { min-width: 0; animation: bora-ring-in 460ms var(--_ease); }
.bora-ring strong { font-size: 16px; font-weight: 550; line-height: 22px; letter-spacing: -0.015em; }
.bora-ring p { margin: 0; color: var(--_muted); overflow-wrap: anywhere; }
.bora-ring p:first-of-type { color: var(--_ink); }
.bora-ring p[data-failed] { color: var(--_danger); }
@keyframes bora-ring-flow { from { stroke-dashoffset: 160; } to { stroke-dashoffset: 0; } }
@keyframes bora-ring-in { from { opacity: 0; transform: translateY(6px); } }
@media (prefers-reduced-motion: reduce) { .bora-ring *, .bora-ring__field button { transition: none !important; animation: none !important; } }
`;
