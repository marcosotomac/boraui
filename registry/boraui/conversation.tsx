"use client";

import { Children, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

export type ConversationProps = {
  children: ReactNode;
  /** Accessible name of the transcript. */
  label?: string;
  /** An answer is arriving: screen readers wait for the end instead of reading every token. */
  busy?: boolean;
  /** Change it when the person sends a message, for example to its id. The view returns to the end. */
  jumpKey?: string | number;
  /** Shown instead of the transcript when there are no children. */
  empty?: ReactNode;
  className?: string;
};

export function Conversation({ children, label = "Conversation", busy = false, jumpKey, empty, className }: ConversationProps) {
  const viewport = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const following = useRef(true);
  const lastTop = useRef(0);
  const [away, setAway] = useState(false);

  function toEnd() {
    const el = viewport.current;
    if (!el) return;
    following.current = true;
    setAway(false);
    el.scrollTop = el.scrollHeight;
  }

  // Before paint, so a new message never shows up below the fold for a frame
  useLayoutEffect(toEnd, [jumpKey]);

  useEffect(() => {
    if (!content.current || !viewport.current || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      if (following.current) toEnd();
      else updateAway();
    });
    observer.observe(content.current);
    observer.observe(viewport.current);
    return () => observer.disconnect();
  }, []);

  function updateAway() {
    const el = viewport.current;
    if (el) setAway(el.scrollHeight - el.clientHeight - el.scrollTop > 56);
  }

  return (
    <>
      <style href="bora-conversation" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-conversation ${className}` : "bora-conversation"}>
        <div
          ref={viewport}
          className="bora-conversation__viewport"
          role="log"
          aria-label={label}
          aria-busy={busy}
          tabIndex={0}
          onScroll={(event) => {
            const el = event.currentTarget;
            const end = el.scrollHeight - el.clientHeight - el.scrollTop;
            // Any move up is someone reading: stop following until they come back
            if (el.scrollTop < lastTop.current - 1 && end > 1) following.current = false;
            else if (end <= 56) following.current = true;
            lastTop.current = el.scrollTop;
            updateAway();
          }}
        >
          <div ref={content} className="bora-conversation__content">
            {hasChildren(children) ? children : empty}
          </div>
        </div>
        <button type="button" className="bora-conversation__latest" data-shown={away || undefined} inert={!away} onClick={() => { toEnd(); viewport.current?.focus({ preventScroll: true }); }}>
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M8 2.8c1.5 3-1.3 5.5 0 10M3.6 8.4c2.6.6 4 1.8 4.4 4.4.4-2.6 1.8-3.8 4.4-4.4" />
          </svg>
          Latest
        </button>
      </div>
    </>
  );
}

const hasChildren = (children: ReactNode) => Children.toArray(children).some((child) => child !== "");

const css = `
.bora-conversation {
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
:where(.dark, [data-theme="dark"]) .bora-conversation {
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
.bora-conversation { position: relative; display: flex; flex: 1; flex-direction: column; min-height: 0; min-width: 0; color: var(--_ink); }
.bora-conversation__viewport { flex: 1; min-height: 0; overflow: hidden auto; overscroll-behavior: contain; overflow-anchor: none; }
.bora-conversation__viewport:focus-visible { outline: 2px solid var(--_focus); outline-offset: -2px; border-radius: var(--_radius); }
.bora-conversation__content { box-sizing: border-box; display: flex; flex-direction: column; gap: 20px; max-width: 720px; min-height: 100%; margin-inline: auto; padding: 20px 16px 28px; }
.bora-conversation__latest { position: absolute; bottom: 12px; left: 50%; display: inline-flex; align-items: center; gap: 4px; height: 32px; padding: 0 12px 0 8px; border: 0; border-radius: 16px; background: var(--_surface); color: var(--_ink); box-shadow: 0 0 0 1px var(--_edge), 0 4px 12px rgb(0 0 0 / 0.12); font: inherit; font-size: 13px; font-weight: 500; cursor: pointer; opacity: 0; translate: -50% 6px; transition: opacity 160ms, translate 200ms var(--_ease); }
.bora-conversation__latest[data-shown] { opacity: 1; translate: -50% 0; }
.bora-conversation__latest:focus-visible { outline: 2px solid var(--_focus); outline-offset: 2px; }
.bora-conversation__latest svg { width: 16px; height: 16px; }
@media (pointer: coarse) { .bora-conversation__latest { height: 44px; border-radius: 22px; } }
@media (prefers-reduced-motion: reduce) { .bora-conversation__latest { transition: opacity 160ms; translate: -50% 0; } }
`;
