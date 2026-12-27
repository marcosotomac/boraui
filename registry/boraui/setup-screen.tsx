"use client";

import { useEffect, useId, useRef, type CSSProperties, type ReactNode } from "react";
import { AgentMark, type AgentCharacter, type AgentHue } from "./agent-mark";
import { Button } from "./button";

export type SetupStep = {
  id: string;
  label: string;
  title: string;
  description: ReactNode;
  content: ReactNode;
  /** Enough to go on. */
  ready?: boolean;
  /** People may leave it for later. */
  optional?: boolean;
};

export type SetupScreenProps = {
  title: ReactNode;
  /** Three to six. */
  steps: SetupStep[];
  /** The index of the open step. The length of steps means they have arrived. */
  at: number;
  onMove: (at: number) => void;
  /** Who walks with them. */
  guide?: { name: string; character?: AgentCharacter; hue?: AgentHue };
  /** Shown at the top of the hill, once everything is ready. */
  arrival: ReactNode;
  className?: string;
};

const ridge = (x: number) => 84 - 58 * (x / 100) ** 1.15 - 6 * Math.sin(x / 11);
const hill = Array.from({ length: 51 }, (_, i) => `${i ? "L" : "M"}${i * 2} ${ridge(i * 2).toFixed(2)}`).join("");

/** The first minutes in an app, walked together. Every step climbs a bit more of the hill, and the view opens at the top. */
export function SetupScreen({ title, steps, at, onMove, guide = { name: "Guide", character: "puff", hue: "blue" }, arrival, className }: SetupScreenProps) {
  const id = useId();
  const panel = useRef<HTMLElement>(null);
  const seen = useRef(at);
  // Every step is new on the page, so whoever uses a keyboard is taken to it
  useEffect(() => {
    if (seen.current !== at) panel.current?.focus({ preventScroll: true });
    seen.current = at;
  }, [at]);
  const arrived = at >= steps.length;
  const step = steps[Math.min(at, steps.length - 1)];
  const spot = (i: number) => 9 + (i / steps.length) * 80;
  const x = spot(Math.min(at, steps.length));
  return (
    <>
      <style href="bora-setup-screen" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-setup ${className}` : "bora-setup"} data-arrived={arrived || undefined} style={{ "--way": Math.min(1, at / steps.length) } as CSSProperties}>
        <div className="bora-setup__view">
          <h1>{title}</h1>
          <i className="bora-setup__sun" aria-hidden="true" />
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 70C20 52 34 58 52 44S82 30 100 34V100H0Z" /><path d={`${hill}V100H0Z`} /><path className="bora-setup__walked" d={hill} style={{ clipPath: `inset(-20% ${100 - x}% 0 0)` }} /></svg>
          <ol aria-label="Steps">
            {steps.map((item, i) => (
              <li key={item.id} data-done={i < at || undefined} style={{ left: `${spot(i)}%`, top: `${ridge(spot(i))}%` }}>
                <button type="button" aria-label={item.label} aria-current={i === at ? "step" : undefined} disabled={i > at} onClick={() => onMove(i)}><svg viewBox="0 0 20 26" aria-hidden="true"><path d="M4 25V3" /><path d="M4 3.500c4-3 7 2 13-.5v8.500c-6 2.500-9-2.500-13 .5Z" /></svg><span>{item.label}</span></button>
              </li>
            ))}
          </ol>
          <span className="bora-setup__guide" aria-hidden="true" style={{ left: `${x}%`, top: `${ridge(x)}%` }}><AgentMark key={at} {...guide} size={58} status={arrived ? "success" : undefined} label={null} follow /></span>
        </div>
        <section ref={panel} tabIndex={-1} key={arrived ? "arrival" : step.id} className="bora-setup__step" aria-labelledby={arrived ? undefined : id} aria-label={arrived ? "Ready" : undefined}>
          {arrived ? arrival : (
            <>
              <p className="bora-setup__count">{at + 1} of {steps.length}</p>
              <h2 id={id}>{step.title}</h2>
              <p>{step.description}</p>
              <div className="bora-setup__content">{step.content}</div>
              <footer>
                {at > 0 ? <Button variant="ghost" size="lg" onClick={() => onMove(at - 1)}>Back</Button> : <span />}
                <span>{step.optional && !step.ready && <Button variant="ghost" size="lg" onClick={() => onMove(at + 1)}>Later</Button>}<Button size="lg" disabled={step.ready === false} onClick={() => onMove(at + 1)}>{at === steps.length - 1 ? "Finish" : "Continue"}</Button></span>
              </footer>
            </>
          )}
        </section>
      </div>
    </>
  );
}

const css = `
.bora-setup {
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
:where(.dark, [data-theme="dark"]) .bora-setup {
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
.bora-setup { box-sizing: border-box; width: 100%; min-height: 100%; padding: 8px 8px 40px; background: var(--_surface); color: var(--_ink); font-size: 15px; line-height: 23px; text-align: start; container-type: inline-size; }
.bora-setup :is(h1, h2, p, ol) { margin: 0; padding: 0; color: inherit; list-style: none; }
.bora-setup__view { position: relative; height: clamp(230px, 33cqw, 350px); overflow: hidden; border-radius: 44px 14px 44px 14px; background: linear-gradient(#8fc3ef, #d3e8f8 62%, #fdf1d6); }
.bora-setup__view > h1 { position: relative; z-index: 1; max-width: 9em; padding: clamp(18px, 3cqw, 36px) clamp(18px, 3.500cqw, 42px); color: #17345a; font-size: clamp(27px, 4.400cqw, 52px); font-weight: 500; line-height: 1.02; letter-spacing: -0.05em; text-wrap: balance; }
.bora-setup__view > svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.bora-setup__view > svg path { fill: #a9cbb4; }
.bora-setup__view > svg path + path { fill: #5f9a82; }
.bora-setup__view > svg .bora-setup__walked { overflow: visible; fill: none; stroke: #fff; stroke-dasharray: 1 9; stroke-linecap: round; stroke-width: 4; vector-effect: non-scaling-stroke; transition: clip-path 1200ms var(--_ease); }
.bora-setup__sun { position: absolute; top: 14%; right: 9%; width: clamp(44px, 7cqw, 78px); aspect-ratio: 1; border-radius: 50%; background: #fff4cd; box-shadow: 0 0 60px 14px #ffe9a8; transform: translateY(calc((1 - var(--way)) * 190%)); transition: transform 1400ms var(--_ease); }
.bora-setup__view > ol { position: absolute; inset: 0; }
.bora-setup__view li { position: absolute; margin: 0; }
.bora-setup__view li button { position: absolute; top: -28px; left: -8px; display: grid; justify-items: start; margin: 0; padding: 0; border: 0; background: none; color: #fff; font: inherit; font-size: 13px; line-height: 17px; cursor: pointer; }
.bora-setup__view li button:disabled { cursor: default; }
.bora-setup__view li button:focus-visible { outline: 2px solid #17345a; outline-offset: 4px; border-radius: 6px; }
.bora-setup__view li button svg { width: 24px; height: 31px; fill: #dfe9e2; stroke: #2f6552; stroke-linecap: round; stroke-width: 1.800; }
.bora-setup__view li button svg path + path { stroke: none; transform-origin: 4px 8px; transition: fill 420ms; }
.bora-setup__view li[data-done] button svg path + path { fill: #ffcf5c; animation: bora-setup-wave 1.600s ease-in-out infinite alternate; }
.bora-setup__view li button span { margin-top: 15px; padding: 1px 9px; border-radius: 11px 4px 11px 4px; background: #255646; white-space: nowrap; translate: calc(-50% + 8px) 0; }
.bora-setup__guide { position: absolute; width: 58px; height: 58px; margin: -51px 0 0 4px; transition: left 1200ms var(--_ease), top 1200ms var(--_ease); }
.bora-setup__guide > .bora-mark { animation: bora-setup-hop 300ms ease-in-out 4 alternate; }
.bora-setup__step { box-sizing: border-box; width: min(100%, 640px); margin: 0 auto; padding: clamp(26px, 4cqw, 48px) 12px 0; animation: bora-setup-in 640ms var(--_ease) 180ms backwards; }
.bora-setup .bora-setup__count { color: var(--_muted); font-size: 13px; }
.bora-setup__step > h2 { margin: 4px 0 8px; font-size: clamp(26px, 3.400cqw, 36px); font-weight: 500; line-height: 1.1; letter-spacing: -0.045em; text-wrap: balance; }
.bora-setup__step > p:not(.bora-setup__count) { color: var(--_muted); text-wrap: pretty; }
.bora-setup__content { margin: 26px 0; }
.bora-setup__step > footer, .bora-setup__step > footer > span { display: flex; justify-content: space-between; gap: 8px; }
@container (max-width: 620px) { .bora-setup__view li button span { display: none; } .bora-setup__view li:has([aria-current]) button span { display: block; } }
@keyframes bora-setup-in { from { opacity: 0; transform: translateY(16px); } }
@keyframes bora-setup-wave { from { transform: skewY(-5deg); } to { transform: skewY(6deg); } }
@keyframes bora-setup-hop { from { transform: none; } to { transform: translateY(-9px) rotate(5deg); } }
@media (pointer: coarse) { .bora-setup__view li button::after { content: ""; position: absolute; inset: -8px -12px; } }
@media (prefers-reduced-motion: reduce) { .bora-setup * { animation: none !important; transition: none !important; } }
`;
