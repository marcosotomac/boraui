"use client";

import { useRef, useState, type ReactNode } from "react";
import { AgentMark } from "./agent-mark";

export type MarginSuggestion = {
  id: string;
  /** The paragraph it is about. */
  blockId: string;
  agent: string;
  /** Why it is better, in one sentence. */
  reason: string;
  /** The whole paragraph as it would read. Leave it out for a comment. */
  text?: string;
};

export type MarginReviewProps = {
  title?: ReactNode;
  /** The document, paragraph by paragraph. */
  blocks: { id: string; text: string }[];
  /** At most one open suggestion per paragraph is shown at a time. */
  suggestions: MarginSuggestion[];
  /** Update the paragraph in blocks and remove the suggestion. */
  onAccept: (suggestion: MarginSuggestion) => void;
  /** Remove the suggestion. */
  onDismiss: (suggestion: MarginSuggestion) => void;
  className?: string;
};

/** Agents read along in the margin. Pick one and its idea opens inside the text, word by word. */
export function MarginReview({ title, blocks, suggestions, onAccept, onDismiss, className }: MarginReviewProps) {
  const [openId, setOpenId] = useState<string>();
  const root = useRef<HTMLDivElement>(null);
  const open = suggestions.find((item) => item.id === openId);

  function settle(item: MarginSuggestion, action: (item: MarginSuggestion) => void) {
    const index = suggestions.indexOf(item);
    const next = suggestions[index + 1] ?? suggestions[index - 1];
    action(item);
    setOpenId(undefined);
    requestAnimationFrame(() => (root.current?.querySelector<HTMLElement>(next ? `[data-mark="${CSS.escape(next.id)}"]` : ".bora-margin__left") ?? root.current)?.focus({ preventScroll: true }));
  }

  return (
    <>
      <style href="bora-margin-review" precedence="default">
        {css}
      </style>
      <div ref={root} className={className ? `bora-margin ${className}` : "bora-margin"} data-reading={open ? true : undefined} onKeyDown={(event) => event.key === "Escape" && open && (setOpenId(undefined), root.current?.querySelector<HTMLElement>(`[data-mark="${CSS.escape(open.id)}"]`)?.focus())}>
        {title != null && <div className="bora-margin__title">{title}</div>}
        {blocks.map((block) => {
          const item = suggestions.find((suggestion) => suggestion.blockId === block.id);
          const active = Boolean(item && item === open);
          return (
            <div key={block.id} className="bora-margin__block" data-active={active || undefined}>
              <div className="bora-margin__side">
                {item && (
                  <button type="button" data-mark={item.id} aria-expanded={active} aria-label={`${item.agent}: ${item.reason}`} onClick={() => setOpenId(active ? undefined : item.id)}>
                    <AgentMark name={item.agent} status={active ? undefined : "waiting"} look={active ? [1, 0.2] : undefined} size={34} label={null} />
                  </button>
                )}
              </div>
              <div className="bora-margin__body">
                <p key={active ? "open" : block.text}>
                  {active && item?.text
                    ? changes(block.text, item.text).map((part, index) =>
                        part.kind === "same" ? part.text : part.kind === "add" ? <ins key={index} style={{ animationDelay: `${Math.min(index * 45, 700)}ms` }}>{part.text}</ins> : <del key={index}>{part.text}</del>)
                    : block.text}
                </p>
                {item && (
                  <div className="bora-margin__fold" data-open={active || undefined} inert={!active}>
                    <div>
                      <div className="bora-margin__idea">
                        <p><strong>{item.agent}</strong> {item.reason}</p>
                        <span>
                          <button type="button" onClick={() => settle(item, onDismiss)}>{item.text ? "Keep mine" : "Dismiss"}</button>
                          {item.text && <button type="button" data-main onClick={() => settle(item, onAccept)}>Use it</button>}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
        <p className="bora-margin__left" role="status" tabIndex={-1}>{suggestions.length === 0 ? "Everyone is happy with it" : suggestions.length === 1 ? "1 idea in the margin" : `${suggestions.length} ideas in the margin`}</p>
      </div>
    </>
  );
}

type Part = { kind: "same" | "add" | "drop"; text: string };
/** Word by word, with the longest common sequence. */
function changes(before: string, after: string): Part[] {
  const a = before.match(/\s*\S+/g) ?? [];
  const b = after.match(/\s*\S+/g) ?? [];
  const best = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) best[i][j] = a[i].trim() === b[j].trim() ? best[i + 1][j + 1] + 1 : Math.max(best[i + 1][j], best[i][j + 1]);
  const parts: Part[] = [];
  const push = (kind: Part["kind"], text: string) => {
    const last = parts.at(-1);
    if (last?.kind === kind) last.text += text;
    else parts.push({ kind, text });
  };
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i].trim() === b[j].trim()) { push("same", b[j]); i++; j++; }
    else if (j >= b.length || (i < a.length && best[i + 1][j] >= best[i][j + 1])) push("drop", a[i++]);
    else push("add", b[j++]);
  }
  return parts;
}

const css = `
.bora-margin {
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
:where(.dark, [data-theme="dark"]) .bora-margin {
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
.bora-margin { box-sizing: border-box; width: 100%; padding: 34px 36px 22px 14px; border-radius: 26px; background: var(--_surface); color: var(--_ink); box-shadow: var(--_shadow); font-size: 16px; line-height: 27px; text-align: start; container-type: inline-size; }
.bora-margin p { margin: 0; }
.bora-margin__title { margin: 0 0 14px 60px; font-size: 27px; font-weight: 500; line-height: 34px; letter-spacing: -0.03em; text-wrap: balance; }
.bora-margin__block { display: grid; grid-template-columns: 48px minmax(0, 1fr); gap: 12px; padding: 8px 0; transition: opacity 420ms; }
.bora-margin[data-reading] .bora-margin__block:not([data-active]) .bora-margin__body { opacity: 0.38; }
.bora-margin__body { min-width: 0; overflow-wrap: anywhere; transition: opacity 420ms; }
.bora-margin__body > p { animation: bora-margin-in 420ms var(--_ease); text-wrap: pretty; }
.bora-margin__side button { display: grid; place-items: center; width: 48px; height: 44px; margin: -8px 0 0; padding: 0; border: 0; border-radius: 14px; background: none; cursor: pointer; transition: transform 520ms var(--_ease); }
.bora-margin__side button[aria-expanded="true"] { transform: translateX(6px) scale(1.18); }
.bora-margin button:focus-visible { outline: 2px solid var(--_focus); outline-offset: 1px; }
.bora-margin ins { border-radius: 5px; background: color-mix(in srgb, var(--_success) 15%, transparent); text-decoration: none; animation: bora-margin-word 560ms var(--_ease) both; }
.bora-margin del { color: var(--_muted); text-decoration-color: color-mix(in srgb, var(--_danger) 55%, transparent); text-decoration-thickness: 1.5px; }
.bora-margin__fold { display: grid; grid-template-rows: 0fr; opacity: 0; transition: grid-template-rows 520ms var(--_ease), opacity 320ms; }
.bora-margin__fold[data-open] { grid-template-rows: 1fr; opacity: 1; }
.bora-margin__fold > div { min-height: 0; overflow: hidden; }
.bora-margin__idea { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 16px; margin: 10px 0 6px; padding: 10px 10px 10px 16px; border-radius: 6px 20px 20px 20px; background: var(--_subtle); font-size: 13px; line-height: 19px; }
.bora-margin__idea p { flex: 1 1 200px; color: var(--_muted); }
.bora-margin__idea strong { color: var(--_ink); font-weight: 550; }
.bora-margin__idea span { display: flex; gap: 6px; }
.bora-margin__idea button { min-height: 34px; margin: 0; padding: 0 14px; border: 0; border-radius: 12px; background: none; color: var(--_ink); font: inherit; font-weight: 550; cursor: pointer; transition: transform 200ms var(--_ease); }
.bora-margin__idea button[data-main] { background: var(--_primary); color: var(--_on-primary); }
.bora-margin__idea button:active { transform: scale(0.96); }
.bora-margin .bora-margin__left { margin: 12px 0 0 60px; outline: 0; color: var(--_muted); font-size: 13px; }
@keyframes bora-margin-in { from { opacity: 0.3; } }
@keyframes bora-margin-word { from { opacity: 0; background: color-mix(in srgb, var(--_success) 45%, transparent); } }
@media (hover: hover) { .bora-margin__side button:not([aria-expanded="true"]):hover { transform: translateX(3px) rotate(4deg); } }
@media (pointer: coarse) { .bora-margin__idea button { min-height: 44px; } }
@container (max-width: 420px) { .bora-margin__block { grid-template-columns: 40px minmax(0, 1fr); gap: 6px; } .bora-margin__side button { width: 40px; } .bora-margin__title, .bora-margin .bora-margin__left { margin-inline-start: 46px; } }
@media (prefers-reduced-motion: reduce) { .bora-margin *, .bora-margin__fold { transition: none !important; animation: none !important; } }
`;
