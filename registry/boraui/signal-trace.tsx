"use client";

export type SignalTraceProps = {
  /** Set to false when the receiving agent acknowledges the handoff. */
  active?: boolean;
  /** Give the signal a name only when there is no text describing it. */
  label?: string;
  className?: string;
};

/** Three paths settle into one, with packets moving in sequence. */
export function SignalTrace({ active = true, label, className }: SignalTraceProps) {
  return (
    <>
      <style href="bora-signal" precedence="default">{css}</style>
      <svg viewBox="0 0 144 48" width="144" className={className ? `bora-signal ${className}` : "bora-signal"}
        role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}
        fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" data-active={active || undefined}>
        {[6, 24, 42].map((y, i) => {
          const d = `M6 ${y}H30C62 ${y} 60 24 92 24H137`;
          return (
            <g key={y}>
              <path d={d} opacity=".15" />
              <circle cx="6" cy={y} r="3" stroke="none" fill="currentColor" />
              <path className="bora-signal__packet" d={d} pathLength="100" strokeWidth="3" strokeDasharray="8 108" style={{ animationDelay: `${i * -0.68}s` }} />
            </g>
          );
        })}
        <circle cx="137" cy="24" r="5" stroke="none" fill="currentColor" />
      </svg>
    </>
  );
}

const css = `
.bora-signal { display: block; max-width: 100%; height: auto; }
.bora-signal__packet { stroke-dashoffset: -92; }
@media (prefers-reduced-motion: no-preference) {
  .bora-signal[data-active] .bora-signal__packet { animation: bora-signal 2.04s cubic-bezier(.45,0,.22,1) infinite; }
  @keyframes bora-signal { from { stroke-dashoffset: 8; } 78%, to { stroke-dashoffset: -108; } }
}
`;
