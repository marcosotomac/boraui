"use client";

import type { ReactNode } from "react";

export type EmptyStateProps = {
  /** What is missing, in plain words: "No invoices yet". */
  title: string;
  /** What will show up here, or how to get results. */
  description?: ReactNode;
  /** One clear next step. */
  action?: ReactNode;
  /** A line icon, optional. */
  icon?: ReactNode;
  className?: string;
};

export function EmptyState({ title, description, action, icon, className }: EmptyStateProps) {
  return (
    <>
      <style href="bora-empty-state" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-empty ${className}` : "bora-empty"}>
        {icon && <span className="bora-empty__icon" aria-hidden="true">{icon}</span>}
        <p className="bora-empty__title">{title}</p>
        {description != null && <p>{description}</p>}
        {action && <div className="bora-empty__action">{action}</div>}
      </div>
    </>
  );
}

const css = `
.bora-empty {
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
:where(.dark, [data-theme="dark"]) .bora-empty {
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
.bora-empty { box-sizing: border-box; display: grid; justify-items: center; width: 100%; padding: 40px 24px; color: var(--_muted); font-size: 13px; line-height: 20px; text-align: center; }
.bora-empty p { max-width: 36ch; margin: 0; text-wrap: balance; }
.bora-empty .bora-empty__title { margin-bottom: 2px; color: var(--_ink); font-size: 14px; font-weight: 550; }
.bora-empty__icon svg { width: 24px; height: 24px; margin-bottom: 8px; }
.bora-empty__action { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-top: 14px; }
`;
