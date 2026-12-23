"use client";

import { useId, useState } from "react";
import { AppLogo, appTitle, type AppName } from "./app-logo";

export type IllustrationGardenProps = {
  /** Left branch, tall branch and right branch. */
  apps?: [AppName, AppName, AppName];
  /** Invoked when a blossom is selected, without opening a connection. */
  onSelect?: (app: AppName) => void;
  className?: string;
};

const stems = [
  { x: 80, y: 96, d: "M200 198C200 127 80 184 80 96", ink: "#188878" },
  { x: 200, y: 53, d: "M200 198C218 125 181 125 200 53", ink: "#8357ca" },
  { x: 320, y: 96, d: "M200 198C200 123 320 182 320 96", ink: "#c74c71" },
];

export function IllustrationGarden({ apps = ["gmail", "slack", "notion"], onSelect, className }: IllustrationGardenProps) {
  const id = useId();
  const [picked, pick] = useState(1);
  return (
    <div className={className ? `bora-garden ${className}` : "bora-garden"} role="group" aria-label="Choose a connection">
      <style href="bora-garden" precedence="default">{css}</style>
      <svg viewBox="0 0 400 250" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id={id} x2=".2" y2="1">
            <stop stopColor="#bfe6e3" /><stop offset=".76" stopColor="#fbf1cf" /><stop offset="1" stopColor="#f3cfae" />
          </linearGradient>
        </defs>
        <rect width="400" height="250" fill={`url(#${id})`} />
        <path d="M0 210Q90 168 188 205T400 198V250H0Z" fill="#90c8af" />
        <path d="M0 207Q70 235 187 213T400 203V250H0Z" fill="#5da19a" />
        <ellipse cx="200" cy="218" rx="53" ry="7" fill="#184f54" opacity=".27" />
        <g fill="#339584">
          <path d="M126 153Q87 166 76 136q34-4 50 17M196 114q-8-34-40-37 3 33 40 37M273 151q27-30 49-16-11 25-49 16" />
          <path d="M206 153q4-37 46-49-3 42-46 49M174 166q-36 11-50-3 25-13 50 3" opacity=".7" />
        </g>
        {stems.map((stem, i) => (
          <g key={stem.x}>
            <path d={stem.d} stroke="#236b65" strokeWidth="3" />
            {picked === i && <path d={stem.d} stroke="white" strokeLinecap="round" className="bora-garden__signal" strokeWidth="4" strokeDasharray="8 108" pathLength="100" />}
            <g transform={`translate(${stem.x} ${stem.y})`}>
              <g fill={stem.ink} className="bora-garden__flower" data-open={picked === i}>
                {[0,60,120,180,240,300].map((angle) => <ellipse key={angle} cy="-24" rx="17" ry="19" transform={`rotate(${angle})`} />)}
              </g>
            </g>
          </g>
        ))}
        <path d="M157 181h86v5a35 35 0 0 1-35 35h-16a35 35 0 0 1-35-35Z" fill="#253f46" />
        <rect x="152" y="174" width="96" height="13" rx="6.5" fill="#34555c" />
        <g className="bora-garden__eyes" fill="white" style={{ transform: `translateX(${(picked - 1) * 13}px)` }}>
          <ellipse cx="192" cy="200" rx="3.4" ry="5.3" /><ellipse cx="208" cy="200" rx="3.4" ry="5.3" />
        </g>
      </svg>
      {stems.map((stem, i) => (
        <button type="button" key={stem.x} style={{ left: `${stem.x / 4}%`, top: `${stem.y / 2.5}%` }}
          aria-pressed={picked === i} aria-label={appTitle(apps[i])} onClick={() => { pick(i); onSelect?.(apps[i]); }}>
          <AppLogo app={apps[i]} label={null} />
        </button>
      ))}
    </div>
  );
}

const css = `
.bora-garden { display: block; position: relative; width: 100%; container-type: inline-size; overflow: hidden; border-radius: 22px; }
.bora-garden > svg { display: block; width: 100%; height: auto; }
.bora-garden button { position: absolute; translate: -50% -50%; border: 0; padding: 0; border-radius: 50%; box-shadow: 0 3px 9px #023b3926; width: 11%; min-width: 28px; aspect-ratio: 1; background: white; color: #18181b; display: grid; place-items: center; cursor: pointer; }
.bora-garden button svg { width: 54%; height: auto; }
.bora-garden button:focus-visible { outline: 2px solid #183451; outline-offset: 3px; }
.bora-garden__flower { transform: scale(.72); }
.bora-garden__flower[data-open=true] { transform: scale(1) rotate(32deg); }
@media (prefers-reduced-motion: no-preference) {
  .bora-garden__flower { transition: transform 800ms cubic-bezier(.22,1.36,.34,1); }
  .bora-garden__eyes { transition: transform 440ms cubic-bezier(.19,1.24,.36,1); }
  .bora-garden__signal { animation: bora-pollen 2.4s ease-in-out infinite; }
  .bora-garden button { transition: scale 320ms; }
  .bora-garden button:hover { scale: 1.12; }
  @keyframes bora-pollen { from { stroke-dashoffset: -100; } 80%,to { stroke-dashoffset: 10; } }
}
`;
