"use client";

import { useRef, useState, type FormEvent, type PointerEvent, type ReactNode } from "react";
import { Switch } from "./switch";

export type ServerAccess = "allow" | "ask" | "off";
export type Server = {
  id: string;
  name: string;
  logo: ReactNode;
  /** Where it runs. */
  place: "local" | "remote";
  on: boolean;
  /** The sign in ran out. */
  expired?: boolean;
  /** When it was last used, such as "2 min ago". */
  used?: string;
  /** How busy it was lately, oldest first, from 0 to 1. */
  pulse?: number[];
  tools: { name: string; does: string; access: ServerAccess }[];
  /** Newest first. */
  calls?: { id: string; time: string; tool: string; about: string; took: string }[];
};

export type ServerPanelProps = {
  servers: Server[];
  onToggle: (id: string, on: boolean) => void;
  onAccess: (id: string, tool: string, access: ServerAccess) => void;
  /** Starts the sign in again. Reject if it fails. */
  onReconnect: (id: string) => void | Promise<void>;
  /** Shows the button to add one. Reject to keep the form open. */
  onAdd?: (server: { name: string; address: string }) => void | Promise<void>;
  onRemove?: (id: string) => void;
  /** The one that starts open. */
  defaultOpen?: string;
  title?: string;
  className?: string;
};

const ACCESS: [ServerAccess, string][] = [["allow", "Allow"], ["ask", "Ask"], ["off", "Off"]];

/** Every MCP server an agent can reach: whether it answers, what it may do and what it just did. */
export function ServerPanel({ servers, onToggle, onAccess, onReconnect, onAdd, onRemove, defaultOpen, title = "MCP servers", className }: ServerPanelProps) {
  const [open, setOpen] = useState(defaultOpen);
  const [adding, setAdding] = useState(false);
  const [busy, setBusy] = useState<string>();
  const [failed, setFailed] = useState<string>();
  const glide = useRef<HTMLSpanElement>(null);
  const working = servers.filter((server) => server.on && !server.expired);
  const tools = working.reduce((sum, server) => sum + server.tools.filter((tool) => tool.access !== "off").length, 0);

  /** One soft light goes from row to row with the mouse. */
  function light(event: PointerEvent<HTMLElement>) {
    const row = (event.target as HTMLElement).closest<HTMLElement>("[data-row]"), el = glide.current;
    if (!el) return;
    el.style.opacity = row ? "1" : "0";
    if (row) { el.style.transform = `translateY(${row.offsetTop}px)`; el.style.height = `${row.offsetHeight}px`; }
  }
  async function run(id: string, work: () => void | Promise<void>) {
    setBusy(id);
    setFailed(undefined);
    try { await work(); return true; } catch { setFailed(id); return false; } finally { setBusy(undefined); }
  }
  async function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget, data = new FormData(form);
    if (await run("new", () => onAdd!({ name: String(data.get("name")).trim(), address: String(data.get("address")).trim() }))) { form.reset(); setAdding(false); }
  }

  return (
    <>
      <style href="bora-server-panel" precedence="default">
        {css}
      </style>
      <section className={className ? `bora-servers ${className}` : "bora-servers"} aria-label={title}>
        <header>
          <div><h3>{title}</h3><p>{working.length} of {servers.length} connected, {tools} tools ready</p></div>
          {onAdd && <button type="button" className="bora-servers__add" aria-expanded={adding} onClick={() => setAdding(!adding)}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3.500v9M3.5 8h9" /></svg>Add server</button>}
        </header>
        {onAdd && (
          <div className="bora-servers__fold" data-open={adding || undefined} inert={!adding}><div>
            <form onSubmit={add}>
              <label>Name<input name="name" required placeholder="Stripe" autoComplete="off" /></label>
              <label>Address or command<input name="address" required placeholder="https://mcp.stripe.com" autoComplete="off" spellCheck={false} /></label>
              <button type="submit" disabled={busy === "new"}>{busy === "new" ? "Connecting" : "Connect"}</button>
              {failed === "new" && <p role="alert">It didn’t answer. Check the address and try again.</p>}
            </form>
          </div></div>
        )}
        <div className="bora-servers__list" onPointerMove={light} onPointerLeave={() => { if (glide.current) glide.current.style.opacity = "0"; }}>
          <span ref={glide} className="bora-servers__glide" aria-hidden="true" />
          {servers.map((server) => {
            const shown = open === server.id, bad = server.on && server.expired;
            return (
              <article key={server.id} data-open={shown || undefined} data-off={!server.on || undefined}>
                <div data-row="">
                  <button type="button" className="bora-servers__name" aria-expanded={shown} onClick={() => setOpen(shown ? undefined : server.id)}>
                    <span className="bora-servers__logo" aria-hidden="true">{server.logo}</span>
                    <span><strong>{server.name}<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m5 6.5 3 3 3-3" /></svg></strong><small>{server.place === "local" ? "On this computer" : "Remote"}, {server.tools.length} {server.tools.length === 1 ? "tool" : "tools"}</small></span>
                  </button>
                  {bad ? <span className="bora-servers__state" data-bad="">{failed === server.id ? "Still closed" : "Sign in expired"}<button type="button" disabled={busy === server.id} onClick={() => run(server.id, () => onReconnect(server.id))}>{busy === server.id ? "Signing in" : "Sign in"}</button></span>
                    : <span className="bora-servers__state">
                        {server.on && server.pulse && <span className="bora-servers__pulse" aria-hidden="true">{server.pulse.map((value, i) => <i key={i} style={{ height: `${14 + value * 86}%`, opacity: 0.3 + value * 0.7 }} />)}</span>}
                        {server.on ? server.used ?? "Ready" : "Off"}
                      </span>}
                  <Switch label={`${server.name} on`} checked={server.on} onChange={(event) => onToggle(server.id, event.target.checked)} />
                </div>
                <div className="bora-servers__fold" data-open={shown || undefined} inert={!shown}><div>
                  <div className="bora-servers__inside">
                    <ul>
                      {server.tools.map((tool) => (
                        <li key={tool.name}>
                          <span><code>{tool.name}</code><small>{tool.does}</small></span>
                          <span className="bora-servers__access" role="radiogroup" aria-label={`${tool.name}`} style={{ ["--at" as string]: ACCESS.findIndex(([id]) => id === tool.access) }} data-access={tool.access}>
                            {ACCESS.map(([id, text]) => <label key={id}><input type="radio" name={`${server.id}-${tool.name}`} checked={tool.access === id} onChange={() => onAccess(server.id, tool.name, id)} />{text}</label>)}
                          </span>
                        </li>
                      ))}
                    </ul>
                    {server.calls && server.calls.length > 0 && (
                      <ol aria-label="Latest calls">{server.calls.map((call) => <li key={call.id}><time>{call.time}</time><code>{call.tool}</code><span>{call.about}</span><small>{call.took}</small></li>)}</ol>
                    )}
                    {onRemove && <button type="button" className="bora-servers__remove" onClick={() => onRemove(server.id)}>Remove {server.name}</button>}
                  </div>
                </div></div>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}

const css = `
.bora-servers {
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
:where(.dark, [data-theme="dark"]) .bora-servers {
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
.bora-servers { box-sizing: border-box; width: 100%; max-width: 680px; padding: 22px 12px 12px; border-radius: 26px; background: var(--_surface); color: var(--_ink); box-shadow: var(--_shadow); font-size: 14px; line-height: 1.4; container-type: inline-size; }
.bora-servers :is(p, h3, ul, ol) { margin: 0; padding: 0; }
.bora-servers button { font: inherit; color: inherit; cursor: pointer; }
.bora-servers svg { flex: none; width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; }
.bora-servers header { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 0 12px 14px; }
.bora-servers h3 { font-size: 17px; font-weight: 550; letter-spacing: -0.02em; }
.bora-servers header p, .bora-servers small { color: var(--_muted); font-size: 13px; }
.bora-servers__add { display: flex; flex: none; white-space: nowrap; align-items: center; gap: 6px; height: 36px; padding: 0 14px 0 10px; border: 0; border-radius: 14px; background: var(--_subtle); transition: background-color 260ms; }
.bora-servers__add:hover { background: color-mix(in srgb, var(--_ink) 10%, transparent); }
.bora-servers__add svg { transition: rotate 520ms var(--_ease); }
.bora-servers__add[aria-expanded="true"] svg { rotate: 135deg; }
.bora-servers__fold { display: grid; grid-template-rows: 0fr; opacity: 0; transition: grid-template-rows 520ms var(--_ease), opacity 320ms; }
.bora-servers__fold[data-open] { grid-template-rows: 1fr; opacity: 1; }
.bora-servers__fold > div { min-height: 0; overflow: hidden; }
.bora-servers form { display: grid; grid-template-columns: 1fr 1.5fr auto; align-items: end; gap: 10px; margin: 0 4px 14px; padding: 16px; border-radius: 20px; background: var(--_subtle); }
.bora-servers form label { display: grid; gap: 6px; font-size: 13px; }
.bora-servers form input { box-sizing: border-box; width: 100%; height: 38px; padding: 0 12px; border: 0; border-radius: 12px; background: var(--_surface); box-shadow: 0 0 0 1px var(--_edge); color: inherit; font: inherit; font-size: 14px; }
.bora-servers form input::placeholder { color: var(--_muted); opacity: 1; }
.bora-servers form > button { height: 38px; padding: 0 16px; border: 0; border-radius: 12px; background: var(--_primary); color: var(--_on-primary); }
.bora-servers form p { grid-column: 1 / -1; color: var(--_danger); font-size: 13px; }
.bora-servers__list { position: relative; isolation: isolate; }
.bora-servers__glide { position: absolute; inset: 0 0 auto; z-index: -1; border-radius: 18px; background: var(--_subtle); opacity: 0; transition: transform 340ms var(--_ease), height 340ms var(--_ease), opacity 260ms; }
.bora-servers [data-row] { display: grid; grid-template-columns: minmax(0, 1fr) auto auto; align-items: center; gap: 16px; padding: 0 12px; }
.bora-servers__name { display: flex; align-items: center; gap: 13px; min-width: 0; padding: 11px 0; border: 0; background: none; text-align: start; }
.bora-servers__logo { display: grid; place-items: center; width: 24px; transition: filter 400ms, opacity 400ms; }
[data-off] .bora-servers__logo { filter: grayscale(1); opacity: 0.55; }
.bora-servers__name > span:last-child { display: grid; min-width: 0; }
.bora-servers strong { display: flex; align-items: center; gap: 3px; font-weight: 550; }
.bora-servers strong svg { color: var(--_muted); transition: rotate 460ms var(--_ease); }
[data-open] > [data-row] strong svg { rotate: 180deg; }
.bora-servers__state { display: flex; align-items: center; gap: 10px; color: var(--_muted); font-size: 13px; font-variant-numeric: tabular-nums; }
.bora-servers__state[data-bad] { color: var(--_danger); }
.bora-servers__state button { height: 30px; padding: 0 12px; border: 0; border-radius: 11px; background: color-mix(in srgb, var(--_danger) 10%, transparent); color: var(--_danger); }
.bora-servers__pulse { display: flex; align-items: end; gap: 2px; height: 16px; }
.bora-servers__pulse i { width: 3px; border-radius: 2px; background: var(--_success); transition: height 520ms var(--_ease), opacity 520ms; }
.bora-servers [data-row] .bora-switch { position: relative; width: auto; padding: 0; }
.bora-servers [data-row] .bora-switch__text { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.bora-servers__inside { padding: 4px 12px 18px 49px; }
.bora-servers__inside ul { list-style: none; }
.bora-servers__inside ul li { display: flex; align-items: center; justify-content: space-between; gap: 14px; padding: 7px 0; }
.bora-servers__inside ul li > span:first-child { display: grid; min-width: 0; }
.bora-servers code { font-family: ui-monospace, "SF Mono", Menlo, monospace; font-size: 12.5px; }
.bora-servers__access { --at: 0; position: relative; isolation: isolate; display: grid; flex: none; grid-template-columns: repeat(3, 50px); padding: 3px; border-radius: 12px; background: var(--_subtle); font-size: 12.5px; }
.bora-servers__access::before { content: ""; position: absolute; top: 3px; bottom: 3px; left: 3px; z-index: -1; width: 50px; border-radius: 9px; background: var(--_surface); box-shadow: 0 1px 4px rgb(0 0 0 / 0.14); translate: calc(var(--at) * 100%) 0; transition: translate 420ms var(--_ease); }
.bora-servers__access label { position: relative; display: grid; place-items: center; height: 27px; color: var(--_muted); cursor: pointer; transition: color 260ms; }
.bora-servers__access label:has(:checked) { color: var(--_ink); }
.bora-servers__access[data-access="off"] label:has(:checked) { color: var(--_danger); }
.bora-servers__access label:has(:focus-visible) { outline: 2px solid var(--_focus); border-radius: 9px; }
.bora-servers__access input { position: absolute; inset: 0; margin: 0; opacity: 0; cursor: pointer; }
.bora-servers__inside ol { display: grid; gap: 7px; margin-top: 12px; padding-top: 14px; border-top: 1px solid var(--_edge); list-style: none; }
.bora-servers__inside ol li { display: grid; grid-template-columns: 60px auto minmax(0, 1fr) auto; align-items: baseline; gap: 10px; font-size: 13px; animation: bora-servers-in 560ms var(--_ease); }
.bora-servers__inside ol span { overflow: hidden; color: var(--_muted); text-overflow: ellipsis; white-space: nowrap; }
.bora-servers__inside ol :is(time, small) { color: var(--_muted); font-size: 12.5px; font-variant-numeric: tabular-nums; }
.bora-servers__remove { margin-top: 12px; padding: 6px 0; border: 0; background: none; color: var(--_muted) !important; font-size: 13px !important; }
.bora-servers__remove:hover { color: var(--_danger) !important; }
.bora-servers :is(button, input):focus-visible { outline: 2px solid var(--_focus); outline-offset: 2px; border-radius: 10px; }
@keyframes bora-servers-in { from { opacity: 0; transform: translateY(-9px); } }
@container (max-width: 480px) {
  .bora-servers form { grid-template-columns: minmax(0, 1fr); }
  .bora-servers [data-row] { gap: 10px; }
  .bora-servers__pulse { display: none; }
  .bora-servers__inside { padding-left: 12px; }
  .bora-servers__inside ul li { align-items: start; flex-direction: column; gap: 7px; }
  .bora-servers__inside ol li { grid-template-columns: 1fr auto; }
  .bora-servers__inside ol :is(time, span) { display: none; }
}
@container (max-width: 340px) { .bora-servers__state:not([data-bad]) { display: none; } .bora-servers [data-row] { grid-template-columns: minmax(0, 1fr) auto; } .bora-servers__state[data-bad] { grid-row: 2; grid-column: 1 / -1; padding-bottom: 12px; } }
@media (prefers-reduced-motion: reduce) { .bora-servers, .bora-servers *, .bora-servers *::before { animation: none !important; transition: none !important; } }
`;
