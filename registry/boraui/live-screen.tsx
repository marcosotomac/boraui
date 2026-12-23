"use client";

import { useState, type ReactNode } from "react";
import { AgentMark } from "./agent-mark";
import { AppShell, type AppShellProps } from "./app-shell";
import { Button } from "./button";
import { StatusIcon } from "./status-icon";

export type LiveStep = {
  id: string;
  /** What it does, in plain words: "Types the invoice number". */
  label: string;
  /** Where on the page it happens, in percent from the top left. */
  at: [x: number, y: number];
  /** Draws a ripple on arrival. */
  click?: boolean;
};

export type LiveScreenProps = {
  /** Everything App Shell needs except its title and content. */
  shell: Omit<AppShellProps, "title" | "actions" | "children" | "panel" | "panelLabel">;
  title: string;
  agent: string;
  /** What it was asked to do. */
  goal: string;
  steps: LiveStep[];
  /** Index of the current step. Use the number of steps once it is finished. */
  step: number;
  /** The address the browser shows. */
  url: string;
  /** The page itself: a video, an image stream or a live view. */
  children: ReactNode;
  /** The person drives. The page takes clicks and the agent waits on the edge. */
  driving: boolean;
  onDrivingChange: (driving: boolean) => void;
  /** Shown once every step is done. */
  result?: ReactNode;
  className?: string;
};

/** Watch an agent use a browser. Its creature is the pointer, and it steps aside when you take over. */
export function LiveScreen({ shell, title, agent, goal, steps, step, url, children, driving, onDrivingChange, result, className }: LiveScreenProps) {
  const done = step >= steps.length;
  const current = steps[Math.min(step, steps.length - 1)];
  const next = steps[step + 1];
  const [x, y] = driving || !current ? [93, 0] : current.at;
  const [spoken, setSpoken] = useState(false);
  const status = driving ? "waiting" : done ? "success" : "running";

  return (
    <AppShell
      {...shell}
      className={className ? `bora-live-app ${className}` : "bora-live-app"}
      title={title}
      panelLabel="Steps"
      panel={
        <div className="bora-live__side">
          <p>{agent} is asked to</p>
          <h3>{goal}</h3>
          <ol>
            {steps.map((item, index) => {
              const state = index < step ? "success" : index === step ? (driving ? "waiting" : "running") : "queued";
              return <li key={item.id} data-state={state} aria-current={index === step ? "step" : undefined}><StatusIcon status={state} label={null} />{item.label}</li>;
            })}
          </ol>
          {done && result && <div className="bora-live__result">{result}</div>}
        </div>
      }
    >
      <style href="bora-live-screen" precedence="default">
        {css}
      </style>
      <div className="bora-live">
        <div className="bora-live__browser" data-driving={driving || undefined}>
          <div className="bora-live__bar"><svg viewBox="0 0 48 16" width="48" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 3.5C6.5 5.8 5 7 2.8 8c2.2 1 3.7 2.2 5.2 4.5M31 3.5c1.5 2.3 3 3.5 5.2 4.5-2.2 1-3.7 2.2-5.2 4.5" /></svg><span>{url}</span></div>
          <div className="bora-live__page">
            <div inert={!driving}>{children}</div>
            <div className="bora-live__air" style={driving ? undefined : { transform: `translate(${x}%, ${y}%)` }} aria-hidden="true"><div className="bora-live__pointer">
              {current?.click && !driving && !done && <i key={`tap-${current.id}`} />}
              <AgentMark name={agent} size={46} label={null} status={status} look={driving ? [-0.8, 0.6] : next && !done ? [Math.sign(next.at[0] - x) * 0.7, Math.sign(next.at[1] - y) * 0.7] : undefined} />
              {!driving && !done && <span key={`say-${current?.id}`}>{current?.label}</span>}
            </div></div>
          </div>
        </div>
        <div className="bora-live__foot">
          <p role="status">{driving ? "You have the page. The agent waits for you." : done ? "Finished" : spoken ? `Welcome back. ${agent} continues from here.` : `Step ${step + 1} of ${steps.length}`}</p>
          {!done && <Button variant={driving ? "primary" : "secondary"} onClick={() => { setSpoken(driving); onDrivingChange(!driving); }}>{driving ? `Give it back to ${agent}` : "Take over"}</Button>}
        </div>
      </div>
    </AppShell>
  );
}

const css = `
.bora-live-app {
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
:where(.dark, [data-theme="dark"]) .bora-live-app {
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
.bora-live { box-sizing: border-box; display: flex; flex-direction: column; gap: 12px; min-height: 100%; padding: 0 14px 14px; }
.bora-live__browser { display: flex; flex: 1; flex-direction: column; border-radius: 22px 9px 22px 9px; box-shadow: 0 0 0 1px var(--_edge); transition: box-shadow 500ms; }
.bora-live__browser[data-driving] { box-shadow: 0 0 0 2px var(--_ink); }
.bora-live__bar { display: flex; align-items: center; gap: 14px; min-height: 44px; padding-inline: 16px; border-radius: 22px 9px 0 0; background: var(--_subtle); color: var(--_muted); }
.bora-live__bar span { min-width: 0; overflow: hidden; padding: 4px 14px; border-radius: 12px 5px 12px 5px; background: var(--_surface); text-overflow: ellipsis; white-space: nowrap; }
.bora-live__page { position: relative; display: grid; flex: 1; grid-template-columns: minmax(0, 1fr); container-type: inline-size; min-height: 460px; }
.bora-live__page > div:first-child { min-height: 0; overflow: hidden; border-radius: 0 0 22px 9px; }
/* As large as the page, so a percentage moves the pointer across it */
.bora-live__air { position: absolute; z-index: 2; inset: 0; pointer-events: none; transition: transform 1100ms cubic-bezier(0.6, 0, 0.15, 1); }
.bora-live__browser[data-driving] .bora-live__air { transform: translate(calc(100% - 74px), -45px); }
.bora-live__pointer { position: relative; display: flex; align-items: center; gap: 6px; }
.bora-live__pointer > .bora-mark { filter: drop-shadow(0 8px 10px rgb(0 0 0 / 0.22)); }
.bora-live__pointer > span:last-child:not(.bora-mark) { max-width: 210px; padding: 6px 12px; border-radius: 5px 15px 15px 15px; background: #18181b; color: #fafafa; font-size: 12px; line-height: 17px; animation: bora-live-say 500ms 750ms var(--_ease) both; }
.bora-live__pointer i { position: absolute; top: -8px; left: -8px; width: 34px; height: 34px; border-radius: 50%; box-shadow: 0 0 0 2px var(--_chart); animation: bora-live-tap 800ms 1050ms var(--_ease) both; }
.bora-live__foot { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 40px; padding-inline-start: 8px; }
.bora-live__foot p { margin: 0; color: var(--_muted); }
.bora-live__side { padding: 22px; }
.bora-live__side > p { margin: 0; color: var(--_muted); }
.bora-live__side h3 { margin: 2px 0 20px; font-size: 20px; font-weight: 500; line-height: 26px; letter-spacing: -0.028em; text-wrap: balance; }
.bora-live__side ol { display: grid; gap: 2px; margin: 0; padding: 0; color: inherit; list-style: none; }
.bora-live__side li { display: flex; align-items: center; gap: 10px; margin: 0 -10px; padding: 8px 10px; border-radius: 14px 6px 14px 6px; transition: background-color 400ms, color 400ms; }
.bora-live__side li[data-state="queued"] { color: var(--_muted); }
.bora-live__side li[aria-current] { background: var(--_subtle); font-weight: 550; }
.bora-live__result { margin-top: 20px; animation: bora-live-say 600ms var(--_ease); }
@keyframes bora-live-say { from { opacity: 0; transform: translateY(6px) scale(0.94); } }
@keyframes bora-live-tap { from { opacity: 0.9; transform: scale(0.2); } to { opacity: 0; transform: scale(1.5); } }
@container (max-width: 559.9px) { .bora-live__pointer > span:last-child:not(.bora-mark) { display: none; } }
@media (prefers-reduced-motion: reduce) { .bora-live *, .bora-live__side * { transition: none !important; animation: none !important; } .bora-live__pointer i { display: none; } }
`;
