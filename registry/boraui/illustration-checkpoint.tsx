"use client";

import { useId } from "react";
import { Illustration } from "./illustration";

export type IllustrationCheckpointProps = {
  /** Describe the scene only when surrounding text does not. */
  label?: string;
  className?: string;
};

/** A wind creature steps back along a gust to a saved snapshot and opens a verified branch. */
export function IllustrationCheckpoint(props: IllustrationCheckpointProps) {
  const id = useId().replace(/[^\w-]/g, "");
  return (
    <>
      <style href="bora-illustration-checkpoint" precedence="default">
        {css}
      </style>
      <Illustration {...props}>
        <defs>
          <radialGradient id={`${id}-glow`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--_chart)" stopOpacity="0.32" />
            <stop offset="55%" stopColor="var(--_chart)" stopOpacity="0.1" />
            <stop offset="100%" stopColor="var(--_chart)" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${id}-ok`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--_success)" stopOpacity="0.26" />
            <stop offset="100%" stopColor="var(--_success)" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${id}-sheen`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--_surface)" stopOpacity="0.95" />
            <stop offset="100%" stopColor="var(--_subtle)" stopOpacity="0.7" />
          </linearGradient>
        </defs>

        {/* Soft luminous backdrop card framing the run history */}
        <rect className="soft" x="24" y="18" width="272" height="164" rx="26" opacity="0.46" />
        <rect className="bar" x="44" y="34" width="54" height="6.5" rx="3.25" opacity="0.52" />
        <rect className="bar" x="44" y="46" width="34" height="5" rx="2.5" opacity="0.32" />

        {/* Soft atmospheric light halos */}
        <circle cx="128" cy="138" r="42" fill={`url(#${id}-glow)`} className="part bora-art-cp-aura" />
        <circle cx="237" cy="66" r="56" fill={`url(#${id}-ok)`} className="part bora-art-cp-card-glow" />

        {/* Main timeline spine */}
        <path className="line" d="M48 138h190" strokeDasharray="2 5" opacity="0.45" />
        <path className="line" d="M62 138h66" />

        {/* First snapshot */}
        <circle className="card" cx="62" cy="138" r="10" />
        <circle className="solid" cx="62" cy="138" r="3.5" />

        {/* Anchor checkpoint node */}
        <circle className="card" cx="128" cy="138" r="13" />
        <circle className="accent part bora-art-cp-anchor" cx="128" cy="138" r="5.5" />

        {/* Discarded forward step that softly dims when rewound */}
        <g className="part bora-art-cp-fade">
          <path className="line" d="M141 138h68" />
          <circle className="card" cx="220" cy="138" r="11" />
          <path className="line" d="M215.5 138c1.5-1.2 3 1.2 4.5 0s3 1.2 4.5 0" />
        </g>

        {/* Smooth Bora wind rewind arc sweeping back to the anchor */}
        <path className="line part bora-art-cp-rewind" d="M212 123c-18-28-54-28-76-2" pathLength="1" />

        {/* Sail wind creature riding the rewind smoothly */}
        <g transform="translate(112 86)">
          <g className="part bora-art-cp-rider">
            <path className="solid" d="M14 4h13a1.5 1.5 0 0 1 1.5 1.5V18A10.5 10.5 0 0 1 18 28.5H5A1.5 1.5 0 0 1 3.5 27V14.5A10.5 10.5 0 0 1 14 4Z" />
            <g className="part bora-art-cp-eyes">
              <ellipse cx="12" cy="15.5" rx="1.6" ry="2.2" fill="var(--_surface)" />
              <ellipse cx="20" cy="15.5" rx="1.6" ry="2.2" fill="var(--_surface)" />
            </g>
          </g>
        </g>

        {/* New verified branch climbing cleanly from the checkpoint */}
        <path className="line part bora-art-cp-branch" d="M138 128c16-38 26-58 48-58h8" pathLength="1" />

        {/* Stacked depth card + luminous verified snapshot card */}
        <g className="part bora-art-cp-card">
          <rect className="card" x="196" y="42" width="90" height="60" rx="16" opacity="0.45" />
          <rect className="card" x="188" y="32" width="98" height="68" rx="18" fill={`url(#${id}-sheen)`} />
          <rect className="tint" x="201" y="46" width="24" height="24" rx="9" />
          <circle className="accent" cx="213" cy="58" r="8" />
          <path className="mark part bora-art-cp-check" d="M209.2 58.4c1.4.2 2.2 1.1 2.7 2.5.8-3 2.4-5 4.9-6" pathLength="1" />
          <rect className="bar" x="233" y="49" width="39" height="7" rx="3.5" />
          <rect className="soft" x="233" y="61" width="26" height="5.5" rx="2.75" />
          <rect className="soft" x="201" y="79" width="71" height="7" rx="3.5" />
          <rect className="accent" x="201" y="79" width="38" height="7" rx="3.5" opacity="0.3" />
        </g>
      </Illustration>
    </>
  );
}

const css = `
.bora-art-cp-aura { animation-name: bora-art-cp-aura; }
.bora-art-cp-card-glow { animation-name: bora-art-cp-card-glow; }
.bora-art-cp-fade { animation-name: bora-art-cp-fade; }
.bora-art-cp-anchor { animation-name: bora-art-cp-anchor; }
.bora-art-cp-rider { animation-name: bora-art-cp-rider; }
.bora-art-cp-eyes { animation-name: bora-art-cp-eyes; }
.bora-art .bora-art-cp-rewind { stroke-dasharray: 1; animation-name: bora-art-cp-rewind; }
.bora-art .bora-art-cp-branch { stroke-dasharray: 1; animation-name: bora-art-cp-branch; }
.bora-art-cp-card { animation-name: bora-art-cp-card; }
.bora-art .bora-art-cp-check { stroke-dasharray: 1; animation-name: bora-art-cp-check; }
@keyframes bora-art-cp-aura { from, 30% { opacity: 0; transform: scale(0.5); } 50% { opacity: 1; transform: scale(1.12); } 80%, to { opacity: 0.72; transform: scale(1); } }
@keyframes bora-art-cp-card-glow { from, 54% { opacity: 0; transform: scale(0.75); } 82%, to { opacity: 0.9; transform: scale(1); } }
@keyframes bora-art-cp-fade { from, 22% { opacity: 1; } 44%, to { opacity: 0.28; } }
@keyframes bora-art-cp-rewind { from, 10% { stroke-dashoffset: 1; opacity: 0; } 12% { opacity: 1; } 42% { stroke-dashoffset: 0; opacity: 0.9; } 72%, to { stroke-dashoffset: 0; opacity: 0.35; } }
@keyframes bora-art-cp-rider { from, 12% { transform: translate(92px, 8px) scale(0.9); opacity: 0.65; } 44% { transform: none; opacity: 1; } 56% { transform: translateY(-5px) scale(1.05); } 74%, to { transform: none; opacity: 1; } }
@keyframes bora-art-cp-eyes { from, 42% { transform: translateX(-1.5px); } 56%, to { transform: translate(1.6px, -1px); } }
@keyframes bora-art-cp-anchor { from, 34% { transform: scale(0.75); } 48% { transform: scale(1.24); } 62%, to { transform: scale(1); } }
@keyframes bora-art-cp-branch { from, 40% { stroke-dashoffset: 1; opacity: 0; } 42% { opacity: 1; } 68%, to { stroke-dashoffset: 0; opacity: 1; } }
@keyframes bora-art-cp-card { from, 54% { opacity: 0; transform: translateY(12px) scale(0.95); } 76%, to { opacity: 1; transform: none; } }
@keyframes bora-art-cp-check { from, 72% { stroke-dashoffset: 1; opacity: 0; } 74% { opacity: 1; } 90%, to { stroke-dashoffset: 0; opacity: 1; } }
`;
