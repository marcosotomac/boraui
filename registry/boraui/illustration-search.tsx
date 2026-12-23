"use client";

import { Illustration } from "./illustration";

export type IllustrationSearchProps = { label?: string; className?: string };

/** A lens passes over three documents and the right passage lights up. */
export function IllustrationSearch(props: IllustrationSearchProps) {
  return (
    <>
      <style href="bora-illustration-search" precedence="default">
        {css}
      </style>
      <Illustration {...props}>
        <g transform="rotate(-6 84 100)">
          <rect className="card" x="42" y="50" width="84" height="106" rx="14" />
          {[68, 82, 96, 110].map((y, i) => <rect key={y} className="bar" x="56" y={y} width={[34, 56, 48, 56][i]} height="6" rx="3" />)}
        </g>
        <g transform="rotate(6 236 100)">
          <rect className="card" x="194" y="50" width="84" height="106" rx="14" />
          {[68, 82, 96, 110].map((y, i) => <rect key={y} className="bar" x="208" y={y} width={[42, 56, 56, 30][i]} height="6" rx="3" />)}
        </g>
        <g className="part bora-art-found">
          <rect className="card" x="110" y="34" width="100" height="126" rx="16" />
          {[54, 69, 113, 128].map((y, i) => <rect key={y} className="bar" x="126" y={y} width={[40, 68, 68, 46][i]} height="7" rx="3.5" />)}
          <rect className="tint part bora-art-passage" x="120" y="82" width="80" height="24" rx="8" />
          <rect className="accent" x="127" y="87" width="62" height="5" rx="2.5" />
          <rect className="accent" x="127" y="96" width="44" height="5" rx="2.5" />
        </g>
        <g className="part bora-art-lens">
          <circle cx="204" cy="112" r="21" fill="var(--_surface)" fillOpacity="0.55" stroke="var(--_primary)" strokeWidth="4" />
          <path d="m219.5 127.5 14 14" stroke="var(--_primary)" strokeWidth="6" strokeLinecap="round" />
        </g>
      </Illustration>
    </>
  );
}

const css = `
.bora-art-lens { animation-name: bora-art-lens; }
.bora-art-found { animation-name: bora-art-found; }
.bora-art-passage { animation-name: bora-art-passage; }
@keyframes bora-art-lens { from { opacity: 0; transform: translate(-140px, -18px); } 12% { opacity: 1; } 34% { transform: translate(-128px, -26px); } 58% { transform: translate(36px, -22px); } 84% { transform: none; } }
@keyframes bora-art-found { from, 60% { transform: none; } 78% { transform: translateY(-5px); } }
@keyframes bora-art-passage { from, 66% { opacity: 0; transform: scaleX(0.4); } 90% { opacity: 1; transform: none; } }
`;
