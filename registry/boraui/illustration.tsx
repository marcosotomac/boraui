"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export type IllustrationProps = {
  /** SVG content on a 320 by 200 canvas. */
  children: ReactNode;
  /** Describe it only when it says something the text around it doesn't. */
  label?: string;
  className?: string;
};

/** The canvas the scenes share. Plays once in view and again on hover, and rests on the last frame. */
export function Illustration({ children, label, className }: IllustrationProps) {
  const root = useRef<HTMLDivElement>(null);
  const [play, setPlay] = useState(0);
  const until = useRef(0);
  function start() {
    if (Date.now() < until.current) return; // let the scene finish
    until.current = Date.now() + 2800;
    setPlay((count) => count + 1);
  }
  useEffect(() => {
    if (!root.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      start();
      observer.disconnect();
    }, { threshold: 0.5 });
    observer.observe(root.current);
    return () => observer.disconnect();
  }, []);
  return (
    <>
      <style href="bora-illustration" precedence="default">
        {css}
      </style>
      <div ref={root} className={className ? `bora-art ${className}` : "bora-art"} data-play={play > 0 || undefined} onPointerEnter={start}>
        <svg key={play} viewBox="0 0 320 200" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>{children}</svg>
      </div>
    </>
  );
}

const css = `
.bora-art {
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
:where(.dark, [data-theme="dark"]) .bora-art {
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
.bora-art { width: 100%; max-width: 480px; }
.bora-art svg { display: block; width: 100%; height: auto; overflow: visible; }
.bora-art .card { fill: var(--_surface); stroke: var(--_edge); filter: drop-shadow(0 8px 14px rgb(0 0 0 / 0.07)); }
.bora-art .soft { fill: var(--_subtle); }
.bora-art .bar { fill: color-mix(in srgb, var(--_ink) 13%, var(--_surface)); }
.bora-art .solid { fill: var(--_primary); }
.bora-art .accent { fill: var(--_chart); }
.bora-art .tint { fill: color-mix(in srgb, var(--_chart) 16%, var(--_surface)); }
.bora-art .line { fill: none; stroke: color-mix(in srgb, var(--_ink) 20%, var(--_surface)); stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; }
.bora-art .mark { fill: none; stroke: var(--_on-primary); stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.bora-art .part { transform-box: fill-box; transform-origin: center; animation-duration: 2.6s; animation-timing-function: cubic-bezier(0.22, 1, 0.36, 1); animation-fill-mode: both; }
.bora-art:not([data-play]) .part { animation-name: none !important; }
@media (prefers-reduced-motion: reduce) { .bora-art .part { animation-name: none !important; } }
`;
