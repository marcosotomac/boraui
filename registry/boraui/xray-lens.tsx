"use client";

import { useEffect, useRef, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

export type XrayLensProps = {
  /** What everyone sees. It keeps working under the lens. */
  children: ReactNode;
  /** What is behind it, in the same places. Decoration for screen readers. */
  under: ReactNode;
  /** Width of the lens in pixels. */
  size?: number;
  /** Where the lens waits, from 0 to 1 on each side. */
  rest?: [number, number];
  className?: string;
};

/** A lens over your interface. Through it you see what is behind: the query, the code or the drawing. */
export function XrayLens({ children, under, size = 148, rest = [0.74, 0.56], className }: XrayLensProps) {
  const root = useRef<HTMLDivElement>(null);
  const [restX, restY] = rest;
  const lens = useRef({ x: 0, y: 0, dx: 0, dy: 0, toX: restX, toY: restY, big: 1, request: 0, ready: false });

  function draw() {
    const now = lens.current, box = root.current;
    now.request = 0;
    if (!box) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const x = now.toX * box.offsetWidth, y = now.toY * box.offsetHeight;
    if (!now.ready || calm) Object.assign(now, { x, y, dx: 0, dy: 0, ready: true });
    now.dx = (now.dx + (x - now.x) * 0.17) * 0.6;
    now.dy = (now.dy + (y - now.y) * 0.17) * 0.6;
    now.x += now.dx;
    now.y += now.dy;
    // Moving fast, the glass stretches a little
    const speed = Math.min(0.14, Math.hypot(now.dx, now.dy) * 0.006), way = Math.atan2(now.dy, now.dx);
    box.style.setProperty("--x", `${now.x}px`);
    box.style.setProperty("--y", `${now.y}px`);
    box.style.setProperty("--r", `${size / 2}px`);
    box.style.setProperty("--stretch", `rotate(${way}rad) scale(${1 + speed}, ${1 - speed}) rotate(${-way}rad)`);
    if (Math.abs(now.dx) + Math.abs(now.dy) + Math.abs(x - now.x) + Math.abs(y - now.y) > 0.1) now.request = requestAnimationFrame(draw);
  }
  const wake = () => { if (!lens.current.request) lens.current.request = requestAnimationFrame(draw); };
  function aim(event: PointerEvent) {
    const area = root.current!.getBoundingClientRect();
    lens.current.toX = Math.min(1, Math.max(0, (event.clientX - area.left) / area.width));
    lens.current.toY = Math.min(1, Math.max(0, (event.clientY - area.top) / area.height));
    wake();
  }
  function keys(event: KeyboardEvent) {
    const by = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[event.key];
    if (!by) return;
    event.preventDefault();
    lens.current.toX = Math.min(1, Math.max(0, lens.current.toX + by[0] * 0.08));
    lens.current.toY = Math.min(1, Math.max(0, lens.current.toY + by[1] * 0.12));
    wake();
  }
  useEffect(() => {
    const now = lens.current;
    const watch = new ResizeObserver(() => { now.ready = false; cancelAnimationFrame(now.request); draw(); });
    watch.observe(root.current!);
    return () => { watch.disconnect(); cancelAnimationFrame(now.request); now.request = 0; };
  }, [size]);

  return (
    <>
      <style href="bora-xray-lens" precedence="default">
        {css}
      </style>
      <div ref={root} className={className ? `bora-xray ${className}` : "bora-xray"} onPointerMove={(event) => event.pointerType === "mouse" && aim(event)}
        onPointerLeave={(event) => { if (event.pointerType !== "mouse") return; lens.current.toX = restX; lens.current.toY = restY; wake(); }}>
        {children}
        <div className="bora-xray__under" aria-hidden="true" inert>{under}</div>
        <button type="button" aria-label="Lens. Move it with the arrows" onKeyDown={keys}
          onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)}
          onPointerMove={(event) => event.pointerType !== "mouse" && event.currentTarget.hasPointerCapture(event.pointerId) && aim(event)} />
      </div>
    </>
  );
}

const css = `
.bora-xray {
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
:where(.dark, [data-theme="dark"]) .bora-xray {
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
.bora-xray { --x: 74%; --y: 56%; --r: 74px; position: relative; isolation: isolate; width: 100%; color: var(--_ink); }
.bora-xray__under { position: absolute; inset: 0; z-index: 1; display: grid; pointer-events: none; clip-path: circle(var(--r) at var(--x) var(--y)); }
.bora-xray__under > * { min-width: 0; min-height: 0; }
.bora-xray > button { position: absolute; top: 0; left: 0; z-index: 2; box-sizing: border-box; width: calc(var(--r) * 2 + 10px); height: calc(var(--r) * 2 + 10px); margin: 0; padding: 0; border: 5px solid #2b2b29; border-radius: 50%; background:
  radial-gradient(circle at 32% 24%, rgb(255 255 255 / 0.17), transparent 30%),
  radial-gradient(circle, transparent 60%, rgb(150 200 235 / 0.2) 100%);
  box-shadow: 0 0 0 1px rgb(255 255 255 / 0.28), inset 0 0 0 1.5px rgb(255 255 255 / 0.35), inset 0 6px 18px rgb(6 18 32 / 0.28), 0 16px 32px -10px rgb(6 18 32 / 0.5); translate: calc(var(--x) - 50%) calc(var(--y) - 50%); transform: var(--stretch, none); touch-action: none; pointer-events: none; }
.bora-xray > button::after { content: ""; position: absolute; top: 50%; left: 50%; width: 11px; height: 46px; margin: -23px -5.5px; border-radius: 4px 4px 8px 8px; background: linear-gradient(90deg, #a8742a, #d9a24c 45%, #96631d); box-shadow: 0 6px 12px -3px rgb(6 18 32 / 0.5); transform: rotate(-42deg) translateY(calc(var(--r) + 29px)); }
.bora-xray > button:focus-visible { outline: 2px solid var(--_focus); outline-offset: 4px; }
@media (pointer: coarse) { .bora-xray > button { pointer-events: auto; } }
`;
