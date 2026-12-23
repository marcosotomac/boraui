"use client";

import { useEffect, useId, useState, type ReactNode } from "react";

export type BlueprintStep = {
  id: string;
  title: string;
  detail?: string;
  logo?: ReactNode;
};

export type BlueprintPageProps = {
  header?: ReactNode;
  title: string;
  description?: ReactNode;
  /** Exactly six. Each one draws a part: body, wing, tail, wheels, cockpit and propeller. */
  steps: BlueprintStep[];
  /** The steps already done. */
  done: string[];
  onDoneChange: (done: string[]) => void;
  /** Who flies it. An Agent Mark looks good. */
  pilot?: ReactNode;
  /** Words of the button when every part is there. */
  launchLabel?: string;
  /** Called when the plane leaves the ground. */
  onLaunch?: () => void;
  footer?: ReactNode;
  className?: string;
};

// A small plane, seen from the side. One entry for each step
const parts = [
  ["M120 250C150 205 250 190 340 188H520C600 190 680 205 735 222V240C650 268 520 292 380 296 250 298 150 292 120 250Z", "M172 218C168 240 170 266 178 282M560 192C556 220 556 256 562 280"],
  ["M300 250H566C584 250 584 270 566 273L326 278C292 278 286 252 300 250Z", "M352 250V276M430 250V275M508 250V274"],
  ["M652 208 706 112C712 100 742 100 742 114L735 226Z", "M640 226H772Q784 233 770 240H652Z", "M700 128V216"],
  ["M268 292 248 344M306 294 262 344", "M279 360A26 26 0 1 1 227 360 26 26 0 1 1 279 360Z", "M262 360A9 9 0 1 1 244 360 9 9 0 1 1 262 360Z", "M700 246 710 262M720 272A10 10 0 1 1 700 272 10 10 0 1 1 720 272Z"],
  ["M332 188C346 132 446 130 474 189", "M372 150V188M436 148V188"],
  ["M122 232Q88 250 122 268Z", "M104 162C114 190 114 226 107 248H101C94 226 94 190 104 162ZM104 338C94 310 94 274 101 252H107C114 274 114 310 104 338Z"],
];

/** The first steps as a drawing. Each one adds a part, and the last one lets it fly. */
export function BlueprintPage({ header, title, description, steps, done, onDoneChange, pilot, launchLabel = "Take off", onLaunch, footer, className }: BlueprintPageProps) {
  const id = useId();
  const [away, setAway] = useState(false);
  const ready = steps.length > 0 && steps.every((step) => done.includes(step.id));
  useEffect(() => { if (!ready) setAway(false); }, [ready]);

  return (
    <>
      <style href="bora-blueprint-page" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-plan-page ${className}` : "bora-plan-page"} data-ready={ready || undefined} data-away={away || undefined}>
        {header}
        <div className="bora-plan-page__sheet">
          <div className="bora-plan-page__intro">
            <h1>{title}</h1>
            {description && <p>{description}</p>}
          </div>
          <div className="bora-plan-page__field" aria-hidden="true">
            <div className="bora-plan-page__plane">
              <svg viewBox="0 0 860 460">
                <g transform="translate(850 0) scale(-1 1)">
                  {parts.map((part, index) => (
                    <g key={index} data-done={(steps[index] && done.includes(steps[index].id)) || undefined} className={index === 5 ? "bora-plan-page__blades" : undefined}>
                      {part.map((d) => <path key={d} className="bora-plan-page__ghost" d={d} />)}
                      {part.map((d) => <path key={d} pathLength={1} d={d} />)}
                    </g>
                  ))}
                </g>
              </svg>
              {pilot && <span className="bora-plan-page__pilot" data-done={(steps[4] && done.includes(steps[4].id)) || undefined}>{pilot}</span>}
            </div>
            <i className="bora-plan-page__ground" />
            <svg className="bora-plan-page__wind" viewBox="0 0 860 460"><path pathLength={1} d="M20 380C240 400 420 360 560 270S760 90 840 40" /><path pathLength={1} d="M60 420C290 430 480 380 610 290S800 130 855 90" /><path pathLength={1} d="M10 330C200 350 370 310 500 226S690 60 780 6" /></svg>
          </div>
          <div className="bora-plan-page__side">
            <fieldset>
              <legend>What is left to do</legend>
              {steps.map((step, index) => (
                <label key={step.id} htmlFor={`${id}-${index}`}>
                  <input id={`${id}-${index}`} type="checkbox" checked={done.includes(step.id)} onChange={(event) => onDoneChange(event.target.checked ? [...done, step.id] : done.filter((one) => one !== step.id))} />
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 2.500h11q2.500 0 2.500 2.500v8.500q0 8-8 8H5q-2.500 0-2.500-2.500V10.500q0-8 5.500-8Z" /><path pathLength={1} d="M7 13c1.700.8 2.700 1.900 3.300 3.300C11.800 12.500 14 9.800 17.300 7.700" /></svg>
                  <span><strong>{step.title}</strong>{step.detail && <small>{step.detail}</small>}</span>
                  {step.logo && <span aria-hidden="true">{step.logo}</span>}
                </label>
              ))}
            </fieldset>
            <div className="bora-plan-page__go">
              <p role="status">{away ? "It’s in the air." : ready ? "Every part is in place." : `${steps.filter((step) => done.includes(step.id)).length} of ${steps.length} parts`}</p>
              <button type="button" disabled={!ready} onClick={() => { if (!away) onLaunch?.(); setAway(!away); }}>{away ? "Bring it back" : launchLabel}</button>
            </div>
          </div>
        </div>
        {footer && <footer>{footer}</footer>}
      </div>
    </>
  );
}

const css = `
.bora-plan-page {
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
:where(.dark, [data-theme="dark"]) .bora-plan-page {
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
.bora-plan-page { display: flex; flex-direction: column; box-sizing: border-box; width: 100%; min-width: 0; min-height: 100%; overflow: clip; background: var(--_surface); color: var(--_ink); font-size: 16px; line-height: 25px; text-align: start; container-type: inline-size; }
.bora-plan-page :is(h1, p) { margin: 0; }
.bora-plan-page__sheet { flex: 1; display: grid; gap: 20px; margin: 10px; padding: 36px 20px 20px; border-radius: 52px 16px 52px 16px; overflow: clip; background: repeating-linear-gradient(#0000 0 39px, rgb(255 255 255 / 0.045) 39px 40px), repeating-linear-gradient(90deg, #0000 0 39px, rgb(255 255 255 / 0.045) 39px 40px), #1a3752; color: #fff; }
.bora-plan-page h1 { max-width: 11em; font-size: clamp(36px, 5.4cqw, 68px); font-weight: 500; line-height: 1.03; letter-spacing: -0.055em; text-wrap: balance; }
.bora-plan-page__intro p { max-width: 26em; margin-top: 14px; color: #d3e0eb; text-wrap: pretty; }
.bora-plan-page__field { position: relative; align-self: center; min-width: 0; aspect-ratio: 860 / 460; }
.bora-plan-page__plane { position: absolute; inset: 0; transform-origin: 30% 80%; }
.bora-plan-page svg { fill: none; stroke-linecap: round; stroke-linejoin: round; }
.bora-plan-page__plane > svg { display: block; width: 100%; height: 100%; overflow: visible; stroke: #eaf2f9; stroke-width: 2.6; }
.bora-plan-page__plane path { fill: #2b5578; stroke-dasharray: 1; stroke-dashoffset: 1; fill-opacity: 0; transition: stroke-dashoffset 500ms var(--_ease), fill-opacity 300ms; }
.bora-plan-page__plane g[data-done] path { stroke-dashoffset: 0; fill-opacity: 1; transition: stroke-dashoffset 1300ms var(--_ease), fill-opacity 700ms 500ms; }
.bora-plan-page__plane path.bora-plan-page__ghost { fill: none; stroke: #9db8cf; stroke-width: 1.3; stroke-dasharray: 3 8; stroke-dashoffset: 0; opacity: 0.7; transition: opacity 500ms; }
.bora-plan-page__plane g[data-done] .bora-plan-page__ghost { opacity: 0; }
.bora-plan-page__plane g:nth-of-type(2) path:not(.bora-plan-page__ghost) { fill: #f0b04f; stroke: #fff3da; }
.bora-plan-page__plane g:nth-of-type(5) path:not(.bora-plan-page__ghost) { fill: none; }
.bora-plan-page__blades { transform-origin: 104px 250px; }
[data-ready] .bora-plan-page__blades { animation: bora-plan-blades 900ms ease-in-out infinite; }
[data-away] .bora-plan-page__blades { animation-duration: 130ms; }
.bora-plan-page__pilot { position: absolute; top: 30.500%; left: 50.500%; display: grid; width: 7%; translate: 0 40px; opacity: 0; transition: translate 720ms var(--_ease), opacity 260ms; }
.bora-plan-page__pilot > * { width: 100% !important; height: auto !important; }
.bora-plan-page__pilot[data-done] { translate: 0; opacity: 1; transition: translate 900ms 700ms cubic-bezier(0.3, 1.5, 0.5, 1), opacity 260ms 700ms; }
.bora-plan-page__ground { position: absolute; right: 2%; bottom: 15.500%; left: 2%; height: 2px; border-radius: 2px; background: #9db8cf; transition: opacity 600ms, scale 900ms var(--_ease); }
[data-away] .bora-plan-page__ground { opacity: 0.35; scale: 0.7 1; }
[data-away] .bora-plan-page__plane { animation: bora-plan-fly 2.800s cubic-bezier(0.6, 0, 0.8, 0.5) forwards; }
.bora-plan-page:not([data-away])[data-ready] .bora-plan-page__plane { animation: bora-plan-hum 420ms 1400ms ease-in-out infinite; }
.bora-plan-page__wind { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; stroke: #f0b04f; stroke-width: 2.4; }
.bora-plan-page__wind path { stroke-dasharray: 0.34 1.6; stroke-dashoffset: 0.35; opacity: 0; }
[data-away] .bora-plan-page__wind path { opacity: 1; animation: bora-plan-wind 1500ms 1300ms ease-in both; }
[data-away] .bora-plan-page__wind path:nth-child(2) { animation-delay: 1420ms; }
[data-away] .bora-plan-page__wind path:nth-child(3) { animation-delay: 1500ms; }
.bora-plan-page__side { display: grid; align-content: end; gap: 14px; min-width: 0; }
.bora-plan-page fieldset { display: grid; gap: 6px; min-width: 0; margin: 0; padding: 0; border: 0; }
.bora-plan-page :is(legend, input) { position: absolute; width: 1px; height: 1px; margin: 0; overflow: hidden; clip-path: inset(50%); }
.bora-plan-page label { position: relative; display: flex; align-items: center; gap: 13px; min-height: 58px; box-sizing: border-box; padding: 9px 16px 9px 14px; border-radius: 22px 8px 22px 8px; background: #234665; cursor: pointer; transition: background-color 260ms; }
.bora-plan-page label:has(:checked) { background: #2e5a7f; }
.bora-plan-page label:has(:focus-visible) { outline: 2px solid #f0b04f; outline-offset: 2px; }
.bora-plan-page label > svg { flex: none; width: 24px; stroke: #b9cddd; stroke-width: 1.700; }
.bora-plan-page label > svg path { transition: fill 300ms, stroke 300ms, stroke-dashoffset 420ms var(--_ease); }
.bora-plan-page label > svg path + path { stroke: #22303f; stroke-width: 2.4; stroke-dasharray: 1; stroke-dashoffset: 1; opacity: 0; }
.bora-plan-page :checked + svg path:first-child { fill: #f0b04f; stroke: #f0b04f; }
.bora-plan-page :checked + svg path + path { stroke-dashoffset: 0; opacity: 1; }
.bora-plan-page label > span:nth-of-type(1) { flex: 1; min-width: 0; }
.bora-plan-page label > span:nth-of-type(2) { display: grid; flex: none; }
.bora-plan-page strong { display: block; font-size: 15px; font-weight: 550; letter-spacing: -0.015em; line-height: 20px; }
.bora-plan-page small { display: block; color: #cbdae6; font-size: 13px; line-height: 18px; }
.bora-plan-page__go { display: flex; align-items: center; justify-content: space-between; gap: 14px; }
.bora-plan-page__go p { color: #d3e0eb; font-size: 14px; }
.bora-plan-page__go button { min-height: 48px; margin: 0; padding: 0 24px; border: 0; border-radius: 21px 7px 21px 7px; background: #f0b04f; color: #22303f; font: inherit; font-weight: 550; cursor: pointer; transition: scale 300ms var(--_ease), background-color 300ms, color 300ms; }
.bora-plan-page__go button:disabled { background: #2e5a7f; color: #cbdae6; cursor: default; }
.bora-plan-page__go button:not(:disabled):active { scale: 0.95; }
.bora-plan-page__go button:focus-visible { outline: 2px solid #fff; outline-offset: 3px; }
.bora-plan-page footer { padding: 6px 30px 26px; color: var(--_muted); font-size: 13px; line-height: 20px; }
@container (min-width: 860px) {
  .bora-plan-page__sheet { grid-template-columns: minmax(0, 1fr) 350px; grid-template-rows: auto minmax(0, 1fr); column-gap: 4cqw; padding: 52px 4cqw 34px; }
  .bora-plan-page__side { grid-column: 2; grid-row: 1 / -1; align-content: center; }
}
@keyframes bora-plan-blades { 0%, 100% { transform: scaleY(1); } 50% { transform: scaleY(0.12); } }
@keyframes bora-plan-hum { 50% { transform: translateY(-1.5px); } }
@keyframes bora-plan-fly { 0% { transform: none; } 34% { transform: translateX(7%); } 48% { transform: translateX(17%) rotate(-7deg); } 100% { transform: translate(150%, -150%) rotate(-24deg) scale(0.6); } }
@keyframes bora-plan-wind { from { stroke-dashoffset: 0.35; } to { stroke-dashoffset: -1.050; } }
@media (prefers-reduced-motion: reduce) { .bora-plan-page * { animation: none !important; transition: none !important; } [data-away] .bora-plan-page__plane { opacity: 0; } }
`;
