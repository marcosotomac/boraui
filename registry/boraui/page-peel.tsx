"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

export type PagePeelProps = {
  /** The sheet on top: what there was before. */
  front: ReactNode;
  /** What waits underneath: what there is now. Same size as the front. */
  back: ReactNode;
  frontLabel: string;
  backLabel: string;
  /** How much of the sheet is peeled at first, from 0 to 100. */
  defaultPeeled?: number;
  className?: string;
};

/** Two versions stacked like paper. Pull the top sheet away to compare them in the same spot. */
export function PagePeel({ front, back, frontLabel, backLabel, defaultPeeled = 42, className }: PagePeelProps) {
  const [peeled, setPeeled] = useState(defaultPeeled);
  const root = useRef<HTMLDivElement>(null);
  const shown = useRef(defaultPeeled);

  const paint = (value: number) => {
    shown.current = value;
    const edge = 100 - value;
    const tilt = Math.sin((value / 100) * Math.PI) * 4.5;
    const curl = Math.min(13, value * 0.5);
    const style = root.current!.style;
    style.setProperty("--top", `${edge + tilt}%`);
    style.setProperty("--bottom", `${edge - tilt}%`);
    style.setProperty("--curl", `${curl}%`);
    style.setProperty("--edge", `${edge}%`);
  };
  useLayoutEffect(() => paint(shown.current), []);
  useEffect(() => {
    if (typeof matchMedia !== "function" || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      paint(peeled);
      return;
    }
    // Paper follows the hand a moment later
    let frame = requestAnimationFrame(function follow() {
      const gap = peeled - shown.current;
      paint(Math.abs(gap) < 0.1 ? peeled : shown.current + gap * 0.24);
      if (shown.current !== peeled) frame = requestAnimationFrame(follow);
    });
    return () => cancelAnimationFrame(frame);
  }, [peeled]);

  return (
    <>
      <style href="bora-page-peel" precedence="default">
        {css}
      </style>
      <div ref={root} className={className ? `bora-peel ${className}` : "bora-peel"}>
        <div className="bora-peel__names"><span data-dim={peeled > 92 || undefined}>{frontLabel}</span><span data-dim={peeled < 8 || undefined}>{backLabel}</span></div>
        <div className="bora-peel__stack">
          <div className="bora-peel__back" role="group" aria-label={backLabel}>{back}</div>
          <div className="bora-peel__front" role="group" aria-label={frontLabel}>{front}</div>
          <div className="bora-peel__shade" aria-hidden="true"><div /></div>
          <div className="bora-peel__curl" aria-hidden="true"><div /></div>
          <span className="bora-peel__grip" aria-hidden="true"><svg viewBox="0 0 20 20" fill="none"><path d="M8 5.500C5 7.500 4 9 3.500 10c.5 1 1.500 2.500 4.500 4.500M12 5.500c3 2 4 3.500 4.500 4.500-.5 1-1.500 2.500-4.500 4.500" /></svg></span>
          <input type="range" min={0} max={100} value={100 - peeled} onChange={(event) => setPeeled(100 - Number(event.target.value))} aria-label={`Compare ${frontLabel} with ${backLabel}`} aria-valuetext={`${peeled}% of ${backLabel} in view`} />
        </div>
      </div>
    </>
  );
}

const css = `
.bora-peel {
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
:where(.dark, [data-theme="dark"]) .bora-peel {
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
.bora-peel { --top: 62%; --bottom: 54%; --edge: 58%; --curl: 13%; width: 100%; min-width: 0; color: var(--_ink); font-size: 14px; line-height: 20px; text-align: start; }
:where(.dark, [data-theme="dark"]) .bora-peel__curl { --_surface: #57575e; }
.bora-peel__names { display: flex; justify-content: space-between; margin-bottom: 10px; color: var(--_muted); }
.bora-peel__names span { transition: opacity 260ms; }
.bora-peel__names [data-dim] { opacity: 0.35; }
.bora-peel__stack { position: relative; display: grid; border-radius: 26px 10px 26px 10px; background: var(--_surface); box-shadow: var(--_shadow); }
.bora-peel__stack > :is(.bora-peel__back, .bora-peel__front) { grid-area: 1 / 1; min-width: 0; overflow: clip; border-radius: inherit; background: var(--_surface); }
.bora-peel__front { clip-path: polygon(0 0, var(--top) 0, var(--bottom) 100%, 0 100%); }
.bora-peel__shade, .bora-peel__curl { position: absolute; inset: 0; overflow: clip; border-radius: inherit; pointer-events: none; }
.bora-peel__shade div { position: absolute; inset: 0; background: linear-gradient(90deg, rgb(0 0 0 / 0.2), transparent) no-repeat; clip-path: polygon(var(--top) 0, 100% 0, 100% 100%, var(--bottom) 100%); background-size: 100% 100%; background-position: 0 0; -webkit-mask: linear-gradient(90deg, #000 var(--edge), transparent calc(var(--edge) + 9%)); mask: linear-gradient(90deg, #000 var(--edge), transparent calc(var(--edge) + 9%)); }
.bora-peel__curl { filter: drop-shadow(-7px 5px 9px rgb(0 0 0 / 0.2)); }
.bora-peel__curl div { position: absolute; inset: 0; background: linear-gradient(90deg, transparent calc(var(--edge) - var(--curl) - 5%), color-mix(in oklab, #000 13%, var(--_surface)) calc(var(--edge) - var(--curl)), var(--_surface) calc(var(--edge) - var(--curl) * 0.55), color-mix(in oklab, #000 19%, var(--_surface)) calc(var(--edge) + 4%)); clip-path: polygon(calc(var(--top) - var(--curl)) 0, var(--top) 0, var(--bottom) 100%, calc(var(--bottom) - var(--curl)) 100%); }
.bora-peel__grip { position: absolute; top: 50%; left: clamp(22px, var(--edge), 100% - 22px); display: grid; place-items: center; width: 40px; height: 40px; margin: -20px 0 0 -20px; border-radius: 18px 7px 18px 7px; background: var(--_primary); color: var(--_on-primary); pointer-events: none; transition: border-radius 360ms var(--_ease), scale 360ms var(--_ease); }
.bora-peel__grip svg { width: 20px; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
.bora-peel input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; appearance: none; cursor: ew-resize; touch-action: pan-y; }
.bora-peel input::-webkit-slider-thumb { width: 44px; height: 400px; appearance: none; }
.bora-peel__stack:active .bora-peel__grip { border-radius: 20px; scale: 0.92; }
.bora-peel__stack:has(input:focus-visible) .bora-peel__grip { outline: 2px solid var(--_focus); outline-offset: 3px; }
@media (prefers-reduced-motion: reduce) { .bora-peel * { transition: none !important; } }
`;
