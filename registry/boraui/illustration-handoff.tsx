"use client";

import { Illustration } from "./illustration";

export type IllustrationHandoffProps = { label?: string; className?: string };

/** One agent passes its work to the next, and the last one finishes it. */
export function IllustrationHandoff(props: IllustrationHandoffProps) {
  return (
    <>
      <style href="bora-illustration-handoff" precedence="default">
        {css}
      </style>
      <Illustration {...props}>
        <path className="line" d="M84 84c30 0 26 42 56 42h40c30 0 26-42 56-42" strokeDasharray="3 6" />
        {[[56, 84], [160, 126], [264, 84]].map(([x, y], index) => (
          <g key={x}>
            <circle className="part bora-art-ring tint" cx={x} cy={y} r="38" style={{ animationDelay: `${index * 700}ms` }} opacity={index === 2 ? 1 : 0} />
            <rect className="card" x={x - 27} y={y - 27} width="54" height="54" rx="18" />
            {index === 0 && <path className="line" d="M46 76h20M46 84h20M46 92h12" />}
            {index === 1 && <path className="line" d="m152 118-8 8 8 8m16-16 8 8-8 8" />}
            {index === 2 && <path className="line" d="m254 85 7 7 13-15" />}
          </g>
        ))}
        <g className="part bora-art-carry">
          <rect className="accent" x="250" y="26" width="28" height="22" rx="7" />
          <path d="M257 34h14M257 40h8" stroke="#fff" strokeWidth="1.75" strokeLinecap="round" />
        </g>
      </Illustration>
    </>
  );
}

const css = `
.bora-art-carry { animation-name: bora-art-carry; }
.bora-art-ring { animation-name: bora-art-ring; animation-duration: 1200ms !important; }
@keyframes bora-art-carry { from { opacity: 0; transform: translate(-208px, 12px) scale(0.9); } 12%, 24% { opacity: 1; transform: translate(-208px, 0); } 48%, 58% { transform: translate(-104px, 42px); } 88% { transform: none; } }
@keyframes bora-art-ring { from { opacity: 0; transform: scale(0.7); } 45% { opacity: 1; } }
`;
