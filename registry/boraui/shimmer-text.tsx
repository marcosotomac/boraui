"use client";

export type ShimmerTextProps = {
  /** Say what is happening: "Reading 12 files". */
  children: string;
  /** Turn it off when the work ends. The text stays. */
  active?: boolean;
  className?: string;
};

export function ShimmerText({ children, active = true, className }: ShimmerTextProps) {
  return (
    <>
      <style href="bora-shimmer-text" precedence="default">
        {css}
      </style>
      <span className={className ? `bora-shimmer ${className}` : "bora-shimmer"} data-active={active || undefined} data-text={children}>
        {children}
      </span>
    </>
  );
}

const css = `
.bora-shimmer {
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
:where(.dark, [data-theme="dark"]) .bora-shimmer {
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
/* The real text stays readable at all times. The light is a masked copy on top. */
.bora-shimmer { position: relative; display: inline-block; max-width: 100%; color: var(--_muted); }
.bora-shimmer::after {
  content: attr(data-text) / "";
  position: absolute;
  inset: 0;
  color: var(--_ink);
  opacity: 0;
  pointer-events: none;
  -webkit-mask: linear-gradient(100deg, transparent 35%, #000 50%, transparent 65%) 100% 0 / 300% 100%;
  mask: linear-gradient(100deg, transparent 35%, #000 50%, transparent 65%) 100% 0 / 300% 100%;
  transition: opacity 200ms;
}
.bora-shimmer[data-active]::after { opacity: 1; animation: bora-shimmer 2s linear infinite; }
@keyframes bora-shimmer { to { -webkit-mask-position: 0 0; mask-position: 0 0; } }
@media (prefers-reduced-motion: reduce) {
  .bora-shimmer::after { display: none; }
}
`;
