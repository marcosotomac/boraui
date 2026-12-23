"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { AgentMark } from "./agent-mark";
import { AppShell, type AppShellProps } from "./app-shell";
import { StatusIcon, type Status } from "./status-icon";

export type MissionTask = {
  id: string;
  title: string;
  /** Hours of the day, with decimals: 9.5 is half past nine. */
  start: number;
  /** Leave it out while the task runs. */
  end?: number;
  status: Status;
  /** The logo of the app it happens in, 18 pixels wide. */
  logo?: ReactNode;
  /** What came out of it, in a sentence. */
  detail?: string;
  /** Facts for the side panel. */
  facts?: { label: string; value: ReactNode }[];
  /** The task that picked up its result. Draws the wind between both. */
  next?: string;
};

export type MissionScreenProps = {
  /** Everything App Shell needs except its title and content. */
  shell: Omit<AppShellProps, "title" | "actions" | "children" | "panel" | "panelLabel">;
  title: string;
  /** One row each. */
  lanes: { agent: string; role: string; tasks: MissionTask[] }[];
  /** First and last hour on the clock. */
  hours: [from: number, to: number];
  /** The present, in hours with decimals. */
  now: number;
  /** Two to four numbers over the clock. */
  figures?: { label: string; value: ReactNode }[];
  /** Buttons for the selected task, such as the answer it waits for. */
  taskActions?: (task: MissionTask, agent: string) => ReactNode;
  className?: string;
};

const LANE = 96;

/** Every agent on the same clock. Pull the clock back and the day undoes itself. */
export function MissionScreen({ shell, title, lanes, hours: [from, to], now, figures, taskActions, className }: MissionScreenProps) {
  const [at, setAt] = useState(now);
  const all = lanes.flatMap((lane, row) => lane.tasks.map((task) => ({ task, row, agent: lane.agent })));
  const [picked, setPicked] = useState(all.find(({ task }) => task.status === "waiting")?.task.id ?? all[0]?.task.id);
  const chosen = all.find(({ task }) => task.id === picked);
  const left = (hour: number) => ((hour - from) / (to - from)) * 100;
  const stop = (task: MissionTask) => Math.min(task.end ?? now, at);
  /** What a task looked like at the hour the clock shows. */
  const then = (task: MissionTask): Status => (at < task.start ? "queued" : task.end !== undefined && at < task.end ? "running" : task.status);
  const live = at >= now;

  return (
    <AppShell
      {...shell}
      className={className ? `bora-mission-app ${className}` : "bora-mission-app"}
      title={title}
      actions={!live && <button type="button" className="bora-mission__now" onClick={() => setAt(now)}>Back to now</button>}
      panelLabel="Selected task"
      panel={chosen && (
        <div className="bora-mission__detail" key={chosen.task.id}>
          <div className="bora-mission__face"><AgentMark name={chosen.agent} status={then(chosen.task)} size={104} label={null} follow /></div>
          <p>{chosen.agent}</p>
          <h3>{chosen.task.title}</h3>
          <p className="bora-mission__state"><StatusIcon status={then(chosen.task)} label={null} />{WORDS[then(chosen.task)]}</p>
          {at >= chosen.task.start && chosen.task.detail && <p className="bora-mission__text">{chosen.task.detail}</p>}
          <dl>
            <div><dt>Started</dt><dd>{clock(chosen.task.start)}</dd></div>
            <div><dt>Took</dt><dd>{at < chosen.task.start ? "Not yet" : length(stop(chosen.task) - chosen.task.start)}</dd></div>
            {chosen.task.facts?.map((fact) => <div key={fact.label}><dt>{fact.label}</dt><dd>{fact.value}</dd></div>)}
          </dl>
          {live && taskActions?.(chosen.task, chosen.agent)}
        </div>
      )}
    >
      <style href="bora-mission-screen" precedence="default">
        {css}
      </style>
      <div className="bora-mission">
        {figures && <dl className="bora-mission__figures">{figures.map((figure) => <div key={figure.label}><dt>{figure.label}</dt><dd>{figure.value}</dd></div>)}</dl>}
        <div className="bora-mission__scroll" tabIndex={0} role="group" aria-label="The day, agent by agent">
          <div className="bora-mission__board" style={{ "--at": left(at), "--lanes": lanes.length } as CSSProperties}>
            <div className="bora-mission__clock">
              {Array.from({ length: Math.floor(to) - Math.ceil(from) + 1 }, (_, i) => Math.ceil(from) + i).map((hour) => <span key={hour} data-near={Math.abs(hour - at) < 0.5 || undefined} style={{ left: `${left(hour)}%` }}>{clock(hour)}</span>)}
              <output>{clock(at)}</output>
              <input type="range" aria-label="Time of day" aria-valuetext={clock(at)} min={from} max={to} step={1 / 60} value={at} onChange={(event) => setAt(Math.min(now, Number(event.target.value)))} />
            </div>
            <div className="bora-mission__lanes">
              <svg viewBox={`0 0 100 ${lanes.length * LANE}`} preserveAspectRatio="none" fill="none" aria-hidden="true">
                {all.map(({ task, row }) => {
                  const next = all.find((other) => other.task.id === task.next);
                  if (!next || task.end === undefined) return null;
                  const [x1, x2] = [left(task.end), left(next.task.start)];
                  const [y1, y2] = [(row + 0.605) * LANE, (next.row + 0.605) * LANE];
                  const bend = Math.max(1.6, (x2 - x1) * 0.6);
                  return <path key={task.id} data-on={at >= next.task.start || undefined} data-lit={task.id === picked || next.task.id === picked || undefined} d={`M${x1} ${y1}C${x1 + bend} ${y1} ${x2 - bend} ${y2} ${x2} ${y2}`} />;
                })}
              </svg>
              {lanes.map((lane) => {
                const begun = lane.tasks.filter((task) => task.start <= at);
                const last = begun.at(-1);
                const working = last && (last.end === undefined || at < last.end);
                return (
                  <section key={lane.agent} aria-label={`${lane.agent}, ${lane.role}`}>
                    <p><strong>{lane.agent}</strong> {lane.role}</p>
                    {lane.tasks.map((task) => {
                      const shown = Math.max(0, stop(task) - task.start);
                      return (
                        <button key={task.id} type="button" aria-pressed={task.id === picked} aria-label={`${task.title}, ${WORDS[then(task)].toLowerCase()}`} data-status={then(task)} style={{ left: `${left(task.start)}%`, width: `${(shown / (to - from)) * 100}%` }} tabIndex={at < task.start ? -1 : undefined} onClick={() => setPicked(task.id)}>
                          <span>{task.logo}<b>{task.title}</b></span>
                        </button>
                      );
                    })}
                    <span className="bora-mission__rider" data-working={working || undefined} style={{ left: `${left(last ? stop(last) : lane.tasks[0]?.start ?? from)}%` }}>
                      <AgentMark name={lane.agent} status={last ? then(last) : "queued"} size={38} label={null} />
                    </span>
                  </section>
                );
              })}
              <i />
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

const WORDS: Record<Status, string> = { queued: "Not started", running: "Working on it", waiting: "Waiting for you", success: "Done", error: "It failed", skipped: "Skipped" };

function clock(hour: number) {
  const minutes = Math.round(hour * 60);
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}
function length(hours: number) {
  const minutes = Math.max(1, Math.round(hours * 60));
  return minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
}

const css = `
.bora-mission-app {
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
:where(.dark, [data-theme="dark"]) .bora-mission-app {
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
.bora-mission { display: flex; flex-direction: column; min-height: 100%; }
.bora-mission dl, .bora-mission__detail dl { margin: 0; }
.bora-mission dd, .bora-mission__detail dd { margin: 0; font-variant-numeric: tabular-nums; }
.bora-mission__figures { display: flex; flex-wrap: wrap; gap: 14px 44px; padding: 14px 22px 26px; }
.bora-mission__figures dt { color: var(--_muted); }
.bora-mission__figures dd { font-size: 28px; font-weight: 500; line-height: 34px; letter-spacing: -0.04em; }
.bora-mission__now { min-height: 32px; padding: 0 12px !important; border-radius: 12px 5px 12px 5px; background: var(--_primary) !important; color: var(--_on-primary) !important; font-weight: 550 !important; animation: bora-mission-in 360ms var(--_ease); }
.bora-mission__scroll { flex: 1; overflow: auto hidden; padding: 0 44px 20px 22px; }
.bora-mission__scroll:focus-visible { outline: 2px solid var(--_focus); outline-offset: -3px; }
.bora-mission__board { position: relative; min-width: 700px; }
.bora-mission__clock { position: relative; height: 40px; border-bottom: 1px solid var(--_edge); color: var(--_muted); font-size: 12px; font-variant-numeric: tabular-nums; }
.bora-mission__clock > span { transition: opacity 200ms; position: absolute; top: 9px; transform: translateX(-50%); }
.bora-mission__clock > span:first-child { transform: none; }
.bora-mission__clock > span[data-near] { opacity: 0; }
.bora-mission__clock output { position: absolute; z-index: 2; top: 5px; left: calc(var(--at) * 1%); display: grid; place-items: center; min-width: 54px; height: 28px; border-radius: 14px 5px 14px 5px; background: var(--_primary); color: var(--_on-primary); font-size: 13px; font-weight: 550; transform: translateX(-50%); pointer-events: none; }
.bora-mission__clock input { position: absolute; z-index: 1; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: ew-resize; }
.bora-mission__clock:has(input:focus-visible) output { outline: 2px solid var(--_focus); outline-offset: 2px; }
.bora-mission__lanes { position: relative; }
.bora-mission__lanes > svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.bora-mission__lanes > svg path { stroke: var(--_line); stroke-width: 1.5; stroke-linecap: round; vector-effect: non-scaling-stroke; opacity: 0; transition: opacity 400ms, stroke 300ms; }
.bora-mission__lanes > svg path[data-on] { opacity: 0.5; }
.bora-mission__lanes > svg path[data-on][data-lit] { stroke: var(--_ink); stroke-dasharray: 5 6; opacity: 1; animation: bora-mission-flow 1.1s linear infinite; }
.bora-mission__lanes > i { position: absolute; top: 0; bottom: 0; left: calc(var(--at) * 1%); width: 1.5px; margin-left: -0.75px; background: linear-gradient(var(--_ink), transparent); opacity: 0.5; pointer-events: none; }
.bora-mission section { position: relative; height: ${LANE}px; border-bottom: 1px solid var(--_edge); }
.bora-mission section > p { position: absolute; top: 9px; left: 0; margin: 0; color: var(--_muted); font-size: 12px; line-height: 16px; white-space: nowrap; }
.bora-mission section strong { color: var(--_ink); font-weight: 550; }
.bora-mission section > button { --_tone: var(--_ink); position: absolute; top: 38px; height: 40px; container-type: inline-size; min-width: 0; padding: 0; overflow: hidden; border-radius: 15px 6px 15px 6px; background: color-mix(in oklab, var(--_tone) 8%, var(--_surface)); text-align: start; transition: background-color 300ms, box-shadow 300ms, transform 420ms var(--_ease); }
.bora-mission section > button[data-status="running"] { background: linear-gradient(90deg, color-mix(in oklab, var(--_chart) 10%, var(--_surface)), color-mix(in oklab, var(--_chart) 30%, var(--_surface))); }
.bora-mission section > button[data-status="waiting"] { --_tone: var(--_warning); background: color-mix(in oklab, var(--_tone) 17%, var(--_surface)); }
.bora-mission section > button[data-status="error"] { --_tone: var(--_danger); background: color-mix(in oklab, var(--_tone) 13%, var(--_surface)); }
.bora-mission section > button[aria-pressed="true"] { box-shadow: inset 0 0 0 1.5px var(--_ink); }
.bora-mission section > button > span { display: flex; align-items: center; gap: 7px; width: max-content; height: 100%; max-width: 100%; box-sizing: border-box; padding: 0 9px; }
.bora-mission section > button b { min-width: 0; overflow: hidden; font-size: 13px; font-weight: 500; text-overflow: ellipsis; white-space: nowrap; }
.bora-mission__rider { position: absolute; z-index: 2; top: 38px; display: grid; margin-left: -8px; pointer-events: none; transform-origin: 50% 100%; }
.bora-mission__rider[data-working] { animation: bora-mission-ride 1.5s ease-in-out infinite; }
.bora-mission__detail { padding: 14px 22px 22px; animation: bora-mission-in 520ms var(--_ease); }
.bora-mission__face { display: grid; place-items: center; height: 180px; margin: 0 -14px 18px; border-radius: 10px 20px 10px 20px; background: var(--_subtle); }
.bora-mission__detail p { margin: 0; color: var(--_muted); }
.bora-mission__detail h3 { margin: 2px 0 10px; font-size: 20px; font-weight: 500; line-height: 25px; letter-spacing: -0.028em; text-wrap: balance; }
.bora-mission__state { display: flex; align-items: center; gap: 7px; color: var(--_ink) !important; }
.bora-mission__text { margin-top: 12px !important; text-wrap: pretty; }
.bora-mission__detail dl { display: grid; gap: 7px; margin: 18px 0; }
.bora-mission__detail dl div { display: flex; justify-content: space-between; gap: 16px; }
.bora-mission__detail dt { color: var(--_muted); }
.bora-mission__detail dd { min-width: 0; overflow-wrap: anywhere; text-align: end; }
@container (max-width: 92px) { .bora-mission section > button b { display: none; } }
@keyframes bora-mission-in { from { opacity: 0; transform: translateY(8px); } }
@keyframes bora-mission-flow { to { stroke-dashoffset: -11; } }
@keyframes bora-mission-ride { 0%, 100% { transform: rotate(3deg); } 40% { transform: translateY(-5px) rotate(-2deg) scale(0.97, 1.04); } }
@media (hover: hover) { .bora-mission section > button:hover { transform: translateY(-1px); background: color-mix(in oklab, var(--_tone) 14%, var(--_surface)); } }
@media (prefers-reduced-motion: reduce) { .bora-mission *, .bora-mission__detail, .bora-mission__now { transition: none !important; animation: none !important; } }
`;
