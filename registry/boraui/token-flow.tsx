"use client";

import { AgentIcon } from "./agent-icon";

export type TokenFlowProps = {
  /** Fresh prompt tokens sent to the model. */
  input: number;
  /** Tokens served from prompt cache. */
  cached?: number;
  /** Hidden reasoning tokens used before answering. */
  reasoning?: number;
  /** Visible answer or tool-call tokens emitted. */
  output: number;
  /** Output generation speed in tokens per second. */
  tokensPerSec?: number;
  /** Time to first token, in milliseconds. */
  ttftMs?: number;
  /** Estimated cost of the call, in currency units. */
  cost?: number;
  /** ISO currency code. Defaults to USD. */
  currency?: string;
  /** Shows living wind packets flowing through the conduit while tokens arrive. */
  streaming?: boolean;
  /** Heading label. Defaults to "Token flow". */
  label?: string;
  className?: string;
};

/** Architectural token conduit showing prompt, cached, reasoning and output flow with live throughput. */
export function TokenFlow({
  input,
  cached = 0,
  reasoning = 0,
  output,
  tokensPerSec,
  ttftMs,
  cost,
  currency = "USD",
  streaming = false,
  label = "Token flow",
  className,
}: TokenFlowProps) {
  const safe = {
    input: Math.max(0, input),
    cached: Math.max(0, cached),
    reasoning: Math.max(0, reasoning),
    output: Math.max(0, output),
  };
  const segments = [
    { key: "input", label: "Input", tokens: safe.input },
    { key: "cached", label: "Cached", tokens: safe.cached },
    { key: "reasoning", label: "Reasoning", tokens: safe.reasoning },
    { key: "output", label: "Output", tokens: safe.output },
  ].filter((segment) => segment.tokens > 0);

  const total = safe.input + safe.cached + safe.reasoning + safe.output;
  const promptTotal = safe.input + safe.cached;
  const cacheRate = promptTotal > 0 && safe.cached > 0 ? Math.round((safe.cached / promptTotal) * 100) : null;
  const money = cost !== undefined ? new Intl.NumberFormat("en-US", { style: "currency", currency, minimumFractionDigits: 3, maximumFractionDigits: 4 }).format(cost) : null;

  const weight = (n: number) => (total > 0 && n > 0 ? 2.2 + Math.min(8.5, (n / total) * 14) : 1.5);

  return (
    <>
      <style href="bora-token-flow" precedence="default">
        {css}
      </style>
      <div role="group" className={className ? `bora-tokens ${className}` : "bora-tokens"} data-streaming={streaming || undefined} aria-label={label}>
        <div className="bora-tokens__head">
          <span className="bora-tokens__title">
            <AgentIcon name={streaming ? "stream" : "tokens"} size={16} />
            <span>{label}</span>
          </span>
          <span className="bora-tokens__total">{compact(total)} total</span>
        </div>

        {/* Architectural flow conduit: left (prompt + cache) -> core -> right (reasoning + output) */}
        <svg className="bora-tokens__conduit" viewBox="0 0 320 68" fill="none" aria-hidden="true">
          <path d="M12 18 C72 18 96 34 152 34" className="bora-tokens__ribbon" data-part="input" data-empty={safe.input === 0 || undefined} strokeWidth={weight(safe.input)} />
          <path d="M12 50 C72 50 96 34 152 34" className="bora-tokens__ribbon" data-part="cached" data-empty={safe.cached === 0 || undefined} strokeWidth={weight(safe.cached)} />
          <path d="M168 34 C224 34 248 18 308 18" className="bora-tokens__ribbon" data-part="reasoning" data-empty={safe.reasoning === 0 || undefined} strokeWidth={weight(safe.reasoning)} />
          <path d="M168 34 C224 34 248 50 308 50" className="bora-tokens__ribbon" data-part="output" data-empty={safe.output === 0 || undefined} strokeWidth={weight(safe.output)} />

          {streaming && (
            <>
              <path d="M12 18 C72 18 96 34 152 34 C224 34 248 50 308 50" pathLength="100" className="bora-tokens__pulse" />
              {safe.reasoning > 0 && (
                <path d="M12 50 C72 50 96 34 152 34 C224 34 248 18 308 18" pathLength="100" className="bora-tokens__pulse bora-tokens__pulse--alt" />
              )}
            </>
          )}

          {/* Soft sail-core hub */}
          <rect x="148" y="22" width="24" height="24" rx="8" className="bora-tokens__core" />
          <path d="M155 34c2.5-2.6 5.5 2.6 8 0" className="bora-tokens__core-gust" />
        </svg>

        <div className="bora-tokens__bar" aria-hidden="true">
          {total > 0 ? (
            segments.map((segment) => (
              <i key={segment.key} data-part={segment.key} title={`${segment.label}: ${exact(segment.tokens)}`} style={{ width: `${(segment.tokens / total) * 100}%` }} />
            ))
          ) : (
            <i data-part="empty" style={{ width: "100%" }} />
          )}
        </div>

        <ul className="bora-tokens__legend">
          {segments.length === 0 ? (
            <li className="bora-tokens__none">No tokens recorded yet.</li>
          ) : (
            segments.map((segment) => (
              <li key={segment.key}>
                <i data-part={segment.key} aria-hidden="true" />
                <span>{segment.label}</span>
                <strong>{compact(segment.tokens)}</strong>
              </li>
            ))
          )}
        </ul>

        {(tokensPerSec !== undefined || ttftMs !== undefined || cacheRate !== null || money !== null) && (
          <dl className="bora-tokens__metrics">
            {tokensPerSec !== undefined && (
              <div>
                <dt>Speed</dt>
                <dd>{Math.round(tokensPerSec)} tok/s</dd>
              </div>
            )}
            {ttftMs !== undefined && (
              <div>
                <dt>First token</dt>
                <dd>{ttftMs < 1000 ? `${Math.round(ttftMs)} ms` : `${(ttftMs / 1000).toFixed(2)} s`}</dd>
              </div>
            )}
            {cacheRate !== null && (
              <div>
                <dt>Cache hit</dt>
                <dd>{cacheRate}%</dd>
              </div>
            )}
            {money !== null && (
              <div>
                <dt>Cost</dt>
                <dd>{money}</dd>
              </div>
            )}
          </dl>
        )}
      </div>
    </>
  );
}

const compact = (value: number) => new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(value);
const exact = (value: number) => new Intl.NumberFormat("en-US").format(value);

const css = `
.bora-tokens {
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
:where(.dark, [data-theme="dark"]) .bora-tokens {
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
.bora-tokens { --_c-input: var(--_chart); --_c-cached: var(--_success); --_c-reasoning: #7c5fd3; --_c-output: var(--_primary); box-sizing: border-box; width: 100%; min-width: 0; padding: 14px 16px; border-radius: var(--_radius-card); background: var(--_surface); color: var(--_ink); box-shadow: var(--_shadow); font-size: 13px; line-height: 20px; container-type: inline-size; }
:where(.dark, [data-theme="dark"]) .bora-tokens { --_c-reasoning: #ab96f0; }
.bora-tokens__head { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.bora-tokens__title { display: inline-flex; align-items: center; gap: 7px; font-weight: 550; }
.bora-tokens__title svg { color: var(--_muted); }
.bora-tokens[data-streaming] .bora-tokens__title svg { color: var(--_info); }
.bora-tokens__total { color: var(--_muted); font-size: 12px; font-variant-numeric: tabular-nums; }
.bora-tokens__conduit { display: block; width: 100%; height: 64px; margin: 10px 0 8px; overflow: visible; }
.bora-tokens__ribbon { stroke-linecap: round; opacity: 0.26; transition: stroke-width 420ms var(--_ease), opacity 300ms var(--_ease); }
.bora-tokens__ribbon[data-part="input"] { stroke: var(--_c-input); }
.bora-tokens__ribbon[data-part="cached"] { stroke: var(--_c-cached); }
.bora-tokens__ribbon[data-part="reasoning"] { stroke: var(--_c-reasoning); }
.bora-tokens__ribbon[data-part="output"] { stroke: var(--_c-output); }
.bora-tokens__ribbon[data-empty] { opacity: 0.08; }
.bora-tokens__pulse { stroke: var(--_ink); stroke-width: 2.2; stroke-linecap: round; stroke-dasharray: 12 100; animation: bora-tokens-packet 2.1s cubic-bezier(0.42, 0, 0.2, 1) infinite; }
.bora-tokens__pulse--alt { stroke: var(--_c-reasoning); animation-delay: -1.05s; }
.bora-tokens__core { fill: var(--_surface); stroke: var(--_edge); stroke-width: 1.5; filter: drop-shadow(0 3px 8px rgb(0 0 0 / 0.09)); transition: stroke 320ms var(--_ease); }
.bora-tokens[data-streaming] .bora-tokens__core { stroke: color-mix(in srgb, var(--_chart) 48%, var(--_edge)); }
.bora-tokens__core-gust { stroke: var(--_ink); stroke-width: 1.8; stroke-linecap: round; }
.bora-tokens__bar { position: relative; display: flex; gap: 2px; height: 6px; margin: 0 0 10px; overflow: hidden; border-radius: 99px; background: var(--_subtle); }
.bora-tokens__bar i { flex: none; min-width: 3px; border-radius: 2px; transition: width 420ms var(--_ease); }
.bora-tokens [data-part="input"]:not(.bora-tokens__ribbon) { background: var(--_c-input); }
.bora-tokens [data-part="cached"]:not(.bora-tokens__ribbon) { background: var(--_c-cached); }
.bora-tokens [data-part="reasoning"]:not(.bora-tokens__ribbon) { background: var(--_c-reasoning); }
.bora-tokens [data-part="output"]:not(.bora-tokens__ribbon) { background: var(--_c-output); }
.bora-tokens [data-part="empty"] { background: var(--_subtle); }
.bora-tokens__legend { display: flex; flex-wrap: wrap; gap: 6px 16px; margin: 0; padding: 0; list-style: none; }
.bora-tokens__legend li { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; }
.bora-tokens__legend i { width: 8px; height: 8px; border-radius: 3px; }
.bora-tokens__legend span { color: var(--_muted); }
.bora-tokens__legend strong { font-weight: 550; font-variant-numeric: tabular-nums; }
.bora-tokens__none { color: var(--_muted); }
.bora-tokens__metrics { display: grid; grid-template-columns: repeat(auto-fit, minmax(90px, 1fr)); gap: 8px 14px; margin: 12px 0 0; padding-top: 12px; border-top: 1px solid var(--_edge); }
.bora-tokens__metrics dt { color: var(--_muted); font-size: 11px; line-height: 15px; }
.bora-tokens__metrics dd { margin: 2px 0 0; font-weight: 550; font-variant-numeric: tabular-nums; }
@keyframes bora-tokens-packet { from { stroke-dashoffset: 10; } to { stroke-dashoffset: -100; } }
@media (prefers-reduced-motion: reduce) {
  .bora-tokens__bar i, .bora-tokens__ribbon { transition: none; }
  .bora-tokens__pulse { display: none; }
}
`;
