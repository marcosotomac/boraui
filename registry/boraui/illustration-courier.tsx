"use client";

import { useId, useState } from "react";

export type IllustrationCourierProps = {
  /** The horizon changes as the message arrives. */
  initialSky?: "dawn" | "night";
  label?: string;
  className?: string;
};

/** Folded paper, a small pilot and two layers of hills. Tap to cross the valley. */
export function IllustrationCourier({ initialSky = "night", label = "Night sky", className }: IllustrationCourierProps) {
  const id = useId();
  const [night, setNight] = useState(initialSky === "night");
  return (
    <button type="button" aria-label={label} aria-pressed={night} title="Change the sky"
      className={className ? `bora-courier ${className}` : "bora-courier"} onClick={() => setNight(!night)}>
      <style href="bora-courier" precedence="default">{css}</style>
      <svg viewBox="0 0 400 250" aria-hidden="true">
        <defs>
          <linearGradient id={id} x2="0" y2="1">
            <stop className="bora-courier__zenith" />
            <stop offset=".7" className="bora-courier__haze" />
            <stop offset="1" stopColor="#ffd5ae" />
          </linearGradient>
          <radialGradient id={id + "halo"}>
            <stop stopColor="#fff4c3" stopOpacity=".6" />
            <stop offset="1" stopColor="#ffd8aa" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="400" height="250" fill={`url(#${id})`} />
        <g className="bora-courier__sun">
          <circle cx="315" cy="74" r="78" fill={`url(#${id}halo)`} />
          <circle cx="315" cy="74" r="24" fill="#fff9de" />
        </g>
        <g fill="#fffbe3" className="bora-courier__stars">
          <path d="M64 52q0 8-7 8 7 0 7 8 0-8 7-8-7 0-7-8M248 36q0 5-5 5 5 0 5 5 0-5 5-5-5 0-5-5M340 119q0 6-5 6 5 0 5 6 0-6 5-6-5 0-5-6" />
          {[[42,98],[83,32],[123,72],[179,26],[271,65],[294,126],[366,44],[105,104],[28,46],[140,41],[302,26],[370,104]].map(([x,y]) => <circle key={x} cx={x} cy={y} r="1.15" />)}
        </g>
        <path d="M-15 181Q32 152 88 181T208 187Q281 144 343 170T428 166V255H-15Z" fill="#706698" opacity=".49" />
        <path d="M-8 171Q36 166 106 202C216 255 297 159 408 185V258H-8Z" fill="#443f7e" opacity=".77" />
        <path d="M-8 223Q62 190 148 214T302 220Q363 201 408 211V258H-8Z" fill="#272951" />
        <g stroke="#ffe3ac" strokeWidth="3" strokeLinecap="round">
          <path d="M30 213h1m8-5h1m48 0h1m241 11h2m8-4h1m21-2h1m14-1h2" />
        </g>
        <path className="bora-courier__trail" d="M-8 129C24 167 110 179 110 142C110 121 67 124 72 148Q81 186 165 144" stroke="#fff" opacity=".66" fill="none" strokeWidth="1.8" strokeDasharray="3 6" strokeLinecap="round" />
        <g key={String(night)} className="bora-courier__flight">
          <g className="bora-courier__plane">
            <path d="m132 120 151-35-96 62Z" fill="#fff9ef" />
            <path d="m174 132 109-47-86 54-14 26Z" fill="#9da5e0" />
            <path d="m183 165 8-27 92-53Z" fill="#525794" />
            <g className="bora-courier__pilot">
              <path d="M163 122Q159 92 182 88q7-1 10-9 1-3 4 1 4 5 4 10 19 5 18 28l-1 8-54 6Z" fill="#182345" />
              <g fill="#fff">
                <ellipse cx="190" cy="106" rx="3" ry="5" /><ellipse cx="204" cy="104" rx="3" ry="5" />
              </g>
              <path d="M175 104Q160 110 146 98T119 95" fill="none" stroke="#fb9579" strokeWidth="6" strokeLinecap="round" />
            </g>
            <path d="m153 126 21 6 109-47-97 34Z" fill="#dadffa" />
            <path d="m191 138 92-53-47 79Z" fill="#fff" />
            <path d="m191 138 45 26 47-79-54 61Z" fill="#ebedff" />
          </g>
        </g>
      </svg>
    </button>
  );
}

const css = `
.bora-courier { display: block; width: 100%; overflow: hidden; padding: 0; border: 0; border-radius: 22px; cursor: pointer; background: none; }
.bora-courier svg { display: block; width: 100%; height: auto; }
.bora-courier:focus-visible { outline: 2px solid var(--bora-focus, #0e7490); outline-offset: 3px; }
.bora-courier__zenith { stop-color: #788ad6; }
.bora-courier__haze { stop-color: #ffb1a2; }
.bora-courier__sun { transform: translate(-14px, 66px); }
.bora-courier__stars { opacity: 0; }
.bora-courier[aria-pressed=true] .bora-courier__zenith { stop-color: #1d265c; }
.bora-courier[aria-pressed=true] .bora-courier__haze { stop-color: #756bcd; }
.bora-courier[aria-pressed=true] .bora-courier__sun { transform: none; }
.bora-courier[aria-pressed=true] .bora-courier__stars { opacity: 1; }
.bora-courier__plane { transform-origin: 200px 120px; filter: drop-shadow(0 11px 8px #2c21452b); }
@media (prefers-reduced-motion: no-preference) {
  .bora-courier stop { transition: stop-color 950ms; }
  .bora-courier__sun, .bora-courier__stars { transition: transform 1100ms cubic-bezier(.24,.9,.24,1), opacity 850ms; }
  .bora-courier__flight { animation: bora-deliver 1.65s cubic-bezier(.32,.02,.22,1); }
  .bora-courier__plane { animation: bora-soar 4.6s ease-in-out infinite; }
  .bora-courier__trail { animation: bora-tail 3s linear infinite; }
  .bora-courier__pilot { transition: transform 450ms cubic-bezier(.2,1.4,.3,1); }
  .bora-courier:is(:hover,:focus-visible) .bora-courier__pilot { transform: translateY(-6px); }
  @keyframes bora-tail { to { stroke-dashoffset: -45; } }
  @keyframes bora-soar { 50% { transform: translateY(-7px) rotate(-3deg); } }
  @keyframes bora-deliver {
    0% { transform: none; }
    32% { transform: translate(290px,-110px); opacity: 1; }
    33% { opacity: 0; }
    34% { transform: translate(-298px,64px); opacity: 0; }
    35% { opacity: 1; }
    100% { transform: none; }
  }
}
`;
