"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type HoldButtonProps = {
  /** Say what happens: "Delete 3 backups". */
  children: ReactNode;
  /** Runs once the hold is complete. Reject to let the person try again. */
  onConfirm: () => void | Promise<void>;
  /** How long to hold, in milliseconds. Longer for what can't be undone. */
  holdMs?: number;
  /** Shown once it is done. */
  doneLabel?: ReactNode;
  tone?: "primary" | "danger";
  disabled?: boolean;
  className?: string;
};

type Phase = "idle" | "holding" | "armed" | "busy" | "done" | "failed";

/** A decision with weight: the wind fills the button while you hold it, and leaves if you let go. */
export function HoldButton({ children, onConfirm, holdMs = 1200, doneLabel = "Done", tone = "primary", disabled, className }: HoldButtonProps) {
  const [phase, setPhase] = useState<Phase>("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const lastInput = useRef(0);
  const id = useId();
  const locked = disabled || phase === "busy" || phase === "done";
  useEffect(() => () => clearTimeout(timer.current), []);

  async function confirm() {
    clearTimeout(timer.current);
    setPhase("busy");
    try {
      await onConfirm();
      setPhase("done");
    } catch {
      setPhase("failed");
    }
  }
  function start() {
    lastInput.current = Date.now();
    if (locked || phase === "holding") return;
    setPhase("holding");
    clearTimeout(timer.current);
    timer.current = setTimeout(confirm, holdMs);
  }
  function stop() {
    lastInput.current = Date.now();
    if (phase !== "holding") return;
    clearTimeout(timer.current);
    setPhase("idle");
  }

  const hint = {
    idle: "Press and hold", holding: "Keep holding", armed: "Press once more to confirm", busy: "Working on it", done: "", failed: "That didn’t work. Hold to try again.",
  }[phase];
  return (
    <>
      <style href="bora-hold-button" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-hold ${className}` : "bora-hold"} data-phase={phase} data-tone={tone} style={{ "--hold": `${holdMs}ms` } as CSSProperties}>
        <button
          type="button"
          disabled={disabled}
          aria-disabled={locked || undefined}
          aria-describedby={id}
          onPointerDown={(event) => event.button === 0 && start()}
          onPointerUp={stop}
          onPointerLeave={stop}
          onPointerCancel={stop}
          onContextMenu={(event) => phase === "holding" && event.preventDefault()}
          onKeyDown={(event) => {
            if (event.key !== "Enter" && event.key !== " ") return;
            event.preventDefault();
            if (!event.repeat) start();
          }}
          onKeyUp={(event) => (event.key === "Enter" || event.key === " ") && stop()}
          onBlur={stop}
          onClick={() => {
            // Screen readers and voice control can only click, so they confirm with a second one
            if (locked || Date.now() - lastInput.current < 700) return;
            if (phase === "armed") confirm();
            else setPhase("armed");
          }}
        >
          <span className="bora-hold__wind" aria-hidden="true">
            <svg viewBox="0 0 24 60" preserveAspectRatio="none"><path d="M0 0h10c10 10 10 20 0 30s-10 20 0 30H0Z" /></svg>
          </span>
          <span className="bora-hold__label">{phase === "done" ? doneLabel : children}</span>
        </button>
        <p id={id} role="status">{hint}</p>
      </div>
    </>
  );
}

const css = `
.bora-hold {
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
:where(.dark, [data-theme="dark"]) .bora-hold {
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
.bora-hold { --_fill: var(--_primary); --_on-fill: var(--_on-primary); display: inline-grid; justify-items: center; gap: 8px; max-width: 100%; color: var(--_ink); font-size: 13px; line-height: 18px; }
.bora-hold[data-tone="danger"] { --_fill: var(--bora-danger-fill, #c4281c); --_on-fill: #fff; }
.bora-hold button { position: relative; isolation: isolate; overflow: hidden; min-width: 200px; max-width: 100%; min-height: 52px; margin: 0; padding: 14px 28px; border: 0; border-radius: 22px 8px 22px 8px; background: var(--_surface); color: var(--_ink); box-shadow: var(--_shadow); font: inherit; font-size: 15px; font-weight: 550; letter-spacing: -0.01em; cursor: pointer; touch-action: manipulation; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; transition: transform 500ms var(--_ease), border-radius 700ms var(--_ease), box-shadow 300ms; }
.bora-hold button:focus-visible { outline: 2px solid var(--_focus); outline-offset: 3px; }
.bora-hold button:disabled { opacity: 0.5; cursor: not-allowed; }
.bora-hold[data-phase="holding"] button { transform: scale(0.97); border-radius: 26px; }
.bora-hold[data-phase="busy"] button, .bora-hold[data-phase="done"] button { border-radius: 26px; cursor: default; }
.bora-hold__wind { position: absolute; z-index: -1; inset: 0; width: calc(100% + 24px); background: linear-gradient(var(--_fill), var(--_fill)) 0 0 / calc(100% - 23px) 100% no-repeat; transform: translateX(calc(-100% - 2px)); transition: transform 480ms var(--_ease); }
.bora-hold__wind svg { position: absolute; top: 0; right: 0; width: 24px; height: 200%; fill: var(--_fill); }
.bora-hold[data-phase="holding"] .bora-hold__wind { transform: translateX(0); transition: transform var(--hold) linear; }
.bora-hold[data-phase="holding"] .bora-hold__wind svg { animation: bora-hold-wave 900ms linear infinite; }
.bora-hold[data-phase="busy"] .bora-hold__wind, .bora-hold[data-phase="done"] .bora-hold__wind { transform: none; }
.bora-hold__label { display: block; overflow-wrap: anywhere; transition: color 160ms; }
.bora-hold[data-phase="holding"] .bora-hold__label { color: var(--_on-fill); transition: color 1ms calc(var(--hold) * 0.5); }
.bora-hold[data-phase="busy"] .bora-hold__label, .bora-hold[data-phase="done"] .bora-hold__label { color: var(--_on-fill); }
.bora-hold[data-phase="busy"] .bora-hold__label { animation: bora-hold-breathe 1.2s ease-in-out infinite alternate; }
.bora-hold p { min-height: 18px; margin: 0; color: var(--_muted); text-align: center; }
.bora-hold[data-phase="failed"] p { color: var(--_danger); }
@keyframes bora-hold-wave { to { transform: translateY(-50%); } }
@keyframes bora-hold-breathe { to { opacity: 0.6; } }
@media (prefers-reduced-motion: reduce) {
  .bora-hold button { transition: none; transform: none !important; }
  .bora-hold__wind svg, .bora-hold .bora-hold__label { animation: none !important; }
}
`;
