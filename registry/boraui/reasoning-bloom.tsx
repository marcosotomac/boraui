"use client";

import { useId } from "react";

export type ReasoningBloomProps = {
  /** Drive the flower with events from a voice or text session. */
  phase: "idle" | "listening" | "thinking" | "speaking";
  /** Width and height in pixels. */
  size?: number;
  /** Pass null to hide it alongside a live transcript. */
  label?: string | null;
  className?: string;
};

/** A ring of folded sails. The outer hinges carry the pose and the inner ones carry the breath. */
export function ReasoningBloom({ phase, size = 168, label = phase, className }: ReasoningBloomProps) {
  const id = useId();
  return (
    <>
      <style href="bora-bloom" precedence="default">{css}</style>
      <svg className={className ? `bora-bloom ${className}` : "bora-bloom"} data-phase={phase} width={size} height={size}
        viewBox="-110 -110 220 220" role={label ? "img" : undefined} aria-label={label ?? undefined} aria-hidden={label ? undefined : true}>
        <defs>
          <linearGradient id={id} x1="0" x2=".85" y1="0" y2="1">
            <stop stopColor="currentColor" stopOpacity=".26" />
            <stop offset=".54" stopColor="currentColor" stopOpacity=".74" />
            <stop offset="1" stopColor="currentColor" />
          </linearGradient>
        </defs>
        <g className="bora-bloom__turn">
          {Array.from({ length: 12 }, (_, i) => (
            <g key={i} transform={`rotate(${i * 30})`}>
              <g className="bora-bloom__hinge" style={{ transitionDelay: `${i * 18}ms` }}>
                <g className="bora-bloom__sail" style={{ animationDelay: `${-i * .14}s` }}>
                  <path d="M-4-22C-36-47-14-81 17-87Q22-88 21-82C11-58 29-35 3-21Q0-19-4-22Z" fill={`url(#${id})`} />
                  <path d="M-3-22Q-18-53 18-85Q3-68 4-48Q5-30-3-22Z" fill="currentColor" opacity=".42" />
                  <path d="M-3-24Q-12-57 16-82" stroke="white" strokeOpacity=".52" strokeWidth="1.25" fill="none" />
                </g>
              </g>
            </g>
          ))}
        </g>
        <g className="bora-bloom__eyes" fill="currentColor">
          <ellipse cx="-6" cy="0" rx="2.7" ry="4.6" />
          <ellipse cx="6" cy="0" rx="2.7" ry="4.6" />
        </g>
      </svg>
    </>
  );
}

const css = `
.bora-bloom { display: block; max-width: 100%; height: auto; color: var(--bora-bloom, #7660ce); }
.bora-bloom__hinge { transform-origin: 0 -21px; transform: rotate(58deg) scale(.63); }
.bora-bloom__sail { transform-origin: 0 -21px; }
.bora-bloom[data-phase="idle"] .bora-bloom__eyes { transform: scaleY(.28); }
.bora-bloom[data-phase="listening"] { color: var(--bora-bloom, #0e9985); }
.bora-bloom[data-phase="listening"] .bora-bloom__hinge { transform: rotate(-8deg) scale(.9); }
.bora-bloom[data-phase="thinking"] .bora-bloom__hinge { transform: rotate(32deg); }
.bora-bloom[data-phase="speaking"] { color: var(--bora-bloom, #357ee2); }
.bora-bloom[data-phase="speaking"] .bora-bloom__hinge { transform: rotate(-24deg) scale(.95); }
.bora-bloom[data-phase="speaking"] g:nth-child(even) > .bora-bloom__hinge { transform: rotate(-18deg) scale(.68); }
@media (prefers-reduced-motion: no-preference) {
  .bora-bloom { transition: color 600ms; }
  .bora-bloom__hinge, .bora-bloom__eyes { transition: transform 840ms cubic-bezier(.19,1.16,.28,1); }
  .bora-bloom__turn { animation: bora-bloom-turn 12s linear infinite paused; }
  .bora-bloom[data-phase="thinking"] .bora-bloom__turn { animation-play-state: running; }
  .bora-bloom[data-phase="listening"] .bora-bloom__sail { animation: bora-bloom-listen 3.8s ease-in-out infinite; }
  .bora-bloom[data-phase="speaking"] .bora-bloom__sail { animation: bora-bloom-say 840ms ease-in-out infinite; }
  .bora-bloom[data-phase="thinking"] .bora-bloom__eyes { animation: bora-bloom-look 3s ease-in-out infinite; }
  @keyframes bora-bloom-turn { to { transform: rotate(360deg); } }
  @keyframes bora-bloom-listen { 50% { transform: scale(1.09) rotate(9deg); } }
  @keyframes bora-bloom-say { 50% { transform: scaleY(1.18) rotate(6deg); } }
  @keyframes bora-bloom-look { 15%, 37% { transform: translate(3px,-3px); } 68%, 82% { transform: translate(-3px,1px); } }
}
`;
