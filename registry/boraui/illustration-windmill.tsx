"use client";

import type { CSSProperties } from "react";
import { AgentMark } from "./agent-mark";
import { AiLogo, type AiBrand } from "./ai-logo";

export type IllustrationWindmillProps = {
  /** Five to eight models, one on each sail. */
  brands?: AiBrand[];
  /** Describes the picture. Pass null when the text beside it already does. */
  label?: string | null;
  className?: string;
};

/** A mill whose sails are the models you can choose. The wind picks up when someone comes near. */
export function IllustrationWindmill({ brands = ["claude", "openai", "gemini", "deepseek", "kimi", "mistral"], label = "A windmill turning with a different AI model on each sail", className }: IllustrationWindmillProps) {
  return (
    <>
      <style href="bora-illustration-windmill" precedence="default">
        {css}
      </style>
      <div role={label ? "img" : undefined} aria-label={label ?? undefined} aria-hidden={label ? undefined : true} className={className ? `bora-mill ${className}` : "bora-mill"} style={{ "--count": brands.length } as CSSProperties}>
        <svg viewBox="0 0 400 280" preserveAspectRatio="xMidYMax slice" fill="none">
          <path className="bora-mill__wind" d="M-20 62c60-26 100 22 170 2s110-22 270-4M-30 118c80-20 120 22 200 6s130-20 260 0M-20 176c60-14 110 14 180 0s120-14 270 2" />
          <path d="M0 236c70-34 130-30 200-14s130 18 200-10v68H0Z" fill="#3d9c8d" />
          <path d="M178 262l14-120h16l14 120Z" fill="#fff6e4" /><path d="M200 142h8l14 120h-18Z" fill="#e9d9bd" />
          <path d="M193 262v-17c0-4 3-8 7-8s7 4 7 8v17Z" fill="#8c5a3c" />
          <path d="M0 258c90-26 150-10 220 0s120 8 180-8v30H0Z" fill="#247a70" />
        </svg>
        <div className="bora-mill__wheel">
          {brands.map((brand, index) => (
            <div key={brand} style={{ "--turn": `${(index / brands.length) * 360}deg` } as CSSProperties}>
              <span><AiLogo brand={brand} size={25} label={null} /></span>
            </div>
          ))}
        </div>
        <span className="bora-mill__hub"><AgentMark name="Mill" character="pebble" hue="ink" size={44} label={null} follow /></span>
      </div>
    </>
  );
}

const css = `
.bora-mill { --_reach: min(27cqw, 105px); position: relative; width: 100%; aspect-ratio: 10 / 7; overflow: hidden; border-radius: 26px 10px 26px 10px; background: linear-gradient(#2f8fe8, #79c6f4 48%, #ffe3b0 92%); container-type: inline-size; }
.bora-mill > svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.bora-mill__wind { stroke: #fff; stroke-width: 2.5; stroke-linecap: round; stroke-dasharray: 90 160; opacity: 0.5; animation: bora-mill-wind 6s linear infinite; }
.bora-mill__wheel, .bora-mill__hub { position: absolute; top: 47%; left: 50%; }
.bora-mill__wheel { width: 0; height: 0; animation: bora-mill-turn 26s linear infinite; }
.bora-mill__wheel > div { position: absolute; width: 0; height: 0; transform: rotate(var(--turn)); }
.bora-mill__wheel > div::before { content: ""; position: absolute; bottom: 0; left: -2px; width: 4px; height: var(--_reach); border-radius: 2px; background: linear-gradient(#fff6e4, #d8bf97); }
.bora-mill__wheel span { position: absolute; bottom: calc(var(--_reach) - 26px); left: -26px; display: grid; place-items: center; width: 52px; height: 52px; border-radius: 22px 8px 22px 8px; background: linear-gradient(150deg, #fff, #eef5ff); color: #18181b; box-shadow: inset 0 1px 0 #fff, 0 12px 22px -10px rgb(13 48 94 / 0.5); }
.bora-mill__wheel svg { animation: bora-mill-upright 26s linear infinite; rotate: calc(var(--turn) * -1); }
.bora-mill__hub { display: grid; margin: -22px; filter: drop-shadow(0 6px 8px rgb(13 48 94 / 0.35)); }
@keyframes bora-mill-turn { to { transform: rotate(1turn); } }
@keyframes bora-mill-upright { to { transform: rotate(-1turn); } }
@keyframes bora-mill-wind { to { stroke-dashoffset: -250; } }
@media (prefers-reduced-motion: reduce) { .bora-mill * { animation: none; } }
`;
