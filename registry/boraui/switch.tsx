"use client";

import { useId, type ComponentPropsWithRef, type ReactNode } from "react";

export type SwitchProps = Omit<ComponentPropsWithRef<"input">, "type" | "role" | "size"> & {
  /** Name the setting, not the state: "Weekly summary". */
  label: string;
  /** What changes when it is on. */
  description?: ReactNode;
};

export function Switch({ label, description, className, ...rest }: SwitchProps) {
  const id = useId();
  return (
    <>
      <style href="bora-switch" precedence="default">
        {css}
      </style>
      <label className={className ? `bora-switch ${className}` : "bora-switch"}>
        <span className="bora-switch__text">
          <span id={`${id}-label`}>{label}</span>
          {description != null && <span id={`${id}-description`} className="bora-switch__description">{description}</span>}
        </span>
        <input {...rest} type="checkbox" role="switch" aria-labelledby={`${id}-label`} aria-describedby={description != null ? `${id}-description` : undefined} />
      </label>
    </>
  );
}

const css = `
.bora-switch {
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
:where(.dark, [data-theme="dark"]) .bora-switch {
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
.bora-switch { display: flex; align-items: flex-start; justify-content: space-between; gap: 24px; width: 100%; color: var(--_ink); font-size: 13px; line-height: 20px; cursor: pointer; }
.bora-switch__text { min-width: 0; font-weight: 500; }
.bora-switch__description { display: block; color: var(--_muted); font-weight: 400; text-wrap: pretty; }
.bora-switch input { position: relative; flex: none; width: 34px; height: 20px; margin: 0; border-radius: 10px; appearance: none; background: var(--_line); cursor: pointer; transition: background-color 180ms; }
.bora-switch input::before { content: ""; position: absolute; top: 2px; left: 2px; width: 16px; height: 16px; border-radius: 8px; background: #fff; box-shadow: 0 1px 2px rgb(0 0 0 / 0.25); transition: transform 220ms var(--_ease), width 160ms var(--_ease), background-color 180ms; }
.bora-switch input:checked { background: var(--_primary); }
.bora-switch input:checked::before { background: var(--_on-primary); transform: translateX(14px); }
.bora-switch input:active:not(:disabled)::before { width: 19px; }
.bora-switch input:checked:active:not(:disabled)::before { transform: translateX(11px); }
.bora-switch input:focus-visible { outline: 2px solid var(--_focus); outline-offset: 2px; }
.bora-switch:has(input:disabled), .bora-switch input:disabled { cursor: not-allowed; }
.bora-switch input:disabled { opacity: 0.45; }
.bora-switch input::after { content: ""; position: absolute; inset: -12px -5px; }
@media (forced-colors: active) { .bora-switch input { border: 1px solid; } .bora-switch input::before { background: ButtonText; } }
@media (prefers-reduced-motion: reduce) { .bora-switch input::before { transition: none; } }
`;
