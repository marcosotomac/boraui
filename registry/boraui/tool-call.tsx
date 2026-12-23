"use client";

import { useEffect, useId, useState, type ReactNode } from "react";
import { StatusIcon } from "./status-icon";

export type ToolCallStatus = "queued" | "running" | "success" | "error";

export type ToolCallProps = {
  /** What the tool does, in plain words: "Search the docs". */
  title: string;
  status: ToolCallStatus;
  /** Short detail beside the title: a path, a query, a result count. */
  summary?: ReactNode;
  /** Epoch ms. Shows a live timer while the call runs. */
  startedAt?: number;
  /** Final duration in ms, shown once the call ends. */
  durationMs?: number;
  /** Arguments sent. Strings are shown as is, anything else as JSON. */
  input?: unknown;
  output?: unknown;
  /** Why it failed. Stays visible even when the row is closed. */
  error?: string;
  /** Adds a Retry button when the call failed. */
  onRetry?: () => void;
  defaultOpen?: boolean;
  className?: string;
};

export function ToolCall({
  title,
  status,
  summary,
  startedAt,
  durationMs,
  input,
  output,
  error,
  onRetry,
  defaultOpen = false,
  className,
}: ToolCallProps) {
  const [open, setOpen] = useState(defaultOpen);
  const panelId = useId();
  const elapsed = useElapsed(status === "running" ? startedAt : undefined);
  const time = status === "running" ? elapsed : status === "queued" ? undefined : durationMs;
  const hasDetails = input !== undefined || output !== undefined;

  const row = (
    <>
      <StatusIcon status={status} label={null} />
      <span className="bora-tool__title">{title}</span>
      <span className="bora-tool__sr">, {STATUS_TEXT[status]}</span>
      {summary != null && <span className="bora-tool__summary">{summary}</span>}
      {/* Not announced: a timer read aloud every tick is noise */}
      {time !== undefined && (
        <span className="bora-tool__time" aria-hidden={status === "running" || undefined}>
          {formatDuration(time)}
        </span>
      )}
    </>
  );

  return (
    <>
      <style href="bora-tool-call" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-tool ${className}` : "bora-tool"} data-status={status}>
        {hasDetails ? (
          <button type="button" className="bora-tool__row" aria-expanded={open} aria-controls={panelId} onClick={() => setOpen(!open)}>
            {row}
            <svg className="bora-tool__chevron" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5.8 3.6c.3 2.4 1.8 3.6 4.6 4.4-2.8.8-4.3 2-4.6 4.4" />
            </svg>
          </button>
        ) : (
          <div className="bora-tool__row">{row}</div>
        )}

        {status === "error" && (error || onRetry) && (
          <div className="bora-tool__error">
            <span>{error ?? "The call failed."}</span>
            {onRetry && (
              <button type="button" className="bora-tool__action" onClick={onRetry} aria-label={`Retry ${title}`}>
                Retry
              </button>
            )}
          </div>
        )}

        {hasDetails && (
          <div className="bora-tool__panel" id={panelId} data-open={open || undefined} inert={!open}>
            <div className="bora-tool__clip">
              <div className="bora-tool__details">
                {input !== undefined && <Payload label="Input" value={input} />}
                {output !== undefined && <Payload label="Output" value={output} />}
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

const STATUS_TEXT: Record<ToolCallStatus, string> = {
  queued: "queued",
  running: "running",
  success: "done",
  error: "failed",
};

function Payload({ label, value }: { label: string; value: unknown }) {
  const text = toText(value);
  const [copy, setCopy] = useState<"idle" | "copied" | "failed">("idle");
  useEffect(() => {
    if (copy === "idle") return;
    const timer = setTimeout(() => setCopy("idle"), 1600);
    return () => clearTimeout(timer);
  }, [copy]);

  return (
    <div className="bora-tool__payload">
      <div className="bora-tool__bar">
        <span>{label}</span>
        <button
          type="button"
          className="bora-tool__action"
          aria-label={`Copy ${label.toLowerCase()}`}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(text);
              setCopy("copied");
            } catch {
              setCopy("failed");
            }
          }}
        >
          {copy === "copied" ? "Copied" : copy === "failed" ? "Copy failed" : "Copy"}
        </button>
        <span className="bora-tool__sr" role="status">
          {copy === "copied" ? `${label} copied` : copy === "failed" ? "Copy failed" : ""}
        </span>
      </div>
      {/* Focusable so long payloads scroll with the keyboard */}
      <pre tabIndex={0} aria-label={label} role="group">
        {text || "Empty"}
      </pre>
    </div>
  );
}

/** Undefined until mounted, so the server and the first client render match. */
function useElapsed(startedAt?: number) {
  const [now, setNow] = useState<number>();
  useEffect(() => {
    if (startedAt === undefined) return;
    const tick = () => setNow(Date.now());
    tick();
    const timer = setInterval(tick, 100);
    return () => clearInterval(timer);
  }, [startedAt]);
  return startedAt === undefined || now === undefined ? undefined : Math.max(0, now - startedAt);
}

function formatDuration(ms: number) {
  if (ms < 1000) return `${Math.round(ms)} ms`;
  if (ms < 59_950) return `${(ms / 1000).toFixed(1)} s`;
  const seconds = Math.round(ms / 1000);
  return `${Math.floor(seconds / 60)}m ${String(seconds % 60).padStart(2, "0")}s`;
}

function toText(value: unknown) {
  if (typeof value === "string") return value;
  try {
    return JSON.stringify(value, null, 2) ?? String(value);
  } catch {
    return String(value); // circular or BigInt
  }
}

const css = `
.bora-tool {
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
:where(.dark, [data-theme="dark"]) .bora-tool {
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
.bora-tool {
  box-sizing: border-box;
  width: 100%;
  overflow: hidden;
  border-radius: var(--_radius-card);
  background: var(--_surface);
  color: var(--_ink);
  box-shadow: var(--_shadow);
  font-size: 13px;
  line-height: 20px;
}
.bora-tool *, .bora-tool *::before { box-sizing: border-box; }
.bora-tool__row {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  min-height: 40px;
  margin: 0;
  padding: 8px 12px;
  border: 0;
  border-radius: var(--_radius-card);
  background: none;
  color: inherit;
  font: inherit;
  text-align: start;
}
button.bora-tool__row { cursor: pointer; transition: background-color 150ms; }
.bora-tool button:focus-visible, .bora-tool pre:focus-visible { outline: 2px solid var(--_focus); outline-offset: -2px; }
.bora-tool__title { flex: 0 1 auto; min-width: 0; overflow: hidden; font-weight: 500; text-overflow: ellipsis; white-space: nowrap; }
.bora-tool__title:not(:has(~ .bora-tool__summary)) { flex: 1; }
.bora-tool[data-status="queued"] .bora-tool__title { color: var(--_muted); }
.bora-tool__summary { flex: 1 1 0; min-width: 0; overflow: hidden; color: var(--_muted); text-overflow: ellipsis; white-space: nowrap; }
.bora-tool__time { flex: none; margin-inline-start: auto; color: var(--_muted); font-size: 12px; font-variant-numeric: tabular-nums; }
.bora-tool__chevron { flex: none; width: 16px; height: 16px; color: var(--_muted); transition: transform 220ms var(--_ease); }
.bora-tool__row[aria-expanded="true"] .bora-tool__chevron { transform: rotate(90deg); }
.bora-tool__error { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; padding: 0 12px 10px 36px; color: var(--_danger); overflow-wrap: anywhere; }
.bora-tool__panel { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 240ms var(--_ease); }
.bora-tool__panel[data-open] { grid-template-rows: 1fr; }
.bora-tool__clip { min-height: 0; overflow: hidden; }
.bora-tool__details { display: grid; gap: 8px; padding: 0 8px 8px; }
.bora-tool__payload { min-width: 0; overflow: hidden; border-radius: var(--_radius); background: var(--_subtle); }
.bora-tool__bar { display: flex; align-items: center; justify-content: space-between; padding: 4px 4px 0 10px; color: var(--_muted); font-size: 12px; }
.bora-tool__payload pre { max-height: 220px; margin: 0; padding: 4px 10px 10px; overflow: auto; border-radius: var(--_radius); color: var(--_ink); font: 12px/18px ui-monospace, "SF Mono", Menlo, Consolas, monospace; tab-size: 2; }
.bora-tool__action { flex: none; min-height: 24px; margin: 0; padding: 0 8px; border: 0; border-radius: 6px; background: none; color: var(--_ink); font: inherit; font-size: 12px; font-weight: 500; cursor: pointer; }
.bora-tool__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
@media (hover: hover) {
  button.bora-tool__row:hover { background: var(--_subtle); }
  .bora-tool__action:hover { background: color-mix(in srgb, var(--_ink) 8%, transparent); }
}
@media (pointer: coarse) {
  .bora-tool__row, .bora-tool__action { min-height: 44px; }
}
@media (prefers-reduced-motion: reduce) {
  .bora-tool__chevron, .bora-tool__panel { transition: none; }
}
`;
