"use client";

export type ContextMeterProps = {
  /** What fills the window. The four largest get a color, the rest becomes Other. */
  parts: { label: string; tokens: number }[];
  /** Size of the model's context window, in tokens. */
  limit: number;
  /** Adds a button, for example to compact the conversation. */
  action?: { label: string; onClick: () => void };
  className?: string;
};

export function ContextMeter({ parts, limit, action, className }: ContextMeterProps) {
  const sorted = parts.filter((part) => part.tokens > 0).sort((a, b) => b.tokens - a.tokens);
  const rest = sorted.slice(4).reduce((sum, part) => sum + part.tokens, 0);
  const shown = [...sorted.slice(0, 4).map((part, slot) => ({ ...part, slot: String(slot + 1) })), ...(rest ? [{ label: "Other", tokens: rest, slot: "other" }] : [])];
  const used = parts.reduce((sum, part) => sum + Math.max(0, part.tokens), 0);
  const percent = limit > 0 ? (used / limit) * 100 : 0;
  const scale = Math.max(used, limit, 1);
  const notice = percent >= 100 ? "The context is full. Older messages may be left out." : percent >= 80 ? "The context is almost full." : "";

  return (
    <>
      <style href="bora-context-meter" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-context ${className}` : "bora-context"}>
        <div className="bora-context__header">
          <span>Context</span>
          <span className="bora-context__number">
            {compact(used)} of {compact(limit)} tokens
          </span>
        </div>
        <div className="bora-context__bar" role="meter" aria-label="Context used" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(100, Math.round(percent))} aria-valuetext={`${Math.round(percent)}%, ${compact(used)} of ${compact(limit)} tokens`}>
          {shown.map((part) => (
            <i key={part.label} data-slot={part.slot} title={`${part.label}: ${compact(part.tokens)}`} style={{ width: `${(part.tokens / scale) * 100}%` }} />
          ))}
        </div>
        <ul>
          {shown.map((part) => (
            <li key={part.label}>
              <i data-slot={part.slot} aria-hidden="true" />
              <span>{part.label}</span>
              <span className="bora-context__number">{compact(part.tokens)}</span>
            </li>
          ))}
        </ul>
        {(notice || action) && (
          <div className="bora-context__footer">
            <span role="status">{notice}</span>
            {action && <button type="button" onClick={action.onClick}>{action.label}</button>}
          </div>
        )}
      </div>
    </>
  );
}

const compact = (value: number) => new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(value);

const css = `
.bora-context {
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
:where(.dark, [data-theme="dark"]) .bora-context {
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
.bora-context { --_s1: #257de0; --_s2: #f47230; --_s3: #00b894; --_s4: #f2a600; box-sizing: border-box; width: 100%; padding: 12px 14px; border-radius: var(--_radius-card); background: var(--_surface); color: var(--_ink); box-shadow: var(--_shadow); font-size: 13px; line-height: 20px; }
:where(.dark, [data-theme="dark"]) .bora-context { --_s1: #338ced; --_s2: #e76624; --_s3: #00a888; --_s4: #d28e05; }
.bora-context__header { display: flex; justify-content: space-between; gap: 12px; font-weight: 550; }
.bora-context__number { color: var(--_muted); font-weight: 400; font-variant-numeric: tabular-nums; }
.bora-context__bar { display: flex; gap: 2px; height: 8px; margin: 10px 0; overflow: hidden; border-radius: 4px; background: var(--_subtle); }
.bora-context__bar i { flex: none; min-width: 2px; box-shadow: 2px 0 var(--_surface); transition: width 300ms var(--_ease); }
.bora-context [data-slot="1"] { background: var(--_s1); }
.bora-context [data-slot="2"] { background: var(--_s2); }
.bora-context [data-slot="3"] { background: var(--_s3); }
.bora-context [data-slot="4"] { background: var(--_s4); }
.bora-context [data-slot="other"] { background: #8b8b94; }
.bora-context ul { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 2px 20px; margin: 0; padding: 0; list-style: none; }
.bora-context li { display: flex; align-items: center; gap: 8px; min-width: 0; }
.bora-context li i { flex: none; width: 10px; height: 10px; border-radius: 3px; }
.bora-context li span:nth-child(2) { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bora-context__footer { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 8px; color: var(--_warning); }
.bora-context button { flex: none; min-height: 28px; margin: 0 -8px 0 auto; padding: 0 8px; border: 0; border-radius: var(--_radius); background: none; color: var(--_ink); font: inherit; font-weight: 500; cursor: pointer; }
.bora-context button:focus-visible { outline: 2px solid var(--_focus); }
@media (hover: hover) { .bora-context button:hover { background: var(--_subtle); } }
@media (pointer: coarse) { .bora-context button { min-height: 44px; } }
@media (prefers-reduced-motion: reduce) { .bora-context__bar i { transition: none; } }
`;
