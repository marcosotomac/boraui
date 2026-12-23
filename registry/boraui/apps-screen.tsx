"use client";

import { useId, useState, type CSSProperties } from "react";
import { AgentMark } from "./agent-mark";
import { AppLogo, appTitle, type AppName } from "./app-logo";
import { AppShell, type AppShellProps } from "./app-shell";
import { Button } from "./button";

export type DirectoryApp = {
  app: AppName;
  category: string;
  /** What agents can do with it: "Reads threads and drafts replies". */
  can: string;
  /** Names of the agents that use it. Leave it empty until it is connected. */
  agents: string[];
};

export type AppsScreenProps = {
  /** Everything App Shell needs except its title and content. */
  shell: Omit<AppShellProps, "title" | "actions" | "children" | "panel" | "panelLabel">;
  /** The whole directory. An app is connected when some agent uses it. */
  apps: DirectoryApp[];
  /** Start the real sign-in here, then give the app its agents. */
  onConnect: (app: DirectoryApp) => void | Promise<void>;
  /** Opens the permissions of a connected app. */
  onManage: (app: DirectoryApp) => void;
  className?: string;
};

const WIDE = 100;

/** The apps your agents can reach. The threads at the top show who touches what. */
export function AppsScreen({ shell, apps, onConnect, onManage, className }: AppsScreenProps) {
  const id = useId();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [lit, setLit] = useState<string>();
  const [busy, setBusy] = useState<AppName>();
  const [failed, setFailed] = useState<AppName>();
  const tied = apps.filter((item) => item.agents.length > 0);
  const agents = [...new Set(tied.flatMap((item) => item.agents))];
  const categories = [...new Set(apps.map((item) => item.category))];
  const needle = query.trim().toLowerCase();
  const found = apps.filter((item) => (!category || item.category === category) && `${appTitle(item.app)} ${item.can}`.toLowerCase().includes(needle));
  const spot = (index: number, count: number) => ((index + 0.5) / count) * WIDE;
  const on = (item: DirectoryApp) => !lit || lit === item.app || item.agents.includes(lit);

  async function connect(item: DirectoryApp) {
    setBusy(item.app);
    setFailed(undefined);
    try { await onConnect(item); } catch { setFailed(item.app); }
    setBusy(undefined);
  }

  return (
    <AppShell {...shell} title="Apps" className={className ? `bora-apps-app ${className}` : "bora-apps-app"}>
      <style href="bora-apps-screen" precedence="default">
        {css}
      </style>
      <div className="bora-apps">
        {tied.length > 0 && (
          <div className="bora-apps__loom" role="group" aria-label="Who uses what" onPointerLeave={() => setLit(undefined)}>
            <div>
              {agents.map((agent, index) => (
                <button key={agent} type="button" data-off={(lit && lit !== agent && !tied.find((item) => item.app === lit)?.agents.includes(agent)) || undefined} aria-label={`${agent} uses ${tied.filter((item) => item.agents.includes(agent)).map((item) => appTitle(item.app)).join(", ")}`} style={{ "--x": `${spot(index, agents.length)}%` } as CSSProperties} onPointerEnter={() => setLit(agent)} onFocus={() => setLit(agent)} onBlur={() => setLit(undefined)}>
                  <AgentMark name={agent} size={52} label={null} status={lit === agent ? "running" : undefined} /><span>{agent}</span>
                </button>
              ))}
            </div>
            <svg viewBox={`0 0 ${WIDE} 100`} preserveAspectRatio="none" fill="none" aria-hidden="true">
              {tied.flatMap((item, to) => item.agents.map((agent) => {
                const [x1, x2] = [spot(agents.indexOf(agent), agents.length), spot(to, tied.length)];
                return <path key={agent + item.app} data-on={(lit && (lit === agent || lit === item.app)) || undefined} data-off={(lit && lit !== agent && lit !== item.app) || undefined} d={`M${x1} 0C${x1} 62 ${x2} 38 ${x2} 100`} />;
              }))}
            </svg>
            <div>
              {tied.map((item, index) => (
                <button key={item.app} type="button" className="bora-apps__logo" data-off={!on(item) || undefined} aria-label={`${appTitle(item.app)}, used by ${item.agents.join(", ")}`} style={{ "--x": `${spot(index, tied.length)}%` } as CSSProperties} onPointerEnter={() => setLit(item.app)} onFocus={() => setLit(item.app)} onBlur={() => setLit(undefined)} onClick={() => onManage(item)}>
                  <AppLogo app={item.app} size={25} label={null} />
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="bora-apps__tools">
          <input type="search" aria-label="Search apps" placeholder={`Search ${apps.length} apps`} value={query} onChange={(event) => setQuery(event.target.value)} />
          <div role="group" aria-label="Category">
            {["", ...categories].map((name) => <button key={name} type="button" aria-pressed={category === name} onClick={() => setCategory(name)}>{name || "All"}</button>)}
          </div>
        </div>
        <ul className="bora-apps__grid" aria-label="Directory">
          {found.map((item) => (
            <li key={item.app} aria-labelledby={`${id}${item.app}`} data-tied={item.agents.length > 0 || undefined}>
              <span className="bora-apps__logo"><AppLogo app={item.app} size={25} label={null} /></span>
              <strong id={`${id}${item.app}`}>{appTitle(item.app)}</strong>
              <p>{failed === item.app ? "It didn’t connect. Try again." : item.can}</p>
              <div>
                {item.agents.length > 0
                  ? <><span className="bora-apps__users">{item.agents.map((agent) => <AgentMark key={agent} name={agent} size={24} />)}</span><Button size="sm" variant="ghost" aria-label={`Manage ${appTitle(item.app)}`} onClick={() => onManage(item)}>Manage</Button></>
                  : <Button size="sm" variant="secondary" loading={busy === item.app} aria-label={`Connect ${appTitle(item.app)}`} onClick={() => connect(item)}>Connect</Button>}
              </div>
            </li>
          ))}
        </ul>
        {found.length === 0 && <p className="bora-apps__none">No app matches “{query}”.</p>}
      </div>
    </AppShell>
  );
}

const css = `
.bora-apps-app {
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
:where(.dark, [data-theme="dark"]) .bora-apps-app {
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
.bora-apps { padding: 0 22px 28px; container-type: inline-size; }
.bora-apps__loom { margin: 2px 0 26px; padding: 22px 12px 24px; border-radius: 30px 10px 30px 10px; background: var(--_subtle); }
.bora-apps__loom > div { position: relative; height: 80px; }
.bora-apps__loom > div:last-child { height: 54px; }
.bora-apps__loom > svg { display: block; width: 100%; height: 108px; }
.bora-apps__loom > svg path { stroke: var(--_line); stroke-width: 1.5; vector-effect: non-scaling-stroke; opacity: 0.55; transition: opacity 400ms, stroke 400ms; }
.bora-apps__loom > svg path[data-off] { opacity: 0.1; }
.bora-apps__loom > svg path[data-on] { stroke: var(--_ink); stroke-width: 2; stroke-dasharray: 14 9; opacity: 1; animation: bora-apps-flow 900ms linear infinite; }
.bora-apps__loom button { position: absolute; left: var(--x); display: grid; justify-items: center; gap: 3px; padding: 0; border-radius: 16px; font-size: 12px; line-height: 18px; transform: translateX(-50%); transition: opacity 400ms, transform 480ms var(--_ease); }
.bora-apps__loom button[data-off] { opacity: 0.32; }
.bora-apps__logo { display: grid !important; box-sizing: border-box; place-items: center; width: 50px; height: 50px; border-radius: 20px 8px 20px 8px !important; background: #fff !important; color: #18181b !important; box-shadow: 0 0 0 1px rgb(0 0 0 / 0.07), 0 8px 18px -12px rgb(0 0 0 / 0.3); }
.bora-apps__tools { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 14px; margin-bottom: 16px; }
.bora-apps__tools input { box-sizing: border-box; width: 230px; max-width: 100%; height: 38px; margin: 0; padding: 0 14px; border: 1px solid var(--_line); border-radius: 15px 6px 15px 6px; background: var(--_surface); color: var(--_ink); font: inherit; font-size: 14px; }
.bora-apps__tools input::placeholder { color: var(--_muted); opacity: 1; }
.bora-apps__tools input:focus-visible { outline: 2px solid var(--_focus); outline-offset: 1px; }
.bora-apps__tools > div { display: flex; flex-wrap: wrap; gap: 2px; }
.bora-apps__tools button { min-height: 34px; padding: 0 12px; border-radius: 13px 5px 13px 5px; color: var(--_muted); transition: background-color 200ms, color 200ms; }
.bora-apps__tools button[aria-pressed="true"] { background: color-mix(in srgb, var(--_ink) 8%, transparent); color: var(--_ink); font-weight: 550; }
.bora-apps__grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 230px), 1fr)); gap: 12px; margin: 0; padding: 0; color: inherit; list-style: none; }
.bora-apps__grid li { display: grid; grid-template-rows: auto auto 1fr auto; margin: 0; padding: 18px; border-radius: 26px 10px 26px 10px; background: var(--_surface); box-shadow: var(--_shadow); animation: bora-apps-in 460ms var(--_ease); transition: border-radius 460ms var(--_ease), transform 460ms var(--_ease); }
.bora-apps__grid strong { margin-top: 14px; font-size: 15px; font-weight: 550; letter-spacing: -0.015em; }
.bora-apps__grid p { margin: 2px 0 14px; color: var(--_muted); text-wrap: pretty; }
.bora-apps__grid li > div { display: flex; align-items: center; justify-content: space-between; min-height: 36px; }
.bora-apps__users { display: flex; gap: 4px; animation: bora-apps-in 700ms var(--_ease); }
.bora-apps__none { margin: 40px 0; color: var(--_muted); text-align: center; }
@keyframes bora-apps-flow { to { stroke-dashoffset: -23; } }
@keyframes bora-apps-in { from { opacity: 0; transform: translateY(10px) scale(0.98); } }
@container (max-width: 560px) { .bora-apps__loom button > span:last-child { display: none; } .bora-apps__loom > div:first-child { height: 58px; } .bora-apps__loom .bora-apps__logo { width: 36px; height: 36px; border-radius: 14px 6px 14px 6px !important; } .bora-apps__loom .bora-apps__logo svg { width: 19px; height: 19px; } .bora-apps__tools input { width: 100%; font-size: 16px; } }
@container (max-width: 460px) { .bora-apps__grid { grid-template-columns: 1fr 1fr; gap: 8px; } .bora-apps__grid li { padding: 13px; } .bora-apps__grid li > div { flex-wrap: wrap; } }
@media (hover: hover) { .bora-apps__grid li:hover { border-radius: 26px; transform: translateY(-2px); } .bora-apps__tools button:hover { color: var(--_ink); } .bora-apps__loom button:hover { transform: translateX(-50%) translateY(-3px); } }
@media (prefers-reduced-motion: reduce) { .bora-apps * { transition: none !important; animation: none !important; } }
`;
