"use client";

import { useEffect, useState, type ReactNode } from "react";

export type MessageProps = {
  from: "user" | "assistant";
  /** Rendered content. Sanitize model output before turning it into HTML. */
  children: ReactNode;
  /** The answer is still arriving. Actions wait until it ends. */
  streaming?: boolean;
  /** Plain text for the Copy action. Leave it out to hide the action. */
  copyText?: string;
  /** Adds a Try again action. */
  onRetry?: () => void;
  /** Adds a thumbs up and down. Called with null when the vote is removed. */
  onRate?: (rating: "up" | "down" | null) => void;
  /** What went wrong. The text received so far stays visible. */
  error?: string;
  className?: string;
};

export function Message({ from, children, streaming = false, copyText, onRetry, onRate, error, className }: MessageProps) {
  const [copied, setCopied] = useState<"idle" | "done" | "failed">("idle");
  const [rating, setRating] = useState<"up" | "down" | null>(null);
  useEffect(() => {
    if (copied === "idle") return;
    const timer = setTimeout(() => setCopied("idle"), 1600);
    return () => clearTimeout(timer);
  }, [copied]);

  function rate(next: "up" | "down") {
    const value = rating === next ? null : next;
    setRating(value);
    onRate?.(value);
  }
  const hasActions = !streaming && (copyText !== undefined || onRetry || onRate);

  return (
    <>
      <style href="bora-message" precedence="default">
        {css}
      </style>
      <article className={className ? `bora-message ${className}` : "bora-message"} data-from={from} aria-label={from === "user" ? "You" : "Assistant"} aria-busy={streaming || undefined}>
        <div className="bora-message__body">{children}</div>
        {error && (
          <p className="bora-message__error" role="alert">
            {error}
          </p>
        )}
        {hasActions && (
          <div className="bora-message__actions">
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
                <Action label="Good answer" pressed={rating === "up"} path={GOOD} onClick={() => rate("up")} />
                <Action label="Bad answer" pressed={rating === "down"} path={BAD} onClick={() => rate("down")} />
              </>
            )}
            <span className="bora-message__sr" role="status">
              {copied === "done" ? "Copied" : copied === "failed" ? "Copy failed" : ""}
            </span>
          </div>
        )}
      </article>
    </>
  );
}

const GOOD = "M7.5 2H13a1 1 0 0 1 1 1v5.5A5.5 5.5 0 0 1 8.5 14H3a1 1 0 0 1-1-1V7.5A5.5 5.5 0 0 1 7.5 2ZM5 9.3c1.7 2.2 4.3 2.2 6 0M6.2 6.3h.01M9.8 6.3h.01";
const BAD = "M7.5 2H13a1 1 0 0 1 1 1v5.5A5.5 5.5 0 0 1 8.5 14H3a1 1 0 0 1-1-1V7.5A5.5 5.5 0 0 1 7.5 2ZM5.2 10.6c1.5-1.7 4.1-1.7 5.6 0M6.2 6.3h.01M9.8 6.3h.01";

function Action({ label, path, pressed, onClick }: { label: string; path: string; pressed?: boolean; onClick: () => void }) {
  return (
    <button type="button" aria-label={label} title={label} aria-pressed={pressed} onClick={onClick}>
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
.bora-message { box-sizing: border-box; display: flex; flex-direction: column; align-items: flex-start; width: 100%; min-width: 0; color: var(--_ink); font-size: 14px; line-height: 22px; overflow-wrap: anywhere; }
.bora-message[data-from="user"] { align-items: flex-end; }
.bora-message__body { min-width: 0; max-width: 100%; }
.bora-message[data-from="assistant"] .bora-message__body { width: 100%; }
.bora-message[data-from="user"] .bora-message__body { max-width: min(85%, 560px); padding: 8px 14px; border-radius: 18px; background: var(--_subtle); white-space: pre-wrap; }
.bora-message__body > :first-child { margin-top: 0; }
.bora-message__body > :last-child { margin-bottom: 0; }
.bora-message__body p { margin: 0 0 12px; text-wrap: pretty; }
.bora-message__body ul, .bora-message__body ol { margin: 0 0 12px; padding-inline-start: 20px; }
.bora-message__error { margin: 8px 0 0; color: var(--_danger); font-size: 13px; }
.bora-message__actions { display: flex; margin: 6px 0 0 -6px; }
.bora-message[data-from="user"] .bora-message__actions { margin-inline-end: -2px; }
.bora-message__actions button { display: inline-grid; place-items: center; width: 28px; height: 28px; margin: 0; padding: 0; border: 0; border-radius: var(--_radius); background: none; color: var(--_muted); cursor: pointer; transition: background-color 150ms, color 150ms; }
.bora-message__actions button[aria-pressed="true"] { color: var(--_ink); background: var(--_subtle); }
.bora-message__actions button:focus-visible { outline: 2px solid var(--_focus); }
.bora-message__actions svg { width: 16px; height: 16px; animation: bora-message-icon 160ms var(--_ease); }
.bora-message__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@media (hover: hover) { .bora-message__actions button:hover { background: var(--_subtle); color: var(--_ink); } }
@media (pointer: coarse) { .bora-message__actions button { width: 44px; height: 44px; } }
@keyframes bora-message-icon { from { opacity: 0; transform: scale(0.85); } }
@media (prefers-reduced-motion: reduce) { .bora-message__actions svg { animation: none; } }
`;
