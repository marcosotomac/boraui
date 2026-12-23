"use client";

import { useId, type CSSProperties } from "react";

export type AutonomyLevel = {
  value: string;
  /** One or two words. */
  label: string;
  /** What changes for the person at this level. */
  description: string;
  /** What the agent does without asking. */
  alone?: string[];
  /** What it still asks about. */
  asks?: string[];
};

export type AutonomyDialProps = {
  /** From the least freedom to the most. Three to five work best. */
  levels: AutonomyLevel[];
  value: string;
  onChange: (value: string) => void;
  /** Question above the dial. */
  label?: string;
  disabled?: boolean;
  className?: string;
};

/** How far an agent may go on its own, with the consequences in view before you choose. */
export function AutonomyDial({ levels, value, onChange, label = "How much can it do alone?", disabled, className }: AutonomyDialProps) {
  const id = useId();
  const current = Math.max(0, levels.findIndex((level) => level.value === value));
  return (
    <>
      <style href="bora-autonomy-dial" precedence="default">
        {css}
      </style>
      <fieldset disabled={disabled} className={className ? `bora-dial ${className}` : "bora-dial"} style={{ "--count": levels.length, "--at": current } as CSSProperties}>
        <legend>{label}</legend>
        <div className="bora-dial__track">
          {levels.map((level, index) => (
            <label key={level.value}>
              <input type="radio" name={id} value={level.value} checked={index === current} onChange={() => onChange(level.value)} aria-describedby={`${id}-${index}`} />
              <svg viewBox="0 0 40 28" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                {Array.from({ length: Math.min(index + 1, 5) }, (_, line) => {
                  const y = 14 + (line - Math.min(index, 4) / 2) * 5.5;
                  const d = `M5 ${y}c5-4 10-4 15 0s10 4 15 0`;
                  return <g key={line}><path opacity="0.28" d={d} /><path className="bora-dial__gust" pathLength="1" style={{ animationDelay: `${line * -0.45}s` }} d={d} /></g>;
                })}
              </svg>
              <span>{level.label}</span>
            </label>
          ))}
        </div>
        {/* Every level keeps its place, so the card never changes height */}
        <div className="bora-dial__details">
          {levels.map((level, index) => (
            <div key={level.value} data-current={index === current || undefined}>
              <p id={`${id}-${index}`}>{level.description}</p>
              <dl>
                {level.alone && level.alone.length > 0 && <div><dt>On its own</dt><dd>{level.alone.join(", ")}</dd></div>}
                {level.asks && level.asks.length > 0 && <div><dt>Asks first</dt><dd>{level.asks.join(", ")}</dd></div>}
              </dl>
            </div>
          ))}
        </div>
      </fieldset>
    </>
  );
}

const css = `
.bora-dial {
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
:where(.dark, [data-theme="dark"]) .bora-dial {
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
.bora-dial { box-sizing: border-box; width: 100%; min-width: 0; margin: 0; padding: 18px; border: 0; border-radius: var(--_radius-card); background: var(--_surface); color: var(--_ink); box-shadow: var(--_shadow); font-size: 13px; line-height: 20px; }
.bora-dial legend { float: left; width: 100%; margin-bottom: 12px; padding: 0; font-size: 15px; font-weight: 500; letter-spacing: -0.01em; }
.bora-dial__track { position: relative; clear: both; display: grid; grid-template-columns: repeat(var(--count), minmax(0, 1fr)); padding: 3px; border-radius: 15px; background: var(--_subtle); }
.bora-dial__track::before { content: ""; position: absolute; inset-block: 3px; left: 3px; width: calc((100% - 6px) / var(--count)); border-radius: 12px; background: var(--_surface); box-shadow: 0 0 0 1px var(--_edge), 0 2px 6px rgb(0 0 0 / 0.08); transform: translateX(calc(var(--at) * 100%)); transition: transform 380ms var(--_ease); }
.bora-dial label { position: relative; display: grid; align-content: center; justify-items: center; gap: 2px; min-height: 72px; box-sizing: border-box; padding: 8px 4px; border-radius: 12px; color: var(--_muted); line-height: 16px; text-align: center; cursor: pointer; transition: color 240ms; }
.bora-dial label:has(:checked) { color: var(--_ink); }
.bora-dial label:has(:focus-visible) { outline: 2px solid var(--_focus); outline-offset: -1px; }
.bora-dial label span { min-width: 0; max-width: 100%; overflow-wrap: anywhere; font-weight: 500; }
.bora-dial input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: inherit; }
.bora-dial svg { width: 40px; height: 28px; }
.bora-dial label:has(:checked) .bora-dial__gust { stroke-dasharray: 0.6 0.4; animation: bora-dial-gust 2.2s linear infinite; }
.bora-dial__details { display: grid; margin-top: 14px; }
.bora-dial__details > div { grid-area: 1 / 1; min-width: 0; visibility: hidden; opacity: 0; transition: opacity 160ms, visibility 160ms; }
.bora-dial__details > div[data-current] { visibility: visible; opacity: 1; transition: opacity 280ms 100ms, visibility 0s; }
.bora-dial p { margin: 0; text-wrap: pretty; }
.bora-dial dl { display: grid; gap: 4px; margin: 10px 0 0; }
.bora-dial dl > div { display: grid; grid-template-columns: 76px minmax(0, 1fr); gap: 12px; }
.bora-dial dt { color: var(--_muted); }
.bora-dial dd { margin: 0; overflow-wrap: anywhere; }
.bora-dial:disabled { opacity: 0.6; }
.bora-dial:disabled label { cursor: not-allowed; }
.bora-dial:disabled path { animation: none !important; }
@keyframes bora-dial-gust { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@media (hover: hover) { .bora-dial:not(:disabled) label:hover { color: var(--_ink); } }
@media (forced-colors: active) { .bora-dial label:has(:checked) { outline: 2px solid Highlight; } }
@media (prefers-reduced-motion: reduce) { .bora-dial *, .bora-dial__track::before { transition: none !important; } .bora-dial label path { stroke-dasharray: none !important; animation: none !important; } }
`;
