"use client";

import { useId, useState, type PointerEvent } from "react";

export type IllustrationBeaconProps = {
  /** Start with the lantern glowing. */
  initialLight?: boolean;
  /** Called when the visitor switches the lantern on or off. */
  onLightChange?: (lit: boolean) => void;
  label?: string;
  className?: string;
};

function drift(event: PointerEvent<HTMLButtonElement>) {
  if (event.pointerType === "touch") return;
  const target = event.currentTarget;
  const rect = target.getBoundingClientRect();
  target.style.setProperty("--dx", String(event.clientX - rect.left - rect.width / 2));
  target.style.setProperty("--dy", String(event.clientY - rect.top - rect.height / 2));
}

export function IllustrationBeacon({ initialLight = true, onLightChange, label = "Jellyfish lantern", className }: IllustrationBeaconProps) {
  const id = useId();
  const [lit, setLit] = useState(initialLight);
  return (
    <button type="button" className={className ? `bora-beacon ${className}` : "bora-beacon"} aria-pressed={lit} aria-label={label}
      onPointerMove={drift} onPointerLeave={(event) => {
        event.currentTarget.style.removeProperty("--dx");
        event.currentTarget.style.removeProperty("--dy");
      }}
      onClick={() => { setLit(!lit); onLightChange?.(!lit); }}>
      <style href="bora-beacon" precedence="default">{css}</style>
      <svg viewBox="0 0 400 250" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id={id} x2=".17" y2="1">
            <stop stopColor="#387fa5" /><stop offset=".55" stopColor="#173e71" /><stop offset="1" stopColor="#101539" />
          </linearGradient>
          <radialGradient id={id + "haze"}>
            <stop stopColor="#d8ffea" /><stop offset=".35" stopColor="#67fbe1" stopOpacity=".64" />
            <stop offset="1" stopColor="#63e9ff" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={id + "bell"} cx=".42" cy=".25" r=".79">
            <stop stopColor="#fefffd" /><stop offset=".43" stopColor="#b6fff2" />
            <stop offset=".82" stopColor="#86c4f9" /><stop offset="1" stopColor="#ab8bff" />
          </radialGradient>
          <linearGradient id={id + "thread"} x2="0" y2="1">
            <stop stopColor="#83a8ff" /><stop offset=".5" stopColor="#c6fffe" /><stop offset="1" stopColor="#fbaacf" />
          </linearGradient>
        </defs>
        <rect width="400" height="250" fill={`url(#${id})`} />
        <path d="M82 0h79L0 172v-51ZM193 0h22L20 193ZM322 0h78v26L118 227Z" fill="#7bfff9" opacity=".07" />
        <g className="bora-beacon__plankton" fill="#dcffff">
          {[[22,120],[64,82],[102,60],[68,164],[115,117],[171,29],[252,183],[299,129],[336,167],[311,42],[363,88],[386,144],[128,213]].map(([x,y]) =>
            <circle key={x} cx={x} cy={y} r="1.1" />)}
          <path d="M103 155q0 7-6 7 6 0 6 7 0-7 6-7-6 0-6-7M285 69q0 6-5 6 5 0 5 6 0-6 5-6-5 0-5-6" />
        </g>
        <g stroke="#a8fcff" opacity=".57">
          <circle cx="278" cy="132" r="5" /><circle cx="289" cy="119" r="2" />
          <circle cx="95" cy="90" r="3" /><circle cx="89" cy="76" r="1.3" />
        </g>
        <path d="M0 159q23 0 34 32 18-57 35-43 2 17-10 36 25-16 31-6 3 13-13 24 41-7 75 48H0ZM400 132q-29 11-31 51-22-29-34-22-3 14 15 34-27-17-37-7-3 9 12 21-33 0-64 41h139Z" fill="#10234b" />
        <g className="bora-beacon__drift">
          <circle cx="200" cy="113" r="144" fill={`url(#${id}haze)`} className="bora-beacon__glow" />
          <g key={String(lit)} className="bora-beacon__pulse" stroke="#c0fff4" opacity="0">
            <ellipse cx="200" cy="112" rx="69" ry="42" /><ellipse cx="200" cy="112" rx="80" ry="52" />
          </g>
          <g className="bora-beacon__swim">
            <g stroke={`url(#${id}thread)`} strokeLinecap="round">
              <path className="bora-beacon__arm" strokeWidth="3" d="M161 118c11 25-33 19-18 45s-15 33-18 25M239 118c-12 24 34 24 20 44s14 22 13 37" />
              <path className="bora-beacon__arm" strokeWidth="7" d="M179 118c-23 23 24 25-3 53s5 26-2 40M223 118c22 24-26 33 3 55s-4 20 3 34" />
              <path className="bora-beacon__arm" strokeWidth="4" d="M198 119c26 30-16 30-1 50s-9 21-2 30" />
            </g>
            <g className="bora-beacon__cap">
              <ellipse cx="200" cy="119" rx="56" ry="17" fill="#8b88ed" />
              <path d="M141 113c0-35 23-66 59-66s59 31 59 66c0 14-16 19-24 9-6 15-24 17-35 4-11 13-29 11-35-4-8 10-24 5-24-9Z" fill={`url(#${id}bell)`} stroke="#dcfffc" strokeWidth="1.6" />
              <path d="M159 84q5-16 23-23" stroke="white" strokeWidth="5" strokeLinecap="round" />
              <g className="bora-beacon__eyes" fill="#253961">
                <ellipse cx="190" cy="98" rx="4" ry="6" /><ellipse cx="210" cy="98" rx="4" ry="6" />
              </g>
              <path d="M170 107h6m48 0h6" stroke="#f39bc9" strokeWidth="5" strokeLinecap="round" />
            </g>
          </g>
        </g>
        <path d="M0 194q35-6 60 27 10-33 23-29 7 4-1 24 16-14 25-6 16 20 47 24 68 12 117-6 44-20 77-16-4-23 6-27 13-3 17 23 9-29 29-32v74H0Z" fill="#0b1234" />
      </svg>
    </button>
  );
}

const css = `
.bora-beacon { display: block; width: 100%; padding: 0; border: 0; border-radius: 22px; overflow: hidden; background: #10234b; cursor: pointer; }
.bora-beacon > svg { display: block; width: 100%; height: auto; }
.bora-beacon:focus-visible { outline: 2px solid var(--bora-focus, #0e7490); outline-offset: 3px; }
.bora-beacon[aria-pressed=false] .bora-beacon__glow { opacity: .05; }
.bora-beacon[aria-pressed=false] .bora-beacon__swim { opacity: .64; }
.bora-beacon[aria-pressed=false] .bora-beacon__eyes { transform-origin: 200px 98px; transform: scaleY(.24); }
@media (prefers-reduced-motion: no-preference) {
  .bora-beacon__drift { transform: translate(clamp(-76px, calc(var(--dx, 0) * .42px), 76px), clamp(-22px, calc(var(--dy, 0) * .22px), 22px)); transition: transform 950ms cubic-bezier(.14,.78,.24,1); }
  .bora-beacon__eyes { translate: clamp(-7px, calc(var(--dx, 0) * .065px), 7px) clamp(-4px, calc(var(--dy, 0) * .05px), 4px); transition: translate 280ms ease-out, transform 380ms; transform-origin: 200px 98px; }
  .bora-beacon__cap { transform-origin: 200px 115px; animation: bora-bell 4s ease-in-out infinite; }
  .bora-beacon__glow, .bora-beacon__swim { transition: opacity 660ms; }
  .bora-beacon__swim { animation: bora-swim 4s ease-in-out infinite; }
  .bora-beacon__arm { transform-origin: 200px 120px; animation: bora-current 4s ease-in-out infinite; }
  .bora-beacon__arm:nth-child(2) { animation-delay: -.62s; }
  .bora-beacon__arm:nth-child(3) { animation-delay: -1.2s; }
  .bora-beacon__plankton { animation: bora-plankton 6s ease-in-out infinite alternate; }
  .bora-beacon[aria-pressed=true] .bora-beacon__pulse { transform-origin: 200px 112px; animation: bora-echo 1.6s ease-out; }
  @keyframes bora-echo { from { transform: scale(.6); opacity: .8; } to { transform: scale(2.5); opacity: 0; } }
  @keyframes bora-plankton { to { transform: translate(5px,-14px); opacity: .39; } }
  @keyframes bora-swim { 46% { transform: translateY(-12px); } }
  @keyframes bora-bell { 30% { transform: scale(.88,1.07); } 65% { transform: scale(1.04,.96); } }
  @keyframes bora-current { 35% { transform: skewX(-8deg) scaleX(.84); } 80% { transform: skewX(5deg); } }
}
`;
