"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";

export type DialogProps = {
  open: boolean;
  /** Called by Escape, the close button and a click outside. */
  onClose: () => void;
  title: string;
  description?: ReactNode;
  children?: ReactNode;
  /** Buttons. Put the main action last. */
  footer?: ReactNode;
  /** Ignores clicks outside and hides the close button. Use it when closing would lose work. */
  strict?: boolean;
  className?: string;
};

export function Dialog({ open, onClose, title, description, children, footer, strict = false, className }: DialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const pressedOutside = useRef(false);
  const id = useId();
  // showModal traps focus, makes the page inert and gives focus back on close
  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  return (
    <>
      <style href="bora-dialog" precedence="default">
        {css}
      </style>
      <dialog
        ref={dialog}
        className={className ? `bora-dialog ${className}` : "bora-dialog"}
        aria-labelledby={`${id}-title`}
        aria-describedby={description != null ? `${id}-description` : undefined}
        onCancel={(event) => {
          if (event.target !== event.currentTarget) return; // a file input inside also fires cancel
          event.preventDefault();
          onClose();
        }}
        onClose={(event) => event.target === event.currentTarget && open && !event.currentTarget.open && onClose()}
        // Both ends of the click: selecting text and letting go outside must not close it
        onPointerDown={(event) => { pressedOutside.current = event.target === event.currentTarget; }}
        onClick={(event) => {
          if (!strict && pressedOutside.current && event.target === event.currentTarget) onClose();
        }}
      >
        <div className="bora-dialog__panel">
          <h2 id={`${id}-title`}>{title}</h2>
          {description != null && <div id={`${id}-description`} className="bora-dialog__description">{description}</div>}
          {children != null && <div className="bora-dialog__body">{children}</div>}
          {footer && <div className="bora-dialog__footer">{footer}</div>}
          {!strict && (
            <button type="button" className="bora-dialog__close" aria-label="Close" onClick={onClose}>
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="M4.4 3.8c.3 3.7 3.9 4.7 7.2 8.4M11.6 3.8c-.6 1.7-1.5 2.7-2.6 3.5M4.4 12.2c.4-1.3 1.1-2.2 2-2.9" /></svg>
            </button>
          )}
        </div>
      </dialog>
    </>
  );
}

const css = `
.bora-dialog {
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
:where(.dark, [data-theme="dark"]) .bora-dialog {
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
.bora-dialog { width: min(440px, 100vw - 32px); max-width: none; max-height: min(720px, 100dvh - 32px); margin: auto; padding: 0; overflow: auto; border: 0; border-radius: 18px; background: var(--_surface); color: var(--_ink); box-shadow: var(--_shadow-float); font-size: 14px; line-height: 21px; overscroll-behavior: contain; opacity: 0; transform: translateY(6px) scale(0.98); transition: opacity 160ms, transform 220ms var(--_ease), overlay 220ms allow-discrete, display 220ms allow-discrete; }
.bora-dialog[open] { opacity: 1; transform: none; }
.bora-dialog::backdrop { background: rgb(0 0 0 / 0); transition: background-color 200ms, overlay 220ms allow-discrete, display 220ms allow-discrete; }
.bora-dialog[open]::backdrop { background: rgb(0 0 0 / 0.4); }
@starting-style {
  .bora-dialog[open] { opacity: 0; transform: translateY(6px) scale(0.98); }
  .bora-dialog[open]::backdrop { background: rgb(0 0 0 / 0); }
}
html:has(.bora-dialog[open]) { overflow: hidden; }
.bora-dialog__panel { position: relative; padding: 20px; }
.bora-dialog h2 { margin: 0; padding-inline-end: 36px; font-size: 16px; font-weight: 550; line-height: 24px; letter-spacing: -0.015em; }
.bora-dialog__description { margin-top: 4px; color: var(--_muted); text-wrap: pretty; }
.bora-dialog__body { margin-top: 16px; }
.bora-dialog__footer { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 8px; margin-top: 24px; }
.bora-dialog__close { position: absolute; top: 14px; right: 14px; display: grid; place-items: center; width: 32px; height: 32px; margin: 0; padding: 0; border: 0; border-radius: var(--_radius); background: none; color: var(--_muted); cursor: pointer; }
.bora-dialog__close svg { width: 16px; height: 16px; }
.bora-dialog__close:focus-visible { outline: 2px solid var(--_focus); }
@media (hover: hover) { .bora-dialog__close:hover { background: var(--_subtle); color: var(--_ink); } }
@media (pointer: coarse) { .bora-dialog__close { top: 8px; right: 8px; width: 44px; height: 44px; } }
@media (prefers-reduced-motion: reduce) { .bora-dialog { transform: none !important; } }
`;
