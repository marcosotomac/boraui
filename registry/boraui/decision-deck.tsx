"use client";

import { useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { AgentMark } from "./agent-mark";

export type Decision = {
  id: string;
  agent: string;
  /** A question that yes or no answers: "Refund $48.00 to Ana?". */
  title: string;
  description?: string;
  /** The logo of the app it happens in, 22 pixels wide. */
  logo?: ReactNode;
  /** Facts to decide with. */
  details?: { label: string; value: ReactNode }[];
  approveLabel?: string;
  denyLabel?: string;
};

export type DecisionDeckProps = {
  decisions: Decision[];
  /** Reject to bring the card back. */
  onAnswer: (id: string, answer: "approve" | "deny") => void | Promise<void>;
  /** Shows Undo after each answer. */
  onUndo?: (id: string) => void;
  /** Shown when nothing is left. */
  empty?: ReactNode;
  className?: string;
};

type Answer = { id: string; answer: "approve" | "deny" };
const REACH = 96;

/** Pending decisions as cards you can hold: push one right to approve it, left to refuse it. */
export function DecisionDeck({ decisions, onAnswer, onUndo, empty = "Nobody needs you right now.", className }: DecisionDeckProps) {
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [drag, setDrag] = useState<number>();
  const [failed, setFailed] = useState<string>();
  const from = useRef(0);
  const section = useRef<HTMLDivElement>(null);
  const left = decisions.filter((decision) => !answers.some((answer) => answer.id === decision.id));
  const top = left[0];
  const last = answers.at(-1);
  const pull = Math.max(-1, Math.min(1, (drag ?? 0) / REACH));

  async function answer(id: string, value: Answer["answer"]) {
    setDrag(undefined);
    setFailed(undefined);
    setAnswers((all) => [...all, { id, answer: value }]);
    try {
      await onAnswer(id, value);
    } catch {
      setAnswers((all) => all.filter((item) => item.id !== id));
      setFailed(id);
    }
  }
  function release() {
    if (drag === undefined || !top) return;
    if (Math.abs(drag) >= REACH) void answer(top.id, drag > 0 ? "approve" : "deny");
    else setDrag(undefined);
  }
  const handlers = {
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      if (event.button !== 0) return;
      from.current = event.clientX;
      event.currentTarget.setPointerCapture(event.pointerId);
      setDrag(0);
    },
    onPointerMove: (event: PointerEvent<HTMLElement>) => drag !== undefined && setDrag(event.clientX - from.current),
    onPointerUp: release,
    onPointerCancel: () => setDrag(undefined),
  };

  return (
    <>
      <style href="bora-decision-deck" precedence="default">
        {css}
      </style>
      <div role="group" ref={section} tabIndex={-1} aria-label="Decisions" className={className ? `bora-deck ${className}` : "bora-deck"} style={{ "--drag": `${drag ?? 0}px`, "--pull": pull, "--force": Math.abs(pull) } as CSSProperties}>
        <div className="bora-deck__pile">
          {decisions.map((decision) => {
            const given = answers.find((item) => item.id === decision.id)?.answer;
            const depth = left.indexOf(decision);
            const active = depth === 0;
            return (
              <article key={decision.id} aria-label={decision.title} inert={!active} data-gone={given} data-active={active || undefined} data-held={(active && drag !== undefined) || undefined} style={{ "--depth": Math.min(Math.max(depth, 0), 3), zIndex: given ? 20 : 10 - depth } as CSSProperties} {...(active ? handlers : {})}>
                <header><AgentMark name={decision.agent} size={44} label={null} status={active ? "waiting" : "queued"} look={active && drag !== undefined ? [pull, 0] : undefined} /><span>{decision.agent}</span>{decision.logo}</header>
                <p className="bora-deck__title">{decision.title}</p>
                {decision.description && <p>{decision.description}</p>}
                {decision.details && decision.details.length > 0 && <dl>{decision.details.map((item) => <div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}</dl>}
              </article>
            );
          })}
          {!top && (
            <div className="bora-deck__empty">
              <span aria-hidden="true">{["Lead", "Writer", "Publisher"].map((name) => <AgentMark key={name} name={name} size={44} label={null} status="queued" />)}</span>
              <p>{empty}</p>
            </div>
          )}
        </div>
        {top && (
          <div className="bora-deck__answers">
            <button type="button" data-answer="deny" onClick={() => answer(top.id, "deny")}>{top.denyLabel ?? "Not now"}</button>
            <button type="button" data-answer="approve" onClick={() => answer(top.id, "approve")}>{top.approveLabel ?? "Approve"}</button>
          </div>
        )}
        <div className="bora-deck__foot">
          <span role="status">
            {failed ? "That answer wasn’t saved. The card is back." : last ? `${last.answer === "approve" ? "Approved" : "Refused"}. ${left.length === 0 ? "All done" : `${left.length} left`}` : left.length ? `${left.length} waiting` : ""}
          </span>
          {onUndo && last && <button type="button" onClick={() => { setAnswers((all) => all.slice(0, -1)); onUndo(last.id); section.current?.focus({ preventScroll: true }); }}>Undo</button>}
        </div>
      </div>
    </>
  );
}

const css = `
.bora-deck {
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
:where(.dark, [data-theme="dark"]) .bora-deck {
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
.bora-deck { width: 100%; max-width: 400px; margin-inline: auto; outline: 0; color: var(--_ink); font-size: 13px; line-height: 20px; text-align: start; }
.bora-deck__pile { display: grid; padding-bottom: 26px; }
.bora-deck article { grid-area: 1 / 1; box-sizing: border-box; min-width: 0; min-height: 236px; padding: 22px; border-radius: 34px 12px 34px 12px; background: var(--_surface); box-shadow: var(--_shadow); transform: translateY(calc(var(--depth) * 12px)) scale(calc(1 - var(--depth) * 0.05)); transition: transform 620ms var(--_ease), opacity 420ms, box-shadow 300ms; }
.bora-deck article[data-active] { cursor: grab; touch-action: pan-y; user-select: none; -webkit-user-select: none; }
.bora-deck article:not([data-active]) > * { opacity: 0; }
.bora-deck article > * { transition: opacity 320ms; }
.bora-deck article[data-held] { box-shadow: var(--_shadow-float); cursor: grabbing; transform: translateX(var(--drag)) rotate(calc(var(--pull) * 7deg)); transition: box-shadow 300ms; }
.bora-deck article[data-gone] { opacity: 0; pointer-events: none; }
.bora-deck article[data-gone] > * { opacity: 1; }
.bora-deck article[data-gone="approve"] { transform: translate(120%, -30px) rotate(20deg); }
.bora-deck article[data-gone="deny"] { transform: translate(-120%, 20px) rotate(-20deg); }
.bora-deck header { display: flex; align-items: center; gap: 10px; margin-bottom: 14px; color: var(--_muted); }
.bora-deck header > svg { margin-inline-start: auto; }
.bora-deck p { margin: 0; color: var(--_muted); text-wrap: pretty; }
.bora-deck .bora-deck__title { color: var(--_ink); font-size: 21px; font-weight: 500; line-height: 27px; letter-spacing: -0.025em; text-wrap: balance; }
.bora-deck__title + p { margin-top: 4px; }
.bora-deck dl { display: grid; gap: 4px; margin: 14px 0 0; }
.bora-deck dl div { display: flex; justify-content: space-between; gap: 16px; }
.bora-deck dt { color: var(--_muted); }
.bora-deck dd { min-width: 0; margin: 0; overflow-wrap: anywhere; font-variant-numeric: tabular-nums; text-align: end; }
.bora-deck__answers { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.bora-deck button { margin: 0; border: 0; font: inherit; font-weight: 550; cursor: pointer; }
.bora-deck button:focus-visible { outline: 2px solid var(--_focus); outline-offset: 2px; }
.bora-deck__answers button { min-height: 50px; padding: 8px 14px; background: var(--_surface); color: var(--_ink); box-shadow: var(--_shadow); font-size: 14px; transition: transform 260ms var(--_ease), background-color 200ms; }
.bora-deck__answers [data-answer="deny"] { border-radius: 24px 10px 10px 24px; transform: scale(calc(1 + max(0, var(--pull) * -1) * 0.06)); }
.bora-deck__answers [data-answer="approve"] { border-radius: 10px 24px 24px 10px; background: var(--_primary); color: var(--_on-primary); transform: scale(calc(1 + max(0, var(--pull)) * 0.06)); }
.bora-deck__answers button:active { transform: scale(0.97); }
.bora-deck__foot { display: flex; align-items: center; justify-content: space-between; min-height: 44px; padding-inline: 6px; color: var(--_muted); }
.bora-deck__foot button { min-height: 32px; padding: 0 12px; border-radius: 10px; background: none; color: var(--_ink); }
.bora-deck__empty { grid-area: 1 / 1; display: grid; place-content: center; justify-items: center; gap: 14px; min-height: 236px; text-align: center; animation: bora-deck-in 700ms 200ms var(--_ease) both; }
.bora-deck__empty span { display: flex; gap: 6px; }
@keyframes bora-deck-in { from { opacity: 0; transform: translateY(12px); } }
@media (hover: hover) { .bora-deck__foot button:hover { background: var(--_subtle); } }
@media (prefers-reduced-motion: reduce) { .bora-deck article, .bora-deck article > *, .bora-deck button { transition: none; } .bora-deck__empty { animation: none; } .bora-deck article[data-gone] { transform: none; } }
`;
