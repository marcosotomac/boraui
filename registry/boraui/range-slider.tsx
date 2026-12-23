"use client";

import { useId, useRef, type CSSProperties, type PointerEvent } from "react";

export type RangeSliderProps = {
  /** Shown above the slider, and its accessible name. */
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** string bends under your hand, wave moves like water, tank fills up, bead carries its value, ruler slides below a needle and stops snaps to names. */
  variant?: "string" | "wave" | "tank" | "bead" | "ruler" | "stops";
  /** Turns the number into words, for the eye and for screen readers. */
  format?: (value: number) => string;
  /** The names of the stops, one for each step. Only for the stops variant. */
  stops?: string[];
  disabled?: boolean;
  className?: string;
};

/** One slider with six bodies. Under all of them there is a real range input. */
export function RangeSlider({ label, value, onChange, min = 0, max = 100, step = 1, variant = "string", format = String, stops, disabled, className }: RangeSliderProps) {
  const id = useId().replace(/[^\w-]/g, "");
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const drag = useRef<{ x: number; value: number } | null>(null);
  const at = max > min ? Math.min(1, Math.max(0, (value - min) / (max - min))) : 0;
  const count = Math.round((max - min) / step);
  const words = stops?.[Math.round((value - min) / step)] ?? format(value);
  // The string and the bead lean with the speed of the hand, then come to rest
  const pull = (on: boolean) => root.current?.toggleAttribute("data-held", on);

  /** On a ruler you drag the paper, so the numbers move with the finger. */
  function onRulerMove(event: PointerEvent) {
    if (!drag.current) return;
    const next = drag.current.value - ((event.clientX - drag.current.x) / 9) * step;
    const snapped = Math.min(max, Math.max(min, Math.round((next - min) / step) * step + min));
    if (snapped !== value) onChange(Number(snapped.toFixed(6)));
  }

  const x = 8 + at * 284;
  return (
    <>
      <style href="bora-range-slider" precedence="default">
        {css}
      </style>
      <div ref={root} className={className ? `bora-slider ${className}` : "bora-slider"} data-variant={variant} data-disabled={disabled || undefined} style={{ "--at": at } as CSSProperties}>
        <div className="bora-slider__head"><label htmlFor={id}>{label}</label>{variant !== "bead" && <output htmlFor={id}>{words}</output>}</div>
        <div className="bora-slider__body">
          {variant === "string" && (
            <svg className="bora-slider__string" viewBox="0 0 300 48" preserveAspectRatio="none" aria-hidden="true">
              <path d={`M4 24Q${x / 2} 24 ${x} 24T296 24`} />
              <path data-full="" d={`M4 24Q${x / 2} 24 ${x} 24`} />
            </svg>
          )}
          {variant === "wave" && (
            <span className="bora-slider__sea" aria-hidden="true"><svg height="24"><defs><pattern id={`${id}-wave`} width="28" height="24" patternUnits="userSpaceOnUse"><path d="M-14 12q7-9 14 0t14 0 14 0 14 0" /></pattern></defs><rect stroke="none" width="100%" height="24" fill={`url(#${id}-wave)`} /></svg></span>
          )}
          {variant === "tank" && <span className="bora-slider__tank" aria-hidden="true"><i><svg viewBox="0 0 20 60" preserveAspectRatio="none"><path d="M0 0h6c9 10-5 20 4 30S1 50 8 60H0Z" /></svg></i></span>}
          {variant === "bead" && <span className="bora-slider__line" aria-hidden="true"><i /></span>}
          {variant === "ruler" && (
            <span className="bora-slider__ruler" aria-hidden="true"><span style={{ translate: `${-((value - min) / step) * 9}px` }}>
              {Array.from({ length: Math.min(400, count) + 1 }, (_, index) => <i key={index} data-long={index % 10 === 0 || undefined}>{index % 10 === 0 && <b>{format(min + index * step)}</b>}</i>)}
            </span></span>
          )}
          {variant === "stops" && <span className="bora-slider__stops" aria-hidden="true">{Array.from({ length: count + 1 }, (_, index) => <i key={index} data-past={index <= Math.round((value - min) / step) || undefined} style={{ left: `calc(12px + ${index / count} * (100% - 24px))` }} />)}</span>}
          {variant !== "ruler" && <span className="bora-slider__thumb" aria-hidden="true">{variant === "bead" && <b>{words}</b>}</span>}
          <input ref={input} id={id} type="range" min={min} max={max} step={step} value={value} disabled={disabled} aria-valuetext={words} onChange={(event) => onChange(Number(event.target.value))}
            onPointerDown={() => pull(true)} onPointerUp={() => pull(false)} onPointerCancel={() => pull(false)} />
          {variant === "ruler" && !disabled && (
            <span className="bora-slider__grip" aria-hidden="true" onPointerDown={(event) => { drag.current = { x: event.clientX, value }; event.currentTarget.setPointerCapture(event.pointerId); event.preventDefault(); input.current?.focus({ preventScroll: true }); }} onPointerMove={onRulerMove} onPointerUp={() => (drag.current = null)} onPointerCancel={() => (drag.current = null)} />
          )}
        </div>
        {variant === "stops" && stops && <div className="bora-slider__names" aria-hidden="true">{stops.map((name, index) => <span key={name} data-here={index === Math.round((value - min) / step) || undefined}>{name}</span>)}</div>}
      </div>
    </>
  );
}

const css = `
.bora-slider {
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
:where(.dark, [data-theme="dark"]) .bora-slider {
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
.bora-slider { --_warm: #d98f24; width: 100%; color: var(--_ink); font-size: 13px; line-height: 20px; }
.bora-slider__head { display: flex; justify-content: space-between; gap: 16px; margin-bottom: 4px; }
.bora-slider__head label { font-weight: 500; }
.bora-slider__head output { color: var(--_muted); font-variant-numeric: tabular-nums; }
.bora-slider__body { position: relative; height: 44px; touch-action: pan-y; }
.bora-slider input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: grab; touch-action: pan-y; }
.bora-slider input:active { cursor: grabbing; }
.bora-slider__thumb { position: absolute; top: 50%; left: calc(var(--at) * (100% - 24px)); width: 24px; height: 24px; border-radius: 14px 5px 14px 5px; background: var(--_primary); box-shadow: 0 0 0 4px var(--_surface), 0 6px 14px -4px rgb(0 0 0 / 0.4); pointer-events: none; translate: 0 -50%; transition: scale 320ms var(--_ease), rotate 520ms var(--_ease); }
.bora-slider[data-held] .bora-slider__thumb { scale: 1.16; rotate: 45deg; }
.bora-slider__body:has(input:focus-visible) .bora-slider__thumb { outline: 2px solid var(--_focus); outline-offset: 6px; }
.bora-slider__string { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; fill: none; stroke: var(--_line); stroke-width: 2; stroke-linecap: round; }
.bora-slider__string path { vector-effect: non-scaling-stroke; opacity: 0.45; }
.bora-slider__string [data-full] { stroke: var(--_warm); stroke-width: 3.5; opacity: 1; }
.bora-slider[data-variant="string"] .bora-slider__string, .bora-slider[data-variant="string"] .bora-slider__thumb { transition: transform 700ms cubic-bezier(0.2, 2.4, 0.4, 0.8), scale 320ms var(--_ease), rotate 520ms var(--_ease); }
.bora-slider[data-variant="string"][data-held] .bora-slider__thumb { transform: translateY(3px); }
.bora-slider__sea { position: absolute; inset: 10px 12px; overflow: hidden; clip-path: inset(0 calc((1 - var(--at)) * 100%) 0 0); }
.bora-slider__ruler b { font-style: normal; }
.bora-slider__sea svg { display: block; width: calc(100% + 28px); fill: none; stroke: var(--_info); stroke-width: 3.5; stroke-linecap: round; animation: bora-slider-sea 1.600s linear infinite; }
.bora-slider[data-variant="wave"] .bora-slider__body::before { content: ""; position: absolute; top: 50%; right: 12px; left: calc(12px + var(--at) * (100% - 24px)); height: 3px; margin-top: -1.5px; border-radius: 3px; background: var(--_line); opacity: 0.4; }
.bora-slider__tank { position: absolute; inset: 0; overflow: hidden; border-radius: 20px 7px 20px 7px; background: var(--_subtle); box-shadow: inset 0 0 0 1px var(--_edge); }
.bora-slider__tank i { position: absolute; inset: 0 auto 0 0; width: calc(var(--at) * 100%); background: #2f5f8f; }
.bora-slider__tank svg { position: absolute; top: -50%; left: calc(100% - 1px); width: 10px; height: 200%; fill: #2f5f8f; animation: bora-slider-tank 2.400s linear infinite; }
.bora-slider[data-variant="tank"] .bora-slider__thumb { left: calc(7px + var(--at) * (100% - 18px)); width: 4px; height: 20px; margin-left: -7px; border-radius: 3px; background: #fff; box-shadow: 0 0 0 1px rgb(0 0 0 / 0.12); }
.bora-slider[data-variant="tank"][data-held] .bora-slider__thumb { rotate: 0deg; scale: 1 1.3; }
.bora-slider__line { position: absolute; top: 50%; right: 0; left: 0; height: 8px; margin-top: -4px; overflow: hidden; border-radius: 5px 2px 5px 2px; background: var(--_subtle); box-shadow: inset 0 0 0 1px var(--_edge); }
.bora-slider__line i { position: absolute; inset: 0 auto 0 0; width: calc(12px + var(--at) * (100% - 24px)); background: var(--_success); }
.bora-slider[data-variant="bead"] { padding-top: 22px; }
.bora-slider__thumb b { position: absolute; bottom: calc(100% + 9px); left: 50%; min-width: 30px; padding: 4px 11px; border-radius: 14px 5px 14px 5px; background: var(--_primary); color: var(--_on-primary); font-size: 12.5px; font-weight: 550; font-variant-numeric: tabular-nums; text-align: center; white-space: nowrap; translate: -50%; transform-origin: 50% 130%; transition: scale 360ms var(--_ease), rotate 520ms var(--_ease); }
.bora-slider[data-variant="bead"][data-held] .bora-slider__thumb { rotate: 0deg; }
.bora-slider[data-held] .bora-slider__thumb b { scale: 1.14; }
.bora-slider__ruler { position: absolute; inset: 0; overflow: hidden; mask-image: linear-gradient(90deg, #0000, #000 22% 78%, #0000); }
.bora-slider__ruler > span { position: absolute; top: 4px; left: 50%; display: flex; transition: translate 260ms var(--_ease); }
.bora-slider__ruler i { position: relative; flex: none; width: 9px; height: 12px; }
.bora-slider__ruler i::before { content: ""; position: absolute; left: -0.75px; width: 1.5px; height: 100%; border-radius: 1px; background: var(--_line); opacity: 0.6; }
.bora-slider__ruler [data-long] { height: 19px; }
.bora-slider__ruler [data-long]::before { background: var(--_ink); opacity: 1; }
.bora-slider__ruler b { position: absolute; top: 20px; left: 0; color: var(--_muted); font-size: 11px; font-weight: 500; font-variant-numeric: tabular-nums; translate: -50%; }
.bora-slider[data-variant="ruler"] .bora-slider__body::after { content: ""; position: absolute; top: 0; left: 50%; width: 4px; height: 27px; margin-left: -2px; border-radius: 4px 1px 4px 1px; background: var(--_warm); pointer-events: none; }
.bora-slider__grip { position: absolute; inset: 0; cursor: grab; touch-action: pan-y; }
.bora-slider__grip:active { cursor: grabbing; }
.bora-slider[data-variant="ruler"] .bora-slider__body:has(input:focus-visible) { outline: 2px solid var(--_focus); outline-offset: 2px; border-radius: 8px; }
.bora-slider__stops { position: absolute; top: 50%; right: 0; left: 0; height: 3px; margin-top: -1.5px; border-radius: 3px; background: linear-gradient(90deg, var(--_success) calc(12px + var(--at) * (100% - 24px)), color-mix(in srgb, var(--_line) 40%, transparent) 0); }
.bora-slider__stops i { position: absolute; top: 50%; width: 11px; height: 11px; border-radius: 7px 2px 7px 2px; background: var(--_surface); box-shadow: inset 0 0 0 1.5px var(--_line); translate: -50% -50%; transition: background-color 220ms; }
.bora-slider__stops [data-past] { background: var(--_success); box-shadow: none; }
.bora-slider[data-variant="stops"] .bora-slider__thumb { transition: left 420ms cubic-bezier(0.3, 1.35, 0.5, 1), scale 320ms var(--_ease), rotate 520ms var(--_ease); }
.bora-slider__names { display: flex; justify-content: space-between; color: var(--_muted); font-size: 12px; }
.bora-slider__names span { transition: color 200ms; }
.bora-slider__names [data-here] { color: var(--_ink); font-weight: 500; }
.bora-slider[data-disabled] { opacity: 0.5; }
.bora-slider[data-disabled] input { cursor: default; }
@keyframes bora-slider-sea { to { transform: translateX(-28px); } }
@keyframes bora-slider-tank { to { transform: translateY(33.333%); } }
@media (prefers-reduced-motion: reduce) { .bora-slider * { animation: none !important; transition: none !important; } }
`;
