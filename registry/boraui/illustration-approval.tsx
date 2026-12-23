"use client";

import { Illustration } from "./illustration";

export type IllustrationApprovalProps = { label?: string; className?: string };

/** A request arrives, a person presses the button, the check draws itself. */
export function IllustrationApproval(props: IllustrationApprovalProps) {
  return (
    <>
      <style href="bora-illustration-approval" precedence="default">
        {css}
      </style>
      <Illustration {...props}>
        <rect className="card" x="84" y="30" width="152" height="112" rx="18" opacity="0.55" transform="translate(0 -12) scale(1)" />
        <g className="part bora-art-ask">
          <rect className="card" x="72" y="34" width="176" height="128" rx="20" />
          <rect className="bar" x="92" y="54" width="86" height="9" rx="4.5" />
          <rect className="soft" x="92" y="74" width="136" height="36" rx="10" />
          <rect className="bar" x="102" y="83" width="42" height="6" rx="3" />
          <rect className="bar" x="102" y="95" width="64" height="6" rx="3" />
          <rect className="soft" x="158" y="122" width="52" height="24" rx="9" />
          <g className="part bora-art-press">
            <rect className="solid" x="92" y="122" width="58" height="24" rx="9" />
            <path className="mark part bora-art-check" d="m114 134.5 5 5 9-10" pathLength="1" />
          </g>
        </g>
        <path className="part bora-art-hand solid" d="M140 138l4.5 19 4.3-6.6 7.8-1.3Z" stroke="var(--_surface)" strokeWidth="2.5" strokeLinejoin="round" />
      </Illustration>
    </>
  );
}

const css = `
.bora-art-ask { animation-name: bora-art-ask; }
.bora-art-press { animation-name: bora-art-press; }
.bora-art-hand { animation-name: bora-art-hand; }
.bora-art .bora-art-check { stroke-dasharray: 1; animation-name: bora-art-check; }
@keyframes bora-art-ask { from { opacity: 0; transform: translateY(14px); } 28% { opacity: 1; transform: none; } }
@keyframes bora-art-hand { from, 20% { opacity: 0; transform: translate(60px, 34px); } 30% { opacity: 1; } 52% { transform: none; } 57% { transform: scale(0.88); } 63% { transform: none; } }
@keyframes bora-art-press { from, 52% { transform: none; } 57% { transform: scale(0.95); } 66% { transform: none; } }
@keyframes bora-art-check { from, 60% { stroke-dashoffset: 1; opacity: 0; } 61% { opacity: 1; } 82% { stroke-dashoffset: 0; } }
`;
