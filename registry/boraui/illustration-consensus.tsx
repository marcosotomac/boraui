"use client";

import { useId } from "react";
import { Illustration } from "./illustration";

export type IllustrationConsensusProps = {
  /** Describe the scene only when surrounding text does not. */
  label?: string;
  className?: string;
};

/** Three wind creatures propose in parallel and converge smoothly into one verified decision. */
export function IllustrationConsensus(props: IllustrationConsensusProps) {
  const id = useId().replace(/[^\w-]/g, "");
  return (
    <>
      <style href="bora-illustration-consensus" precedence="default">
        {css}
      </style>
      <Illustration {...props}>
        <defs>
          <radialGradient id={`${id}-halo`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--_chart)" stopOpacity="0.32" />
            <stop offset="55%" stopColor="var(--_chart)" stopOpacity="0.09" />
            <stop offset="100%" stopColor="var(--_chart)" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${id}-seed`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--_chart)" stopOpacity="0.45" />
            <stop offset="100%" stopColor="var(--_chart)" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Soft background frame tying the parallel tracks and unified output */}
        <rect className="soft" x="18" y="16" width="284" height="168" rx="26" opacity="0.42" />

        {/* Luminous radial aura behind the unified decision & convergence point */}
        <circle cx="238" cy="100" r="68" fill={`url(#${id}-halo)`} className="part bora-art-con-aura" />
        <circle cx="178" cy="100" r="22" fill={`url(#${id}-seed)`} className="part bora-art-con-hub" />

        {/* Three parallel agent proposal cards with Bora creatures */}
        <g className="part bora-art-con-a">
          <rect className="card" x="28" y="26" width="96" height="42" rx="14" />
          <g transform="translate(38 36) scale(0.7)">
            <path className="accent" d="M14 4h13a1.5 1.5 0 0 1 1.5 1.5V18A10.5 10.5 0 0 1 18 28.5H5A1.5 1.5 0 0 1 3.5 27V14.5A10.5 10.5 0 0 1 14 4Z" />
            <ellipse cx="13.5" cy="15.5" rx="1.8" ry="2.5" fill="var(--_surface)" />
            <ellipse cx="21.5" cy="15.5" rx="1.8" ry="2.5" fill="var(--_surface)" />
          </g>
          <rect className="bar" x="67" y="40" width="44" height="6.5" rx="3.25" />
          <rect className="soft" x="67" y="51" width="28" height="5" rx="2.5" />
        </g>

        <g className="part bora-art-con-b">
          <rect className="card" x="28" y="79" width="96" height="42" rx="14" />
          <g transform="translate(38 89) scale(0.7)">
            <path className="solid" d="M8.5 27a6 6 0 0 1-2-11.7 9.3 9.3 0 0 1 17.7-3A7.5 7.5 0 0 1 23 27Z" />
            <ellipse cx="12.5" cy="18" rx="1.8" ry="2.5" fill="var(--_surface)" />
            <ellipse cx="20.5" cy="18" rx="1.8" ry="2.5" fill="var(--_surface)" />
          </g>
          <rect className="bar" x="67" y="93" width="46" height="6.5" rx="3.25" />
          <rect className="soft" x="67" y="104" width="32" height="5" rx="2.5" />
        </g>

        <g className="part bora-art-con-c">
          <rect className="card" x="28" y="132" width="96" height="42" rx="14" />
          <g transform="translate(38 142) scale(0.7)">
            <path className="bar" d="M16 6.5A6.3 6.3 0 0 1 25.8 12a6.3 6.3 0 0 1-.3 10.3A6.3 6.3 0 0 1 16 26a6.3 6.3 0 0 1-9.5-3.7A6.3 6.3 0 0 1 6.2 12 6.3 6.3 0 0 1 16 6.5Z" />
            <ellipse cx="13.5" cy="16" rx="1.8" ry="2.5" fill="var(--_surface)" />
            <ellipse cx="21.5" cy="16" rx="1.8" ry="2.5" fill="var(--_surface)" />
          </g>
          <rect className="bar" x="67" y="146" width="36" height="6.5" rx="3.25" />
          <rect className="soft" x="67" y="157" width="24" height="5" rx="2.5" />
        </g>

        {/* Soft guide curves + converging drawn wind paths */}
        <path className="line" d="M126 47c28 0 24 53 52 53" opacity="0.22" />
        <path className="line" d="M126 100h52" opacity="0.22" />
        <path className="line" d="M126 153c28 0 24-53 52-53" opacity="0.22" />

        <path className="line part bora-art-con-path" d="M126 47c28 0 24 53 52 53" pathLength="1" />
        <path className="line part bora-art-con-path" d="M126 100h52" pathLength="1" />
        <path className="line part bora-art-con-path" d="M126 153c28 0 24-53 52-53" pathLength="1" />

        {/* Convergence seed hub */}
        <circle className="accent part bora-art-con-hub" cx="178" cy="100" r="4.5" />

        {/* Stacked back card + unified verified decision card */}
        <g className="part bora-art-con-out">
          <rect className="card" x="192" y="58" width="102" height="94" rx="18" opacity="0.45" />
          <rect className="card" x="182" y="48" width="112" height="104" rx="20" />
          <circle className="solid" cx="211" cy="79" r="13" />
          <path className="mark part bora-art-con-check" d="M205 79.8c2 .3 3 1.6 3.7 3.6 1.2-4.3 3.4-7.1 6.8-8.6" pathLength="1" />
          <rect className="bar" x="233" y="72" width="46" height="7" rx="3.5" />
          <rect className="soft" x="233" y="84" width="32" height="6" rx="3" />
          <rect className="tint" x="197" y="107" width="82" height="28" rx="10" />
          <rect className="accent" x="206" y="115" width="48" height="5.5" rx="2.75" />
          <rect className="bar" x="206" y="124" width="34" height="4.5" rx="2.25" opacity="0.55" />
        </g>
      </Illustration>
    </>
  );
}

const css = `
.bora-art-con-aura { animation-name: bora-art-con-aura; }
.bora-art-con-a { animation-name: bora-art-con-a; }
.bora-art-con-b { animation-name: bora-art-con-b; }
.bora-art-con-c { animation-name: bora-art-con-c; }
.bora-art .bora-art-con-path { stroke-dasharray: 1; animation-name: bora-art-con-path; }
.bora-art-con-hub { animation-name: bora-art-con-hub; }
.bora-art-con-out { animation-name: bora-art-con-out; }
.bora-art .bora-art-con-check { stroke-dasharray: 1; animation-name: bora-art-con-check; }
@keyframes bora-art-con-aura { from, 44% { opacity: 0; transform: scale(0.7); } 74%, to { opacity: 0.95; transform: scale(1); } }
@keyframes bora-art-con-a { from { opacity: 0; transform: translateX(-10px); } 22%, to { opacity: 1; transform: none; } }
@keyframes bora-art-con-b { from, 8% { opacity: 0; transform: translateX(-10px); } 30%, to { opacity: 1; transform: none; } }
@keyframes bora-art-con-c { from, 16% { opacity: 0; transform: translateX(-10px); } 38%, to { opacity: 1; transform: none; } }
@keyframes bora-art-con-path { from, 24% { stroke-dashoffset: 1; opacity: 0; } 26% { opacity: 1; } 58%, to { stroke-dashoffset: 0; opacity: 1; } }
@keyframes bora-art-con-hub { from, 48% { opacity: 0; transform: scale(0.4); } 62% { opacity: 1; transform: scale(1.25); } 76%, to { opacity: 1; transform: scale(1); } }
@keyframes bora-art-con-out { from, 48% { opacity: 0; transform: translateX(12px) scale(0.95); } 74%, to { opacity: 1; transform: none; } }
@keyframes bora-art-con-check { from, 70% { stroke-dashoffset: 1; opacity: 0; } 72% { opacity: 1; } 90%, to { stroke-dashoffset: 0; opacity: 1; } }
`;
