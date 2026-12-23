"use client";

import type { CSSProperties } from "react";
import { AgentMark } from "./agent-mark";
import { AppLogo, type AppName } from "./app-logo";

export type IllustrationKitesProps = {
  /** Three to five apps, each one on a kite. */
  apps?: AppName[];
  /** Describes the picture. Pass null when the text beside it already does. */
  label?: string | null;
  className?: string;
};

/** Angle and length of each string. */
const STRINGS = [[-52, 156], [-27, 176], [1, 142], [28, 178], [53, 158]];
const PAPER = [["#fff", "#ffe2d3"], ["#fff", "#e4e0ff"], ["#fff", "#fff0c4"], ["#fff", "#d9f1ff"], ["#fff", "#ffdbe7"]];

/** An agent flying the apps it holds as kites, at the end of the day. */
export function IllustrationKites({ apps = ["gmail", "slack", "notion", "google-calendar", "stripe"], label = "A small creature flying its connected apps as kites", className }: IllustrationKitesProps) {
  const strings = apps.length === 4 ? STRINGS.filter((_, index) => index !== 2) : STRINGS.slice(Math.floor((5 - apps.length) / 2));
  return (
    <>
      <style href="bora-illustration-kites" precedence="default">
        {css}
      </style>
      <div role={label ? "img" : undefined} aria-label={label ?? undefined} aria-hidden={label ? undefined : true} className={className ? `bora-kites ${className}` : "bora-kites"}>
        <i /><i />
        <svg viewBox="0 0 400 280" preserveAspectRatio="xMidYMax slice"><path d="M0 238c90-34 190-26 260-6s100 8 140-6v60H0Z" fill="#a13f63" /><path d="M0 262c100-26 180-22 250-6s110 6 150-4v34H0Z" fill="#6f2a52" /></svg>
        <div className="bora-kites__sky">
          {apps.slice(0, 5).map((app, index) => (
            <div key={app} style={{ "--angle": `${strings[index][0]}deg`, "--length": `${strings[index][1]}px`, "--late": `${index * -1.3}s`, "--from": PAPER[index][0], "--to": PAPER[index][1] } as CSSProperties}>
              <svg viewBox="0 0 20 100" preserveAspectRatio="none"><path d="M10 100C16 66 5 34 10 0" /></svg>
              <span>
                <AppLogo app={app} size={26} label={null} />
                <svg viewBox="0 0 24 46" width="24" height="46"><path d="M12 0c-9 10 8 14 0 24s5 12-2 21" /></svg>
              </span>
            </div>
          ))}
        </div>
        <span className="bora-kites__pilot"><AgentMark name="Kites" character="sprout" hue="ink" size={58} label={null} look={[0.1, -1]} /></span>
      </div>
    </>
  );
}

const css = `
.bora-kites { position: relative; width: 100%; aspect-ratio: 10 / 7; overflow: hidden; border-radius: 26px 10px 26px 10px; background: linear-gradient(#6a5be0, #ee7aa8 46%, #ffc48a 82%); container-type: inline-size; }
.bora-kites > svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.bora-kites > i { position: absolute; top: 58%; left: 58%; width: 92px; height: 92px; border-radius: 50%; background: #fff0cd; box-shadow: 0 0 70px 26px rgb(255 226 170 / 0.75); }
.bora-kites > i + i { top: 12%; left: 8%; width: 150px; height: 26px; background: #fff; box-shadow: none; filter: blur(14px); opacity: 0.4; animation: bora-kites-cloud 16s ease-in-out infinite alternate; }
.bora-kites__sky, .bora-kites__pilot { position: absolute; bottom: 14%; left: 50%; }
.bora-kites__sky { transform: scale(clamp(0.66, calc(100cqw / 420px), 1.7)); }
.bora-kites__sky > div { position: absolute; bottom: 24px; left: -10px; width: 20px; height: var(--length); transform: rotate(var(--angle)); transform-origin: 50% 100%; animation: bora-kites-sway 5.2s ease-in-out var(--late) infinite; }
.bora-kites__sky > div > svg { display: block; width: 100%; height: 100%; fill: none; stroke: #fff; stroke-width: 1.3; opacity: 0.75; }
.bora-kites__sky path { vector-effect: non-scaling-stroke; }
.bora-kites__sky span { position: absolute; top: -34px; left: -18px; display: grid; place-items: center; width: 56px; height: 56px; border-radius: 26px 8px 26px 8px; background: linear-gradient(140deg, var(--from), var(--to)); color: #18181b; box-shadow: inset 0 1px 0 #fff, 0 16px 26px -10px rgb(74 20 74 / 0.5); transform: rotate(calc(var(--angle) * -0.75)); animation: bora-kites-tilt 3.7s ease-in-out var(--late) infinite; transition: scale 500ms cubic-bezier(0.34, 1.5, 0.5, 1); }
.bora-kites__sky span > svg:last-child { position: absolute; top: 50px; left: 34px; z-index: -1; fill: none; stroke: var(--to); stroke-width: 4; stroke-linecap: round; }
.bora-kites__pilot { display: grid; margin-left: -29px; margin-bottom: -20px; filter: drop-shadow(0 8px 8px rgb(74 20 74 / 0.4)); transform-origin: 50% 100%; animation: bora-kites-pull 2.6s ease-in-out infinite; }
@keyframes bora-kites-sway { 0%, 100% { transform: rotate(calc(var(--angle) - 3deg)); } 50% { transform: rotate(calc(var(--angle) + 4deg)) scaleY(1.04); } }
@keyframes bora-kites-tilt { 0%, 100% { transform: rotate(calc(var(--angle) * -0.75 - 7deg)); } 50% { transform: rotate(calc(var(--angle) * -0.75 + 6deg)); } }
@keyframes bora-kites-pull { 50% { transform: translateY(-3px) scale(0.97, 1.05); } }
@keyframes bora-kites-cloud { to { transform: translateX(90px); } }
@media (hover: hover) { .bora-kites:hover .bora-kites__sky span { scale: 1.1; } }
@media (prefers-reduced-motion: reduce) { .bora-kites * { animation: none !important; transition: none !important; } }
`;
