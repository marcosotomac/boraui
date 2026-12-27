"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

export type PlaneSlideProps = {
  /** What sliding does. */
  label?: string;
  /** Shown once it has left. */
  doneLabel?: string;
  /** Runs when the plane reaches the end. A failed promise brings it back. */
  onSend: () => void | Promise<void>;
  /** Milliseconds until it can be used again. Without it, it stays sent. */
  resetAfter?: number;
  disabled?: boolean;
  className?: string;
};

type State = "ready" | "leaving" | "done" | "failed";

/** Push the paper plane down the runway and it takes off with what you send. */
export function PlaneSlide({ label = "Slide to send", doneLabel = "Sent", onSend, resetAfter, disabled, className }: PlaneSlideProps) {
  const [state, setState] = useState<State>("ready");
  const [share, setShare] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const grip = useRef<{ x: number; share: number; id: number } | null>(null);
  const [held, setHeld] = useState(false);
  const alive = useRef(true);
  const open = !disabled && (state === "ready" || state === "failed");

  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  useEffect(() => {
    if (state !== "done" || resetAfter === undefined) return;
    const timer = setTimeout(() => { setShare(0); setState("ready"); }, resetAfter);
    return () => clearTimeout(timer);
  }, [state, resetAfter]);

  async function leave() {
    grip.current = null;
    setHeld(false);
    setShare(1);
    setState("leaving");
    try {
      // The flight is part of the answer, so it is always seen
      await Promise.all([onSend(), new Promise((go) => setTimeout(go, 760))]);
      if (alive.current) setState("done");
    } catch {
      if (!alive.current) return;
      setShare(0);
      setState("failed");
    }
  }
  function move(event: PointerEvent) {
    const from = grip.current, box = track.current;
    if (!from || !box) return;
    const area = box.getBoundingClientRect(), zoom = area.width / box.offsetWidth || 1;
    const next = Math.min(1, Math.max(0, from.share + (event.clientX - from.x) / zoom / (box.offsetWidth - 60)));
    if (next > 0.985) void leave();
    else setShare(next);
  }
  function drop() {
    if (!grip.current) return;
    grip.current = null;
    setHeld(false);
    if (share > 0.86) void leave();
    else setShare(0);
  }
  function keys(event: KeyboardEvent) {
    if (!open) return;
    const by = { ArrowRight: 0.2, ArrowUp: 0.2, ArrowLeft: -0.2, ArrowDown: -0.2, End: 1, Home: -1 }[event.key];
    if (!by) return;
    event.preventDefault();
    const next = Math.min(1, Math.max(0, share + by));
    if (next > 0.98) void leave();
    else setShare(next);
  }

  const text = state === "done" ? doneLabel : state === "failed" ? "It didn’t leave. Try again" : label;
  return (
    <>
      <style href="bora-plane-slide" precedence="default">
        {css}
      </style>
      <div ref={track} className={className ? `bora-plane ${className}` : "bora-plane"} data-state={state} data-held={held || undefined} data-disabled={disabled || undefined} style={{ ["--share" as string]: share }}>
        <svg className="bora-plane__runway" viewBox="0 0 100 4" preserveAspectRatio="none" aria-hidden="true"><path d="M0 2H100" /></svg>
        <span className="bora-plane__trail" />
        <span key={text} className="bora-plane__label" role={state === "failed" ? "alert" : "status"}>
          {state === "done" && <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3 8.6 3.3 3.2L13 4.6" pathLength={1} /></svg>}
          {text}
        </span>
        <div className="bora-plane__grip" role="slider" tabIndex={open ? 0 : -1} aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(share * 100)} aria-valuetext={state === "done" ? doneLabel : `${Math.round(share * 100)}%`} aria-disabled={!open || undefined} onKeyDown={keys}
          onPointerDown={(event) => {
            if (!open || event.button) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            grip.current = { x: event.clientX, share, id: event.pointerId };
            setHeld(true);
            if (state === "failed") setState("ready");
          }} onPointerMove={move} onPointerUp={drop} onPointerCancel={drop}>
          <svg viewBox="0 0 40 40" aria-hidden="true">
            <path className="bora-plane__wing" d="M4 19.2 36 5 25.4 34.4 18 24.6Z" />
            <path className="bora-plane__fold" d="M36 5 18 24.6 17.2 34 21.6 28.8" />
            <path className="bora-plane__shade" d="M4 19.2 36 5 13.8 22.4Z" />
          </svg>
        </div>
      </div>
    </>
  );
}

const css = `
.bora-plane {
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
:where(.dark, [data-theme="dark"]) .bora-plane {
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
.bora-plane { --go: calc((100cqw - 60px) * var(--share)); position: relative; isolation: isolate; width: min(340px, 100%); height: 64px; border-radius: 32px 12px 32px 12px; background: #1d1d1c; color: #f2f5f8; container-type: inline-size; user-select: none; -webkit-user-select: none; box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.1), var(--_shadow); transition: background-color 700ms; }
.bora-plane[data-state="done"] { background: #1c5542; }
.bora-plane[data-disabled] { opacity: 0.55; }
.bora-plane__runway { position: absolute; top: 50%; left: 74px; width: calc(100% - 98px); height: 4px; margin-top: 17px; overflow: visible; }
.bora-plane__runway path { fill: none; stroke: rgb(255 255 255 / 0.32); stroke-width: 1.6; stroke-dasharray: 9 8; vector-effect: non-scaling-stroke; animation: bora-plane-run 1.5s linear infinite; }
.bora-plane[data-state="done"] .bora-plane__runway { opacity: 0; }
.bora-plane__trail { position: absolute; top: 5px; bottom: 5px; left: 5px; width: calc(54px + 100cqw * 0); border-radius: 27px 9px 27px 9px; background: linear-gradient(90deg, rgb(217 151 51 / 0), rgb(217 151 51 / 0.5)); clip-path: none; opacity: calc(var(--share) * 1.4); }
.bora-plane > * { --go: calc((100cqw - 60px) * var(--share)); }
.bora-plane__trail { width: calc(54px + var(--go)); transition: width 620ms var(--_ease), opacity 400ms; }
.bora-plane__label { position: absolute; inset: 0 20px 6px 66px; display: flex; align-items: center; justify-content: center; gap: 8px; font-size: 14.5px; font-weight: 500; letter-spacing: -0.01em; text-align: center; opacity: calc(1 - var(--share) * 1.5); animation: bora-plane-in 460ms var(--_ease); pointer-events: none; }
.bora-plane:is([data-state="done"], [data-state="failed"]) .bora-plane__label { opacity: 1; }
.bora-plane[data-state="done"] .bora-plane__label { inset: 0 20px; }
.bora-plane__label svg { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
.bora-plane__label path { stroke-dasharray: 1; animation: bora-plane-tick 520ms 160ms var(--_ease) backwards; }
.bora-plane__grip { position: absolute; top: 5px; left: 5px; display: grid; place-items: center; width: 54px; height: 54px; border-radius: 27px 9px 27px 9px; background: #f4efe4; box-shadow: 0 6px 14px -5px rgb(0 0 0 / 0.5); cursor: grab; touch-action: none; translate: var(--go) 0; transition: translate 620ms var(--_ease), background-color 400ms, box-shadow 400ms; }
.bora-plane[data-held] :is(.bora-plane__grip, .bora-plane__trail) { transition: background-color 400ms; }
.bora-plane[data-held] .bora-plane__grip { cursor: grabbing; }
.bora-plane__grip:focus-visible { outline: 2px solid #f0b95c; outline-offset: 2px; }
.bora-plane__grip svg { width: 32px; height: 32px; overflow: visible; rotate: calc(38deg - var(--share) * 34deg); transition: rotate 320ms var(--_ease); }
.bora-plane__grip:hover svg { animation: bora-plane-hum 900ms ease-in-out infinite alternate; }
.bora-plane__wing { fill: #d98f24; }
.bora-plane__fold { fill: #9c6112; }
.bora-plane__shade { fill: #f0b554; }
.bora-plane:is([data-state="leaving"], [data-state="done"]) .bora-plane__grip { background: transparent; box-shadow: none; cursor: default; }
.bora-plane:is([data-state="leaving"], [data-state="done"]) .bora-plane__trail { opacity: 0; }
.bora-plane:is([data-state="leaving"], [data-state="done"]) .bora-plane__grip svg { animation: bora-plane-off 900ms cubic-bezier(0.45, 0, 0.7, 0.5) forwards; }
@keyframes bora-plane-run { to { stroke-dashoffset: -17; } }
@keyframes bora-plane-hum { to { transform: translate(2px, -2px); } }
@keyframes bora-plane-off { 30% { transform: translate(-9px, 4px) rotate(3deg); opacity: 1; } 75% { opacity: 1; } to { transform: translate(64px, -92px) rotate(-16deg) scale(0.45); opacity: 0; } }
@keyframes bora-plane-in { from { transform: translateY(7px); opacity: 0; } }
@keyframes bora-plane-tick { from { stroke-dashoffset: 1; } }
@media (prefers-reduced-motion: reduce) { .bora-plane, .bora-plane * { animation: none !important; transition: none !important; } .bora-plane[data-state="done"] .bora-plane__grip { opacity: 0; } }
`;
