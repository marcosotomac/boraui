"use client";

import { useId } from "react";

export type SegmentedControlProps<Value extends string = string> = {
  /** Accessible name of the group. */
  label: string;
  /** Two to five short options. Use a menu for more. */
  options: { value: Value; label: string }[];
  value: Value;
  onChange: (value: Value) => void;
  className?: string;
};

export function SegmentedControl<Value extends string>({ label, options, value, onChange, className }: SegmentedControlProps<Value>) {
  const name = useId();
  const index = options.findIndex((option) => option.value === value);
  return (
    <>
      <style href="bora-segmented-control" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-segmented ${className}` : "bora-segmented"} role="radiogroup" aria-label={label} style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
        {index >= 0 && <span className="bora-segmented__pill" aria-hidden="true" style={{ width: `calc((100% - 4px) / ${options.length})`, transform: `translateX(${index * 100}%)` }} />}
        {options.map((option) => (
          <label key={option.value}>
            <input type="radio" name={name} value={option.value} checked={option.value === value} onChange={() => onChange(option.value)} />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </>
  );
}

const css = `
.bora-segmented {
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
:where(.dark, [data-theme="dark"]) .bora-segmented {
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
.bora-segmented { position: relative; display: inline-grid; box-sizing: border-box; max-width: 100%; padding: 2px; border-radius: 10px; background: var(--_subtle); color: var(--_muted); font-size: 13px; font-weight: 500; }
.bora-segmented__pill { position: absolute; inset-block: 2px; left: 2px; border-radius: 8px; background: var(--_surface); box-shadow: 0 0 0 1px var(--_edge), 0 1px 2px rgb(0 0 0 / 0.08); transition: transform 260ms var(--_ease); }
.bora-segmented label { position: relative; display: grid; place-items: center; min-width: 0; height: 28px; padding: 0 12px; border-radius: 8px; cursor: pointer; transition: color 150ms; }
.bora-segmented label > span { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bora-segmented input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
.bora-segmented label:has(:checked) { color: var(--_ink); }
.bora-segmented label:has(:focus-visible) { outline: 2px solid var(--_focus); }
@media (hover: hover) { .bora-segmented label:hover { color: var(--_ink); } }
@media (pointer: coarse) { .bora-segmented label { height: 40px; } }
@media (forced-colors: active) { .bora-segmented label:has(:checked) { outline: 2px solid Highlight; } }
@media (prefers-reduced-motion: reduce) { .bora-segmented__pill, .bora-segmented label { transition: none; } }
`;
