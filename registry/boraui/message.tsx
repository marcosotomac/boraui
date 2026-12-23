"use client";

import { useEffect, useState, type ReactNode } from "react";

export type MessageProps = {
  from: "user" | "assistant";
  /** Rendered content. Sanitize model output before turning it into HTML. */
  children: ReactNode;
  /** Who is speaking: an Agent Mark, a logo or a photo, about 30 pixels wide. */
  mark?: ReactNode;
  /** The name beside the mark. */
  name?: string;
  /** When it was said, already formatted. */
  time?: string;
  /** The answer is still arriving. Actions wait until it ends. */
  streaming?: boolean;
  /** Plain text for the Copy action. Leave it out to hide the action. */
  copyText?: string;
  /** Adds a Try again action. */
  onRetry?: () => void;
  /** Earlier tries of the same answer, counted from 1. */
  versions?: { current: number; total: number; onChange: (version: number) => void };
  /** Adds a good and a bad face. Called with null when the vote is removed, and again with the reason if one is chosen. */
  onRate?: (rating: "up" | "down" | null, reason?: string) => void;
  /** Short reasons to pick from after a bad vote. */
  reasons?: string[];
  /** What went wrong. The text received so far stays visible. */
  error?: string;
  className?: string;
};

export function Message({ from, children, mark, name, time, streaming = false, copyText, onRetry, versions, onRate, reasons, error, className }: MessageProps) {
  const [copied, setCopied] = useState<"idle" | "done" | "failed">("idle");
  const [rating, setRating] = useState<"up" | "down" | null>(null);
  const [reason, setReason] = useState<string>();
  useEffect(() => {
    if (copied === "idle") return;
    const timer = setTimeout(() => setCopied("idle"), 1600);
    return () => clearTimeout(timer);
  }, [copied]);

  function rate(next: "up" | "down") {
    const value = rating === next ? null : next;
    setRating(value);
    setReason(undefined);
    onRate?.(value);
  }
  const several = versions && versions.total > 1;
  const hasActions = !streaming && (copyText !== undefined || onRetry || onRate || several);

  return (
    <>
      <style href="bora-message" precedence="default">
        {css}
      </style>
      <article className={className ? `bora-message ${className}` : "bora-message"} data-from={from} data-marked={mark ? "" : undefined} aria-label={name ?? (from === "user" ? "You" : "Assistant")} aria-busy={streaming || undefined}>
        {mark && <div className="bora-message__mark" aria-hidden="true">{mark}</div>}
        {(name || time) && <div className="bora-message__by">{name && <strong>{name}</strong>}{time && <span>{time}</span>}</div>}
        <div className="bora-message__body">{children}</div>
        {error && (
          <p className="bora-message__error" role="alert">
            <svg viewBox="0 0 34 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="M1 7c3-4 6-4 9-1 1.500 1.500 2.500 1.500 3.500.500M33 5c-3 4-6 4-9 1-1.500-1.500-2.500-1.500-3.500-.500" /></svg>
            {error}
          </p>
        )}
        {hasActions && (
          <div className="bora-message__actions">
            {several && (
              <div className="bora-message__versions" role="group" aria-label="Versions of this answer">
                <Action label="Previous version" path="M10.2 3.600C9.900 6 8.400 7.200 5.600 8c2.800.8 4.300 2 4.600 4.400" disabled={versions.current <= 1} onClick={() => versions.onChange(versions.current - 1)} />
                <span role="status">{versions.current} of {versions.total}</span>
                <Action label="Next version" path="M5.800 3.600C6.100 6 7.600 7.200 10.400 8c-2.800.8-4.300 2-4.600 4.400" disabled={versions.current >= versions.total} onClick={() => versions.onChange(versions.current + 1)} />
              </div>
            )}
            {copyText !== undefined && (
              <Action
                label={copied === "done" ? "Copied" : copied === "failed" ? "Copy failed" : "Copy"}
                path={copied === "done" ? "M3 8.6c1.9.3 2.9 1.5 3.5 3.4C7.6 7.9 9.7 5.2 13 3.8" : copied === "failed" ? "M4.4 3.8c.3 3.7 3.9 4.7 7.2 8.4M11.6 3.8c-.6 1.7-1.5 2.7-2.6 3.5M4.4 12.2c.4-1.3 1.1-2.2 2-2.9" : "M10 5.5h3a1 1 0 0 1 1 1V10a4 4 0 0 1-4 4H6.5a1 1 0 0 1-1-1v-3A4.5 4.5 0 0 1 10 5.5ZM2 10.5V6a4 4 0 0 1 4-4h4.5"}
                onClick={() => navigator.clipboard.writeText(copyText).then(() => setCopied("done"), () => setCopied("failed"))}
              />
            )}
            {onRetry && <Action label="Try again" path="M13.6 8.5c-.8 6.3-10.6 6.3-11 0C2.3 3.2 8.5 1 12 4.6M12.6 1.8c.4 1.2.2 2.2-.5 3-1 .4-2 .3-3-.3" onClick={onRetry} />}
            {onRate && (
              <>
                <Action label="Good answer" mood="yes" pressed={rating === "up"} path={GOOD} onClick={() => rate("up")} />
                <Action label="Bad answer" mood="no" pressed={rating === "down"} path={BAD} onClick={() => rate("down")} />
              </>
            )}
            <span className="bora-message__sr" role="status">
              {copied === "done" ? "Copied" : copied === "failed" ? "Copy failed" : ""}
            </span>
          </div>
        )}
        {rating === "down" && !streaming && !!reasons?.length && (
          <div className="bora-message__why" role="group" aria-label="What was wrong?">
            {reasons.map((text) => (
              <button type="button" key={text} aria-pressed={reason === text} onClick={() => { setReason(text); onRate?.("down", text); }}>{text}</button>
            ))}
          </div>
        )}
      </article>
    </>
  );
}

const GOOD = "M7.5 2H13a1 1 0 0 1 1 1v5.5A5.5 5.5 0 0 1 8.5 14H3a1 1 0 0 1-1-1V7.5A5.5 5.5 0 0 1 7.5 2ZM5 9.3c1.7 2.2 4.3 2.2 6 0M6.2 6.3h.01M9.8 6.3h.01";
const BAD = "M7.5 2H13a1 1 0 0 1 1 1v5.5A5.5 5.5 0 0 1 8.5 14H3a1 1 0 0 1-1-1V7.5A5.5 5.5 0 0 1 7.5 2ZM5.2 10.6c1.5-1.7 4.1-1.7 5.6 0M6.2 6.3h.01M9.8 6.3h.01";

function Action({ label, path, pressed, mood, disabled, onClick }: { label: string; path: string; pressed?: boolean; mood?: "yes" | "no"; disabled?: boolean; onClick: () => void }) {
  return (
    <button type="button" aria-label={label} title={label} aria-pressed={pressed} data-mood={mood} disabled={disabled} onClick={onClick}>
      <svg key={path} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={path} />
      </svg>
    </button>
  );
}

const css = `
.bora-message {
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
:where(.dark, [data-theme="dark"]) .bora-message {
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
.bora-message { box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); justify-items: start; width: 100%; min-width: 0; color: var(--_ink); font-size: 14px; line-height: 22px; overflow-wrap: anywhere; animation: bora-message-in 420ms var(--_ease) backwards; }
.bora-message[data-from="user"] { justify-items: end; }
.bora-message[data-marked] { grid-template-columns: 30px minmax(0, 1fr); column-gap: 12px; }
.bora-message[data-marked] > * { grid-column: 2; }
.bora-message > .bora-message__mark { grid-row: 1 / span 2; grid-column: 1; display: grid; place-items: center; width: 30px; height: 30px; }
.bora-message[data-from="user"][data-marked] { grid-template-columns: minmax(0, 1fr) 30px; }
.bora-message[data-from="user"][data-marked] > * { grid-column: 1; }
.bora-message[data-from="user"] > .bora-message__mark { grid-column: 2; }
.bora-message__by { display: flex; align-items: baseline; gap: 8px; min-height: 26px; font-size: 13px; }
.bora-message__by strong { font-weight: 550; letter-spacing: -0.01em; }
.bora-message__by span { color: var(--_muted); font-size: 12px; font-variant-numeric: tabular-nums; }
.bora-message__body { min-width: 0; max-width: 100%; }
.bora-message[data-from="assistant"] .bora-message__body { width: 100%; }
.bora-message[data-from="user"] .bora-message__body { max-width: min(85%, 560px); padding: 9px 16px; border-radius: 20px 7px 20px 7px; background: var(--_primary); color: var(--_on-primary); white-space: pre-wrap; }
.bora-message__body > :first-child { margin-top: 0; }
.bora-message__body > :last-child { margin-bottom: 0; }
.bora-message__body p { margin: 0 0 12px; text-wrap: pretty; }
.bora-message__body ul, .bora-message__body ol { margin: 0 0 12px; padding-inline-start: 20px; }
/* The pen: a leaf that sways where the next word lands */
.bora-message[aria-busy] .bora-message__body > p:last-child::after, .bora-message[aria-busy] .bora-message__body:not(:has(> *))::after { content: ""; display: inline-block; width: 9px; height: 14px; margin-inline-start: 5px; border-radius: 9px 2px 9px 2px; background: currentColor; vertical-align: -2px; transform-origin: 50% 100%; animation: bora-message-pen 1.500s ease-in-out infinite; }
.bora-message__error { display: flex; align-items: center; gap: 10px; margin: 10px 0 0; padding: 8px 14px; border-radius: 14px 5px 14px 5px; background: color-mix(in srgb, var(--_danger) 8%, transparent); color: var(--_danger); font-size: 13px; line-height: 20px; }
.bora-message__error svg { flex: none; width: 30px; }
.bora-message__actions { display: flex; align-items: center; margin: 6px 0 0 -6px; animation: bora-message-in 360ms var(--_ease) backwards; }
.bora-message[data-from="user"] .bora-message__actions { margin-inline-end: -2px; }
.bora-message button { margin: 0; border: 0; background: none; color: var(--_muted); font: inherit; cursor: pointer; transition: background-color 150ms, color 150ms, scale 200ms var(--_ease); }
.bora-message button:active { scale: 0.94; }
.bora-message button:focus-visible { outline: 2px solid var(--_focus); }
.bora-message__actions button { display: inline-grid; place-items: center; width: 30px; height: 30px; padding: 0; border-radius: 11px 4px 11px 4px; }
.bora-message__actions button:disabled { opacity: 0.35; cursor: default; }
.bora-message__actions button[aria-pressed="true"] { background: var(--_primary); color: var(--_on-primary); }
.bora-message__actions svg { width: 16px; height: 16px; animation: bora-message-icon 220ms var(--_ease); }
.bora-message__actions [data-mood="yes"][aria-pressed="true"] svg { animation: bora-message-yes 520ms var(--_ease); }
.bora-message__actions [data-mood="no"][aria-pressed="true"] svg { animation: bora-message-no 520ms var(--_ease); }
.bora-message__versions { display: flex; align-items: center; margin-inline-end: 6px; color: var(--_muted); font-size: 12px; font-variant-numeric: tabular-nums; }
.bora-message__why { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
.bora-message__why button { min-height: 30px; padding: 0 12px; border-radius: 13px 5px 13px 5px; background: var(--_subtle); color: var(--_ink); font-size: 12.5px; animation: bora-message-in 380ms var(--_ease) backwards; }
.bora-message__why button:nth-child(2) { animation-delay: 45ms; }
.bora-message__why button:nth-child(3) { animation-delay: 90ms; }
.bora-message__why button:nth-child(n + 4) { animation-delay: 135ms; }
.bora-message__why button[aria-pressed="true"] { background: var(--_primary); color: var(--_on-primary); }
.bora-message__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@media (hover: hover) { .bora-message__actions button:not([aria-pressed="true"], :disabled):hover { background: var(--_subtle); color: var(--_ink); } }
@media (pointer: coarse) { .bora-message__actions button { width: 44px; height: 44px; } .bora-message__why button { min-height: 44px; } }
@keyframes bora-message-in { from { opacity: 0; transform: translateY(8px); } }
@keyframes bora-message-icon { from { opacity: 0; transform: scale(0.85); } }
@keyframes bora-message-pen { 0%, 100% { transform: rotate(-9deg); } 50% { transform: rotate(13deg); } }
@keyframes bora-message-yes { 30% { transform: translateY(3px); } 60% { transform: translateY(-2px); } }
@keyframes bora-message-no { 25% { transform: rotate(-16deg); } 55% { transform: rotate(13deg); } 80% { transform: rotate(-5deg); } }
@media (prefers-reduced-motion: reduce) { .bora-message, .bora-message *, .bora-message *::after { animation: none !important; } }
`;
