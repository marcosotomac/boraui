"use client";

import type { ComponentPropsWithRef, ReactNode } from "react";

export type ButtonProps = ComponentPropsWithRef<"button"> & {
  /** One primary per view. Use danger only for actions that destroy something. */
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  /** Shows moving gusts, ignores clicks and keeps both width and focus. */
  loading?: boolean;
  /** Icon before the label. An icon-only button also needs an aria-label. */
  icon?: ReactNode;
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  icon,
  children,
  className,
  type = "button",
  onClick,
  ...rest
}: ButtonProps) {
  const iconOnly = Boolean(icon) && (children == null || children === "");
  return (
    <>
      <style href="bora-button" precedence="default">
        {css}
      </style>
      <button
        {...rest}
        type={type}
        className={className ? `bora-button ${className}` : "bora-button"}
        data-variant={variant}
        data-size={size}
        data-icon-only={iconOnly || undefined}
        aria-busy={loading || undefined}
        // aria-disabled instead of disabled: a disabled button would drop keyboard focus
        aria-disabled={loading || rest["aria-disabled"]}
        onClick={(event) => {
          if (loading) {
            event.preventDefault(); // also stops a submit button
            return;
          }
          onClick?.(event);
        }}
      >
        <span className="bora-button__content">
          {icon && (
            <span className="bora-button__icon" aria-hidden="true">
              {icon}
            </span>
          )}
          {!iconOnly && <span className="bora-button__label">{children}</span>}
        </span>
        {loading && (
          <svg className="bora-button__spinner" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
            <path opacity="0.3" d={WIND.join("")} />
            {WIND.map((d) => <path key={d} className="bora-button__gust" pathLength="1" d={d} />)}
          </svg>
        )}
      </button>
    </>
  );
}

const WIND = [3.75, 8, 12.25].map((y) => `M1.75 ${y}c2.1-2 4.2-2 6.25 0s4.15 2 6.25 0`);

const css = `
.bora-button {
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
:where(.dark, [data-theme="dark"]) .bora-button {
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
.bora-button {
  position: relative;
  display: inline-grid;
  place-items: center;
  box-sizing: border-box;
  max-width: 100%;
  height: 32px;
  margin: 0;
  padding: 0 12px;
  border: 0;
  border-radius: var(--_radius);
  background: var(--_primary);
  color: var(--_on-primary);
  font-family: inherit;
  font-size: 13px;
  font-weight: 500;
  line-height: 20px;
  letter-spacing: -0.005em;
  cursor: pointer;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
  transition: background-color 150ms, box-shadow 150ms, transform 120ms var(--_ease);
}
.bora-button[data-size="sm"] { height: 28px; padding: 0 10px; font-size: 12px; }
.bora-button[data-size="lg"] { height: 40px; padding: 0 16px; font-size: 14px; }
.bora-button[data-icon-only] { width: 32px; padding: 0; }
.bora-button[data-icon-only][data-size="sm"] { width: 28px; }
.bora-button[data-icon-only][data-size="lg"] { width: 40px; }
.bora-button[data-variant="secondary"] {
  background: var(--_surface);
  color: var(--_ink);
  box-shadow: var(--_shadow);
}
.bora-button[data-variant="ghost"] { background: transparent; color: var(--_ink); }
.bora-button[data-variant="danger"] { background: var(--bora-danger-fill, #b42318); color: #fff; }
.bora-button:focus-visible { outline: 2px solid var(--_focus); outline-offset: 2px; }
.bora-button:active:not(:disabled, [aria-disabled="true"]) { transform: scale(0.98); }
.bora-button:disabled { opacity: 0.45; cursor: not-allowed; }
.bora-button[aria-busy="true"] { cursor: progress; }
@media (hover: hover) {
  .bora-button:hover:not(:disabled, [aria-disabled="true"]) { background: color-mix(in srgb, var(--_primary) 86%, var(--_surface)); }
  .bora-button[data-variant="secondary"]:hover:not(:disabled, [aria-disabled="true"]),
  .bora-button[data-variant="ghost"]:hover:not(:disabled, [aria-disabled="true"]) { background: var(--_subtle); }
  .bora-button[data-variant="danger"]:hover:not(:disabled, [aria-disabled="true"]) { background: color-mix(in srgb, var(--bora-danger-fill, #b42318) 88%, #000); }
}
@media (pointer: coarse) {
  .bora-button::after { content: ""; position: absolute; inset: 50% 0 auto; height: 44px; translate: 0 -50%; }
}
.bora-button__content { display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-width: 0; max-width: 100%; transition: opacity 150ms; }
.bora-button[aria-busy="true"] .bora-button__content { opacity: 0; }
.bora-button__label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bora-button__icon { display: inline-flex; flex: none; }
.bora-button__icon svg { width: 16px; height: 16px; }
.bora-button__spinner { position: absolute; width: 16px; height: 16px; }
.bora-button__gust { stroke-dasharray: 0.55 0.45; animation: bora-button-gust 1.4s linear infinite; }
.bora-button__gust:nth-child(3) { animation-delay: -1s; }
.bora-button__gust:nth-child(4) { animation-delay: -0.45s; }
@keyframes bora-button-gust { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@media (prefers-reduced-motion: reduce) {
  .bora-button { transition: none; }
  .bora-button:active { transform: none !important; }
  .bora-button__gust { stroke-dasharray: none; animation: none; }
}
`;
