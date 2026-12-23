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
  /** A thread down the side with a knot for every question. Press one to go back to it. */
  trail?: boolean;
  /** Shown instead of the transcript when there are no children. */
  empty?: ReactNode;
  className?: string;
};

export function Conversation({ children, label = "Conversation", busy = false, jumpKey, trail = false, empty, className }: ConversationProps) {
  const viewport = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const following = useRef(true);
  const lastTop = useRef(0);
  const [away, setAway] = useState(false);
  const [below, setBelow] = useState(false);
  const [questions, setQuestions] = useState<string[]>([]);
  const [current, setCurrent] = useState(0);
  const asked = () => [...(content.current?.querySelectorAll<HTMLElement>('[data-from="user"]') ?? [])];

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

  useEffect(() => {
    if (!trail) return;
    const next = asked().map((el) => (el.querySelector(".bora-message__body") ?? el).textContent?.trim() || "Question");
    setQuestions((now) => (now.length === next.length && now.every((text, index) => text === next[index]) ? now : next));
    updateAway();
  }, [trail, children]);

  function updateAway() {
    const el = viewport.current;
    if (!el) return;
    setAway(el.scrollHeight - el.clientHeight - el.scrollTop > 56);
    setBelow(el.scrollTop > 6);
    if (!trail) return;
    const end = el.scrollHeight - el.clientHeight - el.scrollTop < 4;
    const line = el.getBoundingClientRect().top + el.clientHeight * 0.4;
    const list = asked();
    setCurrent(end ? list.length - 1 : Math.max(0, list.findLastIndex((question) => question.getBoundingClientRect().top < line)));
  }

  function goTo(index: number) {
    const el = viewport.current;
    const target = asked()[index];
    if (!el || !target) return;
    following.current = false;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ top: el.scrollTop + target.getBoundingClientRect().top - el.getBoundingClientRect().top - 24, behavior: calm ? "auto" : "smooth" });
  }

  const threaded = trail && questions.length > 1;
  return (
    <>
      <style href="bora-conversation" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-conversation ${className}` : "bora-conversation"} data-trail={threaded || undefined}>
        <div
          ref={viewport}
          className="bora-conversation__viewport"
          role="log"
          aria-label={label}
          aria-busy={busy}
          tabIndex={0}
          data-below={below || undefined}
          data-away={away || undefined}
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
        {threaded && (
          <nav className="bora-conversation__trail" aria-label="Your questions">
            {questions.map((question, index) => (
              <button type="button" key={index} aria-label={question} aria-current={index === current ? "step" : undefined} onClick={() => goTo(index)}>
                <svg viewBox="0 0 20 12" aria-hidden="true"><path d="M10 6C7 1 2 1.500 2 6s5 5 8 0Zm0 0c3-5 8-4.500 8 0s-5 5-8 0Z" /></svg>
                <span aria-hidden="true">{question}</span>
              </button>
            ))}
          </nav>
        )}
        <button type="button" className="bora-conversation__latest" data-shown={away || undefined} data-busy={busy || undefined} inert={!away} onClick={() => { toEnd(); viewport.current?.focus({ preventScroll: true }); }}>
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {busy ? <path pathLength={1} d="M1.500 9c2-4 4-4 5 0s3 4 4 0 2.500-3.500 4-1" /> : <path d="M8 2.8c1.5 3-1.3 5.5 0 10M3.6 8.4c2.6.6 4 1.8 4.4 4.4.4-2.6 1.8-3.8 4.4-4.4" />}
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
@property --bora-fade-top { syntax: "<length>"; inherits: false; initial-value: 0px; }
@property --bora-fade-end { syntax: "<length>"; inherits: false; initial-value: 0px; }
.bora-conversation { position: relative; display: flex; flex: 1; flex-direction: column; min-height: 0; min-width: 0; color: var(--_ink); }
.bora-conversation__viewport { flex: 1; min-height: 0; overflow: hidden auto; overscroll-behavior: contain; overflow-anchor: none; scrollbar-width: thin; scrollbar-color: var(--_edge) transparent; mask-image: linear-gradient(#0000, #000 var(--bora-fade-top) calc(100% - var(--bora-fade-end)), #0000); transition: --bora-fade-top 260ms, --bora-fade-end 260ms; }
.bora-conversation__viewport[data-below] { --bora-fade-top: 36px; }
.bora-conversation__viewport[data-away] { --bora-fade-end: 64px; }
.bora-conversation__viewport:focus-visible { outline: 2px solid var(--_focus); outline-offset: -2px; border-radius: var(--_radius); }
.bora-conversation__content { box-sizing: border-box; display: flex; flex-direction: column; gap: 22px; max-width: 720px; min-height: 100%; margin-inline: auto; padding: 22px 18px 28px; }
.bora-conversation[data-trail] .bora-conversation__content { padding-inline-end: 46px; }
.bora-conversation[data-trail] .bora-conversation__viewport { scrollbar-width: none; }
.bora-conversation__trail { position: absolute; top: 50%; right: 8px; display: grid; max-height: calc(100% - 24px); translate: 0 -50%; }
.bora-conversation__trail::before { content: ""; position: absolute; inset: 12px auto 12px 50%; width: 1.5px; margin-left: -0.75px; border-radius: 2px; background: var(--_line); opacity: 0.35; }
.bora-conversation__trail button { position: relative; display: grid; place-items: center; width: 28px; height: 28px; min-height: 0; margin: 0; padding: 0; border: 0; border-radius: 9px; background: none; color: var(--_line); cursor: pointer; }
.bora-conversation__trail svg { width: 18px; rotate: 90deg; scale: 0.6; fill: var(--_surface); stroke: currentColor; stroke-width: 1.6; transition: scale 320ms var(--_ease), rotate 420ms var(--_ease), fill 200ms, color 200ms; }
.bora-conversation__trail [aria-current] svg { rotate: 0deg; scale: 1; fill: currentColor; color: var(--_success); }
.bora-conversation__trail button span { position: absolute; top: 50%; right: 100%; width: max-content; max-width: 210px; margin-right: 4px; padding: 6px 12px; overflow: hidden; border-radius: 14px 5px 14px 5px; background: var(--_primary); color: var(--_on-primary); font: 500 12.5px/18px inherit; font-family: inherit; text-overflow: ellipsis; white-space: nowrap; opacity: 0; pointer-events: none; translate: 8px -50%; transition: opacity 160ms, translate 300ms var(--_ease); }
.bora-conversation__trail button:focus-visible { outline: 2px solid var(--_focus); outline-offset: -2px; }
.bora-conversation__trail button:focus-visible span { opacity: 1; translate: 0 -50%; }
.bora-conversation__latest { position: absolute; bottom: 14px; left: 50%; display: inline-flex; align-items: center; gap: 6px; height: 34px; padding: 0 15px 0 11px; border: 0; border-radius: 16px 6px 16px 6px; background: var(--_primary); color: var(--_on-primary); box-shadow: 0 10px 24px -8px rgb(0 0 0 / 0.35); font: inherit; font-size: 13px; font-weight: 500; cursor: pointer; opacity: 0; scale: 0.94; translate: -50% 10px; transition: opacity 180ms, translate 360ms var(--_ease), scale 360ms var(--_ease); }
.bora-conversation__latest[data-shown] { opacity: 1; scale: 1; translate: -50% 0; }
.bora-conversation__latest:focus-visible { outline: 2px solid var(--_focus); outline-offset: 2px; }
.bora-conversation__latest svg { width: 16px; height: 16px; }
.bora-conversation__latest[data-busy] path { stroke-dasharray: 0.45 0.15; animation: bora-conversation-write 1.2s linear infinite; }
@media (hover: hover) {
  .bora-conversation__trail button:hover svg { scale: 1; rotate: 0deg; }
  .bora-conversation__trail button:hover span { opacity: 1; translate: 0 -50%; }
}
@media (pointer: coarse) { .bora-conversation__latest { height: 44px; } .bora-conversation__trail { right: 0; } .bora-conversation__trail button { width: 44px; height: 36px; } }
@keyframes bora-conversation-write { to { stroke-dashoffset: -0.6; } }
@media (prefers-reduced-motion: reduce) { .bora-conversation__latest { transition: opacity 160ms; scale: 1; translate: -50% 0; } .bora-conversation__latest path { animation: none !important; } .bora-conversation__trail svg, .bora-conversation__viewport { transition: none; } }
`;
