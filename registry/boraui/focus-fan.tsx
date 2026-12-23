"use client";

import { useId, type ReactNode } from "react";

export type FocusFanProps = {
  label: string;
  /** A short set of non-interactive card faces, ideally three to five. */
  items: { id: string; label: string; face: ReactNode }[];
  value: string;
  onChange: (id: string) => void;
  className?: string;
};

/** The selected leaf comes forward. Native radios handle arrow keys and tab order. */
export function FocusFan({ label, items, value, onChange, className }: FocusFanProps) {
  const name = useId();
  const active = items.findIndex((item) => item.id === value);
  if (!items.length) return null;
  const center = (items.length - 1) / 2;
  return (
    <div className={className ? `bora-fan ${className}` : "bora-fan"} role="radiogroup" aria-label={label}>
      <style href="bora-fan" precedence="default">{css}</style>
      {items.map((item, i) => {
        const offset = (i - center) / Math.max(1, center);
        const distance = active === -1 ? 1 : Math.abs(i - active);
        return (
          <label key={item.id} style={{
            zIndex: items.length - distance,
            left: `${50 + offset * 31}%`,
            transform: `translate(-50%, ${distance ? Math.abs(offset) * 13 : -9}px) rotate(${distance ? offset * 13 : 0}deg) scale(${distance ? .92 : 1})`,
          }}>
            <input type="radio" name={name} value={item.id} checked={i === active} aria-label={item.label} onChange={() => onChange(item.id)} />
            <span aria-hidden="true">{item.face}</span>
          </label>
        );
      })}
    </div>
  );
}

const css = `
.bora-fan {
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
:where(.dark, [data-theme="dark"]) .bora-fan {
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
.bora-fan { width: min(100%,370px); position: relative; aspect-ratio: 2.25; min-height: 132px; isolation: isolate; container-type: inline-size; }
.bora-fan > label { position: absolute; top: 13%; width: 33%; aspect-ratio: .94; cursor: pointer; transform-origin: 50% 80%; }
.bora-fan input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; z-index: 1; }
.bora-fan > label > span { display: grid; place-items: center; width: 100%; height: 100%; border-radius: var(--_radius-card); box-shadow: var(--_shadow-float); background: var(--_surface); color: var(--_ink); }
.bora-fan input:focus-visible + span { outline: 2px solid var(--_focus); outline-offset: 4px; }
.bora-fan input:checked + span { box-shadow: var(--_shadow-float), 0 0 0 1.5px var(--_focus); }
@media (prefers-reduced-motion: no-preference) {
  .bora-fan > label { transition: transform 530ms cubic-bezier(.2,1.28,.34,1), left 460ms var(--_ease); }
  .bora-fan > label > span { transition: transform 360ms var(--_ease), box-shadow 300ms; }
  .bora-fan input:not(:checked):hover + span { transform: translateY(-6px); }
  .bora-fan input:active + span { transform: scale(.96); }
}
`;
