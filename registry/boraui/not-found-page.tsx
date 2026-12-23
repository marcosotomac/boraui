"use client";

import type { ReactNode } from "react";
import { AgentMark } from "./agent-mark";

export type NotFoundPageProps = {
  title?: string;
  description?: ReactNode;
  /** The way back: a link home, a search field. */
  action: ReactNode;
  className?: string;
};

/** A missing page, with somebody already looking for it. */
export function NotFoundPage({ title = "The wind took this page", description = "The link may be old, or a letter went missing on the way.", action, className }: NotFoundPageProps) {
  return (
    <>
      <style href="bora-not-found-page" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-lost ${className}` : "bora-lost"}>
        <div className="bora-lost__scene" aria-hidden="true">
          <svg viewBox="0 0 1200 300" preserveAspectRatio="none">
            {[60, 130, 200, 262].map((y, index) => <path key={y} style={{ animationDuration: `${7 + index * 1.6}s`, animationDelay: `${index * -2.3}s` }} d={`M-40 ${y}c200-70 380 60 620 0s420-60 660 10`} />)}
          </svg>
          <span>4</span>
          <span className="bora-lost__one"><AgentMark name="Lost" character="puff" hue="blue" size={200} label={null} follow /></span>
          <span>4</span>
          <i /><i /><i />
        </div>
        <h1>{title}</h1>
        <p>{description}</p>
        {action}
      </div>
    </>
  );
}

const css = `
.bora-lost {
  /* bora tokens: set the --bora-* variables once to theme every component */
  --_ink: var(--bora-ink, #18181b);
  --_muted: var(--bora-muted, #68686f);
  --_surface: var(--bora-surface, #ffffff);
  --_subtle: var(--bora-subtle, rgb(24 24 27 / 0.05));
  --_edge: var(--bora-edge, rgb(0 0 0 / 0.07));
  --_line: var(--bora-line, #8c8c94);
  --_primary: var(--bora-primary, #18181b);
  --_on-primary: var(--bora-on-primary, #fafafa);
  --_focus: var(--bora-focus, #0e7490);
  --_danger: var(--bora-danger, #b42318);
  --_success: var(--bora-success, #18794e);
  --_warning: var(--bora-warning, #8a5a00);
  --_info: var(--bora-info, #1d5fae);
  --_chart: var(--bora-chart, #257de0);
  --_radius: var(--bora-radius, 10px);
  --_radius-card: var(--bora-radius-card, 18px);
  --_ease: cubic-bezier(0.22, 1, 0.36, 1);
  --_shadow: 0 0 0 1px var(--_edge), 0 1px 2px rgb(0 0 0 / 0.03), 0 10px 28px -14px rgb(0 0 0 / 0.1);
  --_shadow-float: 0 0 0 1px var(--_edge), 0 4px 12px -2px rgb(0 0 0 / 0.06), 0 24px 48px -12px rgb(0 0 0 / 0.18);
}
:where(.dark, [data-theme="dark"]) .bora-lost {
  --_ink: var(--bora-ink, #f1f1f3);
  --_muted: var(--bora-muted, #a0a0a8);
  --_surface: var(--bora-surface, #1b1b1e);
  --_subtle: var(--bora-subtle, rgb(255 255 255 / 0.07));
  --_edge: var(--bora-edge, rgb(255 255 255 / 0.08));
  --_line: var(--bora-line, #74747d);
  --_primary: var(--bora-primary, #f1f1f3);
  --_on-primary: var(--bora-on-primary, #18181b);
  --_focus: var(--bora-focus, #22b8d6);
  --_danger: var(--bora-danger, #ff9385);
  --_success: var(--bora-success, #5fcf9a);
  --_warning: var(--bora-warning, #e8b44a);
  --_info: var(--bora-info, #7db8f7);
  --_chart: var(--bora-chart, #338ced);
  --_shadow: 0 0 0 1px var(--_edge), inset 0 1px 0 rgb(255 255 255 / 0.03), 0 10px 28px -14px rgb(0 0 0 / 0.5);
  --_shadow-float: 0 0 0 1px var(--_edge), inset 0 1px 0 rgb(255 255 255 / 0.04), 0 24px 48px -12px rgb(0 0 0 / 0.7);
}
.bora-lost { box-sizing: border-box; display: grid; align-content: center; justify-items: center; width: 100%; min-height: 560px; padding: 40px 20px 56px; overflow: hidden; background: var(--_surface); color: var(--_ink); font-size: 16px; line-height: 25px; text-align: center; container-type: inline-size; }
.bora-lost__scene { position: relative; display: flex; align-items: center; justify-content: center; width: 100cqw; height: clamp(190px, 34cqw, 340px); }
.bora-lost__scene > svg { position: absolute; inset: 0; width: 100%; height: 100%; fill: none; stroke: color-mix(in srgb, var(--_ink) 16%, transparent); stroke-width: 2; stroke-linecap: round; }
.bora-lost__scene > svg path { vector-effect: non-scaling-stroke; stroke-dasharray: 320 580; animation: bora-lost-wind 8s linear infinite; }
.bora-lost__scene > span { position: relative; font-size: clamp(110px, 27cqw, 270px); font-weight: 550; line-height: 1; letter-spacing: -0.06em; animation: bora-lost-lean 5s ease-in-out infinite; transform-origin: 50% 90%; }
.bora-lost__scene > span:nth-of-type(3) { animation-delay: -1.7s; }
.bora-lost__scene > .bora-lost__one { width: clamp(100px, 25cqw, 250px); margin-inline: clamp(2px, 1.2cqw, 12px); line-height: 0; animation: bora-lost-float 6s ease-in-out infinite; }
.bora-lost__one .bora-mark { width: 100% !important; height: auto !important; aspect-ratio: 1; }
.bora-lost__scene i { position: absolute; top: 40%; left: 0; width: 22px; height: 28px; border-radius: 10px 3px 10px 3px; background: var(--_surface); box-shadow: var(--_shadow-float); animation: bora-lost-page 9s linear infinite; }
.bora-lost__scene i:nth-of-type(2) { top: 62%; width: 16px; height: 20px; animation-duration: 12s; animation-delay: -5s; }
.bora-lost__scene i:nth-of-type(3) { top: 18%; width: 18px; height: 23px; animation-duration: 10.500s; animation-delay: -7.500s; }
.bora-lost h1 { margin: 18px 0 8px; font-size: clamp(28px, 5cqw, 46px); font-weight: 500; line-height: 1.1; letter-spacing: -0.04em; text-wrap: balance; }
.bora-lost p { max-width: 30em; margin: 0 0 24px; color: var(--_muted); text-wrap: pretty; }
@keyframes bora-lost-wind { from { stroke-dashoffset: 900; } to { stroke-dashoffset: 0; } }
@keyframes bora-lost-lean { 50% { transform: skewX(-5deg) translateX(4px); } }
@keyframes bora-lost-float { 0%, 100% { transform: rotate(-3deg); } 50% { transform: translateY(-16px) rotate(4deg); } }
@keyframes bora-lost-page { 0% { transform: translate(-60px, 20px) rotate(-40deg); } 30% { transform: translate(30cqw, -34px) rotate(60deg); } 65% { transform: translate(66cqw, 30px) rotate(200deg); } 100% { transform: translate(calc(100cqw + 60px), -20px) rotate(330deg); } }
@media (prefers-reduced-motion: reduce) { .bora-lost__scene * { animation: none !important; } .bora-lost__scene i { display: none; } }
`;
