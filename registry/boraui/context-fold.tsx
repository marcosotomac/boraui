"use client";

import { AgentIcon } from "./agent-icon";

export type ContextFoldProps = {
  /** Set after the agent replaces older messages with a summary. */
  compact: boolean;
  /** The short summary to reveal on the folded note. */
  summary: string;
  /** Describe the original context, for example "18 earlier messages". */
  label: string;
  className?: string;
};

/** An accordion fold. Two outer panels hinge over the center, then the memory slides into place. */
export function ContextFold({ compact, summary, label, className }: ContextFoldProps) {
  return (
    <div className={className ? `bora-fold ${className}` : "bora-fold"} data-folded={compact || undefined}
      role="img" aria-label={compact ? summary : label}>
      <style href="bora-fold" precedence="default">{css}</style>
      <div className="bora-fold__strip" aria-hidden="true">
        {(["prompt", "trace", "reason"] as const).map((name) => (
          <div className="bora-fold__leaf" key={name}>
            <AgentIcon name={name} size={20} />
            <span /><span /><span />
          </div>
        ))}
        <div className="bora-fold__seal"><AgentIcon name="memory" size={38} /></div>
      </div>
      <div className="bora-fold__caption" aria-hidden="true">
        <span>{label}</span>
        <span>{summary}</span>
      </div>
    </div>
  );
}

const css = `
.bora-fold { width: min(100%, 340px); display: grid; justify-items: center; gap: 18px; perspective: 880px; color: var(--bora-ink, #262430); }
:where(.dark,[data-theme="dark"]) .bora-fold { color: var(--bora-ink, #efedf9); }
.bora-fold__strip { width: 90%; display: flex; position: relative; transform-style: preserve-3d; transform: rotateX(14deg) rotateZ(-5deg); }
.bora-fold__leaf { position: relative; box-sizing: border-box; width: 33.333%; aspect-ratio: .78; padding: 6% 5%; background: #fffcf5; color: #755237; box-shadow: 0 1px 2px #502e1a18, 0 16px 24px -12px #502e1a30, inset 0 0 0 1px #502e1a12; }
.bora-fold__leaf:first-child { transform-origin: right; transform: rotateY(15deg); border-radius: 12px 0 0 12px; background: linear-gradient(90deg,#fffcf5 70%,#eee7da); }
.bora-fold__leaf:nth-child(3) { transform-origin: left; transform: rotateY(-15deg); border-radius: 0 12px 12px 0; background: linear-gradient(90deg,#ede6d9,#fffcf5 30%); }
.bora-fold__leaf:not(:nth-child(2))::after { content: ""; position: absolute; inset: 0; backface-visibility: hidden; transform: rotateY(180deg); background: #fff9e8; border-radius: 8px; }
.bora-fold__leaf > svg { display: block; margin-bottom: 18%; }
.bora-fold__leaf span { display: block; height: 4px; border-radius: 2px; background: #e0d6c2; margin-top: 10%; }
.bora-fold__leaf span:last-child { width: 57%; }
.bora-fold__leaf:nth-child(2) span:nth-child(3) { background: #eeb45c; }
.bora-fold__seal { position: absolute; inset: 24% 30%; display: grid; place-items: center; border-radius: 9px; background: #e69a39; color: #44270b; transform: translate3d(0,-38px,12px) scale(.8); opacity: 0; box-shadow: 0 5px 9px -4px #67380855, inset 0 1px 1px #fff8; }
.bora-fold[data-folded] .bora-fold__strip { transform: rotateX(0deg) rotateZ(4deg); }
.bora-fold[data-folded] .bora-fold__leaf:first-child { transform: rotateY(178deg); }
.bora-fold[data-folded] .bora-fold__leaf:nth-child(3) { transform: translateZ(4px) rotateY(-179deg); }
.bora-fold[data-folded] .bora-fold__seal { opacity: 1; transform: translateZ(12px); }
.bora-fold__caption { display: grid; grid-template-columns: minmax(0,1fr); font-size: 14px; font-weight: 500; text-align: center; overflow-wrap: anywhere; }
.bora-fold__caption span { grid-area: 1 / 1; align-self: center; }
.bora-fold:not([data-folded]) .bora-fold__caption span:last-child, .bora-fold[data-folded] .bora-fold__caption span:first-child { opacity: 0; transform: translateY(5px); }
@media (prefers-reduced-motion: no-preference) {
  .bora-fold__strip, .bora-fold__leaf { transition: transform 760ms cubic-bezier(.35,.03,.16,1); }
  .bora-fold__leaf:first-child { transition-delay: 300ms; }
  .bora-fold__leaf:nth-child(3) { transition-delay: 120ms; }
  .bora-fold[data-folded] .bora-fold__leaf:first-child { transition-delay: 0ms; }
  .bora-fold[data-folded] .bora-fold__leaf:nth-child(3) { transition-delay: 180ms; }
  .bora-fold__seal { transition: opacity 180ms, transform 320ms ease-in; }
  .bora-fold[data-folded] .bora-fold__seal { transition: opacity 180ms 670ms, transform 500ms cubic-bezier(.16,1.45,.3,1) 670ms; }
  .bora-fold__caption span { transition: transform 400ms 280ms, opacity 250ms 280ms; }
}
`;
