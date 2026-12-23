"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { AgentMark } from "./agent-mark";

export type SoftSendProps = {
  /** The agent that is about to act. */
  agent: string;
  /** What is leaving: "Reply to Ana". */
  title: string;
  /** Where it goes: "ana@example.com". */
  to: string;
  /** The logo of the app it leaves from, 24 pixels wide. */
  logo?: ReactNode;
  /** Runs when the time is up, never before. */
  onSend: () => void | Promise<void>;
  /** Called when the person keeps it from leaving. */
  onKeep?: () => void;
  /** Time to catch it, in seconds. */
  seconds?: number;
  className?: string;
};

type Phase = "leaving" | "held" | "sending" | "sent" | "kept" | "failed";

/** An agent's action drifts away slowly enough to catch it. No question, and still no surprise. */
export function SoftSend({ agent, title, to, logo, onSend, onKeep, seconds = 6, className }: SoftSendProps) {
  const [phase, setPhase] = useState<Phase>("leaving");
  const [left, setLeft] = useState(seconds * 1000);
  const remaining = useRef(seconds * 1000);
  const send = useRef(onSend);
  send.current = onSend;

  async function go() {
    setPhase("sending");
    try {
      await send.current();
      setPhase("sent");
    } catch {
      setPhase("failed");
    }
  }
  useEffect(() => {
    if (phase !== "leaving") return;
    const end = Date.now() + remaining.current;
    const timer = setInterval(() => {
      remaining.current = Math.max(0, end - Date.now());
      setLeft(remaining.current);
      if (remaining.current === 0) {
        clearInterval(timer);
        void go();
      }
    }, 100);
    return () => clearInterval(timer);
  }, [phase]);

  const count = Math.ceil(left / 1000);
  const words = {
    leaving: `Leaves in ${count} s`, held: "You’re holding it", sending: "On its way", sent: "Delivered", kept: "It stayed here", failed: "It couldn’t leave. Nothing was sent.",
  }[phase];
  const settled = phase === "sent" || phase === "kept";
  return (
    <>
      <style href="bora-soft-send" precedence="default">
        {css}
      </style>
      <div role="group" aria-label={`${title}, to ${to}`} className={className ? `bora-send ${className}` : "bora-send"} data-phase={phase} style={{ "--time": `${seconds * 1000}ms` } as CSSProperties}>
        <div className="bora-send__head">
          <AgentMark name={agent} size={40} label={null} status={phase === "leaving" || phase === "sending" ? "running" : phase === "held" ? "waiting" : phase === "failed" ? "error" : undefined} />
          <div><strong>{title}</strong><span>{agent} to {to}</span></div>
          {logo}
        </div>
        <div className="bora-send__sky" aria-hidden="true">
          <svg viewBox="0 0 400 40" preserveAspectRatio="none" fill="none" stroke="currentColor"><path d="M0 20c34-22 66 22 100 0s66 22 100 0 66 22 100 0 66 22 100 0" /></svg>
          <span className="bora-send__across"><span className="bora-send__seed" /></span>
        </div>
        <div className="bora-send__foot">
          <span aria-hidden="true">{words}</span>
          {/* The countdown itself would be read aloud every second */}
          <span className="bora-send__sr" role="status">{phase === "leaving" ? `${title} leaves in ${seconds} seconds` : words}</span>
          {!settled && phase !== "sending" && (
            <div>
              {phase === "leaving" ? (
                <button key="hold" type="button" onClick={() => setPhase("held")}>Hold it</button>
              ) : (
                <>
                  <button key="keep" type="button" onClick={() => { setPhase("kept"); onKeep?.(); }}>Don’t send</button>
                  <button key="hold" type="button" data-main onClick={() => (phase === "failed" ? void go() : setPhase("leaving"))}>{phase === "failed" ? "Try again" : "Let it go"}</button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

const css = `
.bora-send {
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
:where(.dark, [data-theme="dark"]) .bora-send {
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
.bora-send { box-sizing: border-box; width: 100%; padding: 16px 18px; border-radius: 28px 10px 28px 10px; background: var(--_surface); color: var(--_ink); box-shadow: var(--_shadow); font-size: 13px; line-height: 18px; text-align: start; }
.bora-send__head { display: flex; align-items: center; gap: 12px; }
.bora-send__head div { min-width: 0; }
.bora-send__head > svg { margin-inline-start: auto; }
.bora-send__head div > * { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bora-send strong { font-size: 15px; font-weight: 550; line-height: 21px; letter-spacing: -0.01em; }
.bora-send__head span:last-child { color: var(--_muted); }
.bora-send__sky { position: relative; height: 40px; margin: 10px 0 6px; container-type: inline-size; }
.bora-send__sky svg { position: absolute; inset: 0; width: 100%; height: 100%; color: color-mix(in srgb, var(--_ink) 16%, transparent); }
.bora-send__sky path { stroke-width: 2; stroke-dasharray: 1 7; stroke-linecap: round; vector-effect: non-scaling-stroke; }
.bora-send__across { position: absolute; top: 9px; left: 0; animation: bora-send-across var(--time) linear both; }
.bora-send__seed { display: block; width: 22px; height: 22px; border-radius: 11px 3px 11px 11px; background: var(--_chart); box-shadow: 0 6px 14px -4px var(--_chart); animation: bora-send-drift calc(var(--time) / 4) ease-in-out infinite; transition: scale 500ms var(--_ease), border-radius 500ms var(--_ease), background-color 400ms; }
.bora-send:not([data-phase="leaving"]) :is(.bora-send__across, .bora-send__seed) { animation-play-state: paused; }
.bora-send[data-phase="held"] .bora-send__seed { scale: 1.3; border-radius: 50%; }
.bora-send:is([data-phase="sending"], [data-phase="sent"]) .bora-send__across { animation: none; transform: translateX(calc(100cqw - 22px)); }
.bora-send:is([data-phase="sending"], [data-phase="sent"]) .bora-send__seed { animation: none; }
.bora-send[data-phase="sent"] .bora-send__seed { background: var(--_success); border-radius: 50%; box-shadow: none; }
.bora-send[data-phase="kept"] .bora-send__across { animation: none; transform: none; }
.bora-send[data-phase="kept"] .bora-send__seed { background: var(--_line); box-shadow: none; animation: none; }
.bora-send[data-phase="failed"] .bora-send__seed { background: var(--_danger); box-shadow: none; }
.bora-send__foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px 12px; min-height: 36px; color: var(--_muted); font-variant-numeric: tabular-nums; }
.bora-send[data-phase="failed"] .bora-send__foot > span { color: var(--_danger); }
.bora-send__foot div { display: flex; gap: 6px; margin-inline-start: auto; }
.bora-send button { min-height: 36px; margin: 0; padding: 0 14px; border: 0; border-radius: 14px 5px 14px 5px; background: var(--_subtle); color: var(--_ink); font: inherit; font-weight: 550; cursor: pointer; transition: border-radius 400ms var(--_ease), transform 200ms var(--_ease); }
.bora-send button[data-main] { background: var(--_primary); color: var(--_on-primary); }
.bora-send button:active { transform: scale(0.96); }
.bora-send button:focus-visible { outline: 2px solid var(--_focus); outline-offset: 2px; }
.bora-send .bora-send__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@keyframes bora-send-across { to { transform: translateX(calc(100cqw - 22px)); } }
@keyframes bora-send-drift { 25% { transform: translateY(-8px) rotate(8deg); } 75% { transform: translateY(8px) rotate(-8deg); } }
@media (hover: hover) { .bora-send button:hover { border-radius: 14px; } }
@media (pointer: coarse) { .bora-send button { min-height: 44px; } }
@media (prefers-reduced-motion: reduce) { .bora-send .bora-send__across, .bora-send .bora-send__seed { animation: none; transition: none; } .bora-send button { transition: none; transform: none; } }
`;
