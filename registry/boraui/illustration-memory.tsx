"use client";

import { Illustration } from "./illustration";

export type IllustrationMemoryProps = {
  label?: string;
  className?: string;
};

/** Loose passages wind into a continuous memory. */
export function IllustrationMemory(props: IllustrationMemoryProps) {
  return (
    <Illustration {...props}>
      <style>{css}</style>
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${62 + i * 28} ${44 - i * 6}) rotate(${-14 + i * 10} 54 59)`}>
          <g className="part bora-leaf" style={{ animationDelay: `${i * 110}ms` }}>
            <rect className="card" width="108" height="122" rx="17" />
            <path d="M18 24h34m-34 15h69m-69 14h50m-50 14h62m-62 14h52" stroke="var(--_ink)" strokeOpacity=".13" strokeWidth="6" strokeLinecap="round" />
            <rect className="tint" x="12" y="45" width="69" height="16" rx="7" />
            <path d="M18 53h50" stroke="var(--_chart)" strokeLinecap="round" strokeWidth="5" />
          </g>
        </g>
      ))}
      <g className="part bora-spool">
        <circle className="card" cx="224" cy="131" r="39" />
        <circle className="tint" cx="224" cy="131" r="32" />
        <path className="part bora-thread" d="M203 124c0-9 7-15 16-15h12a12 12 0 0 1 0 24h-12a6 6 0 0 1 0-12h12M203 140c4 12 35 15 41-1" fill="none" stroke="var(--_chart)" strokeWidth="5" strokeLinecap="round" pathLength="1" />
      </g>
    </Illustration>
  );
}

const css = `
.bora-leaf { animation-name: bora-leaf; }
.bora-spool { animation-name: bora-spool; }
.bora-thread { animation-name: bora-thread; stroke-dasharray: 1; }
@keyframes bora-leaf { from { opacity: 0; transform: translate(-14px,16px) rotate(-12deg); } 36% { opacity: 1; transform: none; } }
@keyframes bora-spool { from, 22% { opacity: 0; transform: scale(.64); } 48% { opacity: 1; transform: scale(1.04); } 64% { transform: none; } }
@keyframes bora-thread { from, 35% { stroke-dashoffset: 1; } 90% { stroke-dashoffset: 0; } }
`;
