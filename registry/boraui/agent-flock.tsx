"use client";

import { useId, useState, type CSSProperties, type ReactNode } from "react";
import { AgentMark } from "./agent-mark";
import { AiLogo, type AiBrand } from "./ai-logo";
import { StatusIcon, type Status } from "./status-icon";

export type FlockMember = {
  id: string;
  name: string;
  /** The model it runs on. Without it, the agent shows its creature. */
  brand?: AiBrand;
  /** Any other mark, like the app it answers in. */
  logo?: ReactNode;
  /** What it was handed: "Pull the prices of five shops". */
  task: string;
  status: Status;
};

export type AgentFlockProps = {
  /** What they are doing together. */
  title: string;
  lead: { name: string; brand?: AiBrand };
  /** Two to eight. */
  members: FlockMember[];
  /** The last thing one said to another. */
  last?: { from: string; to: string; text: string };
  defaultOpen?: boolean;
  className?: string;
};

const Face = ({ name, brand, logo, size, status }: { name: string; brand?: AiBrand; logo?: ReactNode; size: number; status?: Status }) => logo ?? (brand ? <AiLogo brand={brand} size={size} label={null} /> : <AgentMark name={name} size={size + 7} status={status} label={null} />);

/** A lead and its helpers, flying in formation. Open it and each one lands beside its task. */
export function AgentFlock({ title, lead, members, last, defaultOpen = false, className }: AgentFlockProps) {
  const id = useId();
  const [open, setOpen] = useState(defaultOpen);
  const busy = members.filter((member) => member.status === "running").length;
  const waiting = members.filter((member) => member.status === "waiting");
  const done = members.filter((member) => member.status === "success").length;
  const state = waiting.length ? `${waiting[0].name} needs you` : busy ? `${busy} at work` : done === members.length ? "All done" : "Getting ready";
  return (
    <>
      <style href="bora-agent-flock" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-flock ${className}` : "bora-flock"} data-open={open || undefined} data-state={waiting.length ? "waiting" : busy ? "running" : undefined}>
        <button type="button" className="bora-flock__head" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
          <span className="bora-flock__sky" style={{ "--n": members.length } as CSSProperties} aria-hidden="true">
            {members.map((member, i) => <span key={member.id} data-status={member.status} style={{ "--i": i, "--side": i % 2 ? 1 : -1, "--row": Math.floor(i / 2) + 1 } as CSSProperties}><Face {...member} size={13} /></span>)}
            <span className="bora-flock__lead"><Face {...lead} size={19} /></span>
          </span>
          <span className="bora-flock__title"><b>{title}</b><small>{open ? `${lead.name} leads ${members.length}. ${state}` : state}</small></span>
          <svg viewBox="0 0 14 10" fill="none" stroke="currentColor" strokeWidth="1.600" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 3c1.500 3.800 3.500 4.600 5 4.600S10.500 6.800 12 3" /></svg>
        </button>
        <div id={id} className="bora-flock__body" inert={!open}>
          <div>
            <ul>
              {members.map((member, i) => (
                <li key={member.id} data-status={member.status} style={{ "--i": i } as CSSProperties}>
                  <span className="bora-flock__face"><Face {...member} size={17} /></span>
                  <span><b>{member.name}</b> {member.task}</span>
                  <StatusIcon status={member.status} />
                </li>
              ))}
            </ul>
            {last && <p className="bora-flock__last"><b>{last.from} to {last.to}</b><span key={last.text}>{last.text}</span></p>}
          </div>
        </div>
      </div>
    </>
  );
}

const css = `
.bora-flock {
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
:where(.dark, [data-theme="dark"]) .bora-flock {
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
.bora-flock { box-sizing: border-box; width: max-content; max-width: 100%; overflow: clip; border-radius: 26px 10px 26px 10px; background: var(--_surface); color: var(--_ink); box-shadow: var(--_shadow); font-size: 14px; line-height: 20px; text-align: start; interpolate-size: allow-keywords; transition: width 620ms var(--_ease), border-radius 620ms var(--_ease), box-shadow 420ms; }
.bora-flock[data-open] { width: 384px; border-radius: 34px 12px 34px 12px; box-shadow: var(--_shadow-float); }
.bora-flock__head { display: flex; align-items: center; gap: 12px; box-sizing: border-box; width: 100%; margin: 0; padding: 9px 16px 9px 10px; border: 0; background: none; color: inherit; font: inherit; text-align: start; cursor: pointer; }
.bora-flock__head:focus-visible { outline: 2px solid var(--_focus); outline-offset: -3px; border-radius: 22px 8px 22px 8px; }
.bora-flock__head > svg { flex: none; width: 14px; height: 10px; color: var(--_muted); transition: rotate 460ms var(--_ease); }
.bora-flock[data-open] .bora-flock__head > svg { rotate: 180deg; }
.bora-flock__sky { position: relative; flex: none; width: calc(46px + round(up, var(--n) / 2, 1) * 17px); height: 50px; transition: width 620ms var(--_ease); }
.bora-flock[data-open] .bora-flock__sky { width: 42px; }
.bora-flock__sky > span { position: absolute; top: 14px; right: calc(28px + var(--row) * 17px); display: grid; place-items: center; width: 22px; height: 22px; border-radius: 9px 4px 9px 4px; background: var(--_surface); box-shadow: 0 0 0 1px var(--_edge), 0 3px 8px -3px rgb(0 0 0 / 0.2); translate: 0 calc(var(--side) * min(var(--row) * 7px, 15px)); transition: opacity 260ms, transform 560ms var(--_ease); }
.bora-flock__sky > span[data-status="queued"] > * { opacity: 0.45; }
.bora-flock[data-open] .bora-flock__sky > span:not(.bora-flock__lead) { opacity: 0; transform: translate(26px, 34px) scale(0.6); }
.bora-flock__sky > .bora-flock__lead { top: 7px; right: 0; z-index: 1; width: 36px; height: 36px; border-radius: 15px 5px 15px 5px; translate: none; }
.bora-flock[data-state="running"]:not([data-open]) .bora-flock__sky > span { animation: bora-flock-fly 2.600s ease-in-out calc(var(--row, 0) * -0.35s) infinite alternate; }
.bora-flock__title { display: grid; flex: 1; min-width: 0; }
.bora-flock__title > * { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bora-flock b { font-weight: 550; letter-spacing: -0.012em; }
.bora-flock__title small { color: var(--_muted); font-size: 13px; }
.bora-flock[data-state="waiting"] .bora-flock__title small { color: var(--_warning); }
.bora-flock__body { display: grid; grid-template-rows: 0fr; min-width: 0; width: 0; transition: grid-template-rows 620ms var(--_ease); }
.bora-flock[data-open] .bora-flock__body { grid-template-rows: 1fr; width: auto; }
.bora-flock__body > div { min-height: 0; overflow: hidden; }
.bora-flock ul { position: relative; margin: 0; padding: 2px 16px 12px 28px; color: inherit; list-style: none; }
.bora-flock ul::before { content: ""; position: absolute; top: -4px; bottom: 32px; left: 27px; border-left: 1.500px solid var(--_edge); }
.bora-flock li { position: relative; display: flex; align-items: center; gap: 10px; min-height: 36px; margin: 0; padding-inline-start: 16px; }
.bora-flock li::before { content: ""; position: absolute; top: 4px; left: -1px; width: 13px; height: 14px; border: solid var(--_edge); border-width: 0 0 1.500px 1.500px; border-radius: 0 0 0 9px; }
.bora-flock[data-open] li { animation: bora-flock-land 620ms var(--_ease) calc(80ms + var(--i) * 45ms) backwards; }
.bora-flock li > span:nth-child(2) { flex: 1; min-width: 0; overflow: hidden; color: var(--_muted); text-overflow: ellipsis; white-space: nowrap; }
.bora-flock li b { color: var(--_ink); }
.bora-flock li[data-status="queued"] .bora-flock__face { opacity: 0.5; }
.bora-flock__face { display: grid; flex: none; place-items: center; width: 26px; height: 26px; }
.bora-flock .bora-flock__last { display: grid; margin: 0 10px 10px; padding: 10px 14px 12px; border-radius: 10px 24px 10px 24px; background: var(--_subtle); }
.bora-flock__last b { color: var(--_muted); font-size: 12px; font-weight: 400; }
.bora-flock__last span { animation: bora-flock-say 460ms var(--_ease); }
@keyframes bora-flock-fly { from { transform: translateY(-2.500px); } to { transform: translateY(2.500px); } }
@keyframes bora-flock-land { from { opacity: 0; transform: translate(-22px, -26px) rotate(-8deg); } }
@keyframes bora-flock-say { from { opacity: 0; transform: translateX(-8px); } }
@media (prefers-reduced-motion: reduce) { .bora-flock, .bora-flock * { animation: none !important; transition: none !important; } }
`;
