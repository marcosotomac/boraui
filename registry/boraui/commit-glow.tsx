"use client";

import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { AppLogo } from "./app-logo";
import { Glance, GlanceScrub } from "./glance";

export type CommitGlowProps = {
  /** What was done each day, the oldest first. Seven make a column. */
  days: number[];
  icon?: ReactNode;
  unit?: string;
  color?: string;
  label?: string;
  bare?: boolean;
  className?: string;
};

const W = 412, GAP = 5;

/** Your last months as a panel of small lights. They wake up under your hand, and a new commit sends a wave through all of them. */
export function CommitGlow({ days, icon, unit = "contributions", color = "#5fe08a", label = "Contributions", bare, className }: CommitGlowProps) {
  const [at, setAt] = useState<number>();
  const lights = useRef<SVGGElement>(null);
  const columns = Math.ceil(days.length / 7), size = (W - GAP * (columns - 1)) / columns, tall = size * 7 + GAP * 6;
  const total = days.reduce((sum, day) => sum + day, 0), most = Math.max(1, ...days), last = days.length - 1;
  const ago = at === undefined ? "" : last - at === 0 ? "today" : last - at === 1 ? "yesterday" : `${last - at} days ago`;

  function wake(x?: number, y = 0) {
    [...lights.current!.children].forEach((light, i) => {
      const far = x === undefined ? 9 : Math.hypot(Math.floor(i / 7) + 0.5 - x * columns, (i % 7) + 0.5 - y * 7), near = Math.exp(-far * far * 0.32);
      (light as SVGElement).style.setProperty("--near", near < 0.02 ? "0" : near.toFixed(2));
    });
  }
  return (
    <Glance label={label} className={className} bare={bare} color={color} icon={icon ?? <span style={{ display: "grid", color: "#fff" }}><AppLogo app="github" size={34} label={null} /></span>} value={at === undefined ? total : days[at]} unit={at === undefined ? unit : ago}>
      <style href="bora-commit-glow" precedence="default">
        {css}
      </style>
      <GlanceScrub label={`${label}, day by day`} steps={last} at={at === undefined ? undefined : at / last} text={at === undefined ? `${total} in ${days.length} days` : `${days[at]}, ${ago}`} className="bora-lights"
        onMove={(to, event) => {
          if (to === undefined) { setAt(undefined); wake(); return; }
          if (!event) { const i = Math.round(to * last); setAt(i); wake((Math.floor(i / 7) + 0.5) / columns, ((i % 7) + 0.5) / 7); return; }
          const box = event.currentTarget.getBoundingClientRect(), y = Math.min(0.999, Math.max(0, (event.clientY - box.top) / box.height));
          setAt(Math.min(last, Math.min(columns - 1, Math.floor(to * columns)) * 7 + Math.floor(y * 7)));
          wake(to, y);
        }}>
        <svg viewBox={`0 0 ${W} ${tall.toFixed(1)}`} aria-hidden="true">
          <g ref={lights} key={total} fill={color}>
            {days.map((day, i) => {
              const x = Math.floor(i / 7), y = i % 7, far = Math.hypot(x - Math.floor(last / 7), y - (last % 7)), much = day ? 0.3 + 0.7 * Math.sqrt(day / most) : 0;
              return <rect key={i} x={(x * (size + GAP)).toFixed(2)} y={(y * (size + GAP)).toFixed(2)} width={size.toFixed(2)} height={size.toFixed(2)} rx={(size * 0.27).toFixed(2)} data-off={!day || undefined} data-here={i === at || undefined} style={{ "--much": much.toFixed(2), "--late": `${Math.round(far * 34)}ms` } as CSSProperties} />;
            })}
          </g>
        </svg>
      </GlanceScrub>
    </Glance>
  );
}

const css = `
.bora-lights rect { --near: 0; opacity: calc(var(--much) + var(--near) * 0.5); transform: scale(calc(1 + var(--near) * 0.2)); transform-box: fill-box; transform-origin: center; transition: opacity 320ms, transform 420ms cubic-bezier(0.22, 1, 0.36, 1); animation: bora-lights-wave 900ms var(--late) cubic-bezier(0.22, 1, 0.36, 1) backwards; }
.bora-lights rect[data-off] { fill: #2a2a2e; opacity: 1; }
.bora-lights rect[data-here] { fill: #fff; opacity: 1; }
@keyframes bora-lights-wave { from { transform: scale(0.5); filter: brightness(2.2); } 45% { transform: scale(1.12); } }
@media (prefers-reduced-motion: reduce) { .bora-lights rect { transition: none; animation: none; } }
`;
