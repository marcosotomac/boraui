"use client";

export type Status = "queued" | "running" | "waiting" | "success" | "error" | "skipped";

export type StatusIconProps = {
  /** waiting means a person has to act. */
  status: Status;
  /** Read by screen readers. Pass null when the text beside it already says it. */
  label?: string | null;
  className?: string;
};

export function StatusIcon({ status, label = STATUS_LABEL[status], className }: StatusIconProps) {
  return (
    <>
      <style href="bora-status-icon" precedence="default">
        {css}
      </style>
      <span className={className ? `bora-status ${className}` : "bora-status"} data-status={status} role={label ? "img" : undefined} aria-label={label ?? undefined} aria-hidden={label ? undefined : true}>
        <svg key={status} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          {status === "queued" && <path strokeDasharray="1.6 2.9" d="M7.5 2H13a1 1 0 0 1 1 1v5.5A5.5 5.5 0 0 1 8.5 14H3a1 1 0 0 1-1-1V7.5A5.5 5.5 0 0 1 7.5 2Z" />}
          {status === "running" && (
            <>
              <path opacity="0.28" d={WIND.join("")} />
              {WIND.map((d) => <path key={d} className="bora-status__gust" pathLength="1" d={d} />)}
            </>
          )}
          {status === "waiting" && <path d="M7.5 2H13a1 1 0 0 1 1 1v5.5A5.5 5.5 0 0 1 8.5 14H3a1 1 0 0 1-1-1V7.5A5.5 5.5 0 0 1 7.5 2ZM6.3 6v4M9.7 6v4" />}
          {status === "success" && <path d="M3 8.6c1.9.3 2.9 1.5 3.5 3.4C7.6 7.9 9.7 5.2 13 3.8" />}
          {status === "error" && <path d="M7.5 2H13a1 1 0 0 1 1 1v5.5A5.5 5.5 0 0 1 8.5 14H3a1 1 0 0 1-1-1V7.5A5.5 5.5 0 0 1 7.5 2ZM8 5v3.4M8 11h.01" />}
          {status === "skipped" && <path d="M3.5 8c1.5-1.2 3 1.2 4.5 0s3 1.2 4.5 0" />}
        </svg>
      </span>
    </>
  );
}

const WIND = [3.75, 8, 12.25].map((y) => `M1.75 ${y}c2.1-2 4.2-2 6.25 0s4.15 2 6.25 0`);

const STATUS_LABEL: Record<Status, string> = {
  queued: "Queued",
  running: "Running",
  waiting: "Waiting for you",
  success: "Done",
  error: "Failed",
  skipped: "Skipped",
};

const css = `
.bora-status {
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
:where(.dark, [data-theme="dark"]) .bora-status {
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
.bora-status { display: inline-flex; flex: none; width: 16px; height: 16px; color: var(--_muted); }
.bora-status svg { width: 100%; height: 100%; animation: bora-status-in 200ms var(--_ease); }
.bora-status[data-status="running"] { color: var(--_ink); }
.bora-status__gust { stroke-dasharray: 0.55 0.45; animation: bora-status-gust 1.5s linear infinite; }
.bora-status__gust:nth-child(3) { animation-delay: -1.1s; }
.bora-status__gust:nth-child(4) { animation-delay: -0.5s; }
.bora-status[data-status="success"] { color: var(--_success); }
.bora-status[data-status="error"] { color: var(--_danger); }
.bora-status[data-status="waiting"] { color: var(--_warning); }
@keyframes bora-status-in { from { opacity: 0; transform: scale(0.8); } }
@keyframes bora-status-gust { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@media (prefers-reduced-motion: reduce) {
  .bora-status svg { animation: none; }
  .bora-status__gust { stroke-dasharray: none; animation: none; }
}
`;
