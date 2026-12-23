"use client";

import { useEffect, useId, useState, type ComponentPropsWithRef, type ReactNode } from "react";

export type TextFieldProps = Omit<ComponentPropsWithRef<"input">, "prefix"> & {
  label: string;
  /** Help that people need before typing. */
  hint?: ReactNode;
  /** How to fix it: "Enter an email like name@example.com". */
  error?: string;
  /** Inside the field, before the text: a currency, an icon. */
  prefix?: ReactNode;
  /** Inside the field, after the text: a unit, a small button. */
  suffix?: ReactNode;
};

export function TextField({ label, hint, error, prefix, suffix, id, className, ...rest }: TextFieldProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  // Keeps the words in place while the message folds away
  const [lastError, setLastError] = useState(error);
  useEffect(() => {
    if (error) setLastError(error);
  }, [error]);
  const describedBy = [rest["aria-describedby"], hint != null && `${fieldId}-hint`, error && `${fieldId}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <>
      <style href="bora-text-field" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-field ${className}` : "bora-field"} data-invalid={error ? true : undefined}>
        <label htmlFor={fieldId}>{label}</label>
        <div className="bora-field__box">
          {prefix != null && <span className="bora-field__affix">{prefix}</span>}
          <input {...rest} id={fieldId} aria-invalid={error ? true : rest["aria-invalid"]} aria-describedby={describedBy} />
          {suffix != null && <span className="bora-field__affix">{suffix}</span>}
        </div>
        {hint != null && <div id={`${fieldId}-hint`} className="bora-field__hint">{hint}</div>}
        <div className="bora-field__fold" data-open={error ? true : undefined} aria-live="polite">
          <div id={`${fieldId}-error`} className="bora-field__error">{error ?? <span aria-hidden="true">{lastError}</span>}</div>
        </div>
      </div>
    </>
  );
}

const css = `
.bora-field {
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
:where(.dark, [data-theme="dark"]) .bora-field {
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
.bora-field { width: 100%; min-width: 0; color: var(--_ink); font-size: 13px; line-height: 20px; }
.bora-field label { display: block; width: fit-content; margin-bottom: 6px; font-weight: 500; }
.bora-field__box { box-sizing: border-box; display: flex; align-items: center; gap: 8px; height: 36px; padding: 0 12px; border-radius: 10px; background: var(--_surface); box-shadow: 0 0 0 1px var(--_line), 0 1px 2px rgb(0 0 0 / 0.04); cursor: text; transition: box-shadow 150ms; }
.bora-field__box:has(input:focus-visible) { box-shadow: 0 0 0 2px var(--_focus); }
.bora-field[data-invalid] .bora-field__box { box-shadow: 0 0 0 1.5px var(--_danger); }
.bora-field[data-invalid] .bora-field__box:has(input:focus-visible) { box-shadow: 0 0 0 2px var(--_danger), 0 0 0 5px color-mix(in srgb, var(--_danger) 18%, transparent); }
.bora-field__box:has(input:disabled) { background: var(--_subtle); color: var(--_muted); cursor: not-allowed; }
.bora-field input { flex: 1; align-self: stretch; min-width: 0; margin: 0; padding: 0; border: 0; outline: 0; background: none; color: inherit; font: inherit; font-size: 14px; }
.bora-field input:disabled { cursor: not-allowed; }
.bora-field input::placeholder { color: var(--_muted); opacity: 1; }
.bora-field__affix { display: inline-flex; flex: none; align-items: center; color: var(--_muted); }
.bora-field__hint { margin-top: 6px; color: var(--_muted); }
.bora-field__fold { display: grid; grid-template-rows: 0fr; opacity: 0; transition: grid-template-rows 220ms var(--_ease), opacity 160ms; }
.bora-field__fold[data-open] { grid-template-rows: 1fr; opacity: 1; }
.bora-field__error { min-height: 0; overflow: hidden; color: var(--_danger); }
.bora-field__error::before { content: ""; display: block; height: 6px; }
@media (pointer: coarse) { .bora-field__box { height: 44px; } .bora-field input { font-size: 16px; } }
@media (prefers-reduced-motion: reduce) { .bora-field__fold { transition: opacity 160ms; } }
`;
