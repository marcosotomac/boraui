"use client";

import { useEffect, useRef, type ReactNode } from "react";

export type LogoBreezeProps = {
  /** What the logos are: "They hang their work here". */
  label: string;
  /** Eight or more. Fewer look better standing still. */
  items: { name: string; logo: ReactNode }[];
  /** Pixels a second. Negative goes the other way. */
  speed?: number;
  /** Shows the name beside each logo. */
  named?: boolean;
  className?: string;
};

/** Logos pegged on a string that the wind carries. Drag it, throw it, or stop it with the pointer. */
export function LogoBreeze({ label, items, speed = 34, named = true, className }: LogoBreezeProps) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current!;
    const flags = [...el.querySelectorAll<HTMLElement>("li")];
    if (typeof ResizeObserver === "undefined" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.dataset.flying = "";
    let [frame, last, at, pace, lean, width, loop] = [0, 0, 0, speed, 0, 0, 0];
    let spots: number[] = [];
    let hold: { x: number; id: number } | undefined;
    let over = false;
    let seen = true;
    function measure() {
      width = el.clientWidth;
      const sizes = flags.slice(0, items.length).map((flag) => flag.offsetWidth + 26);
      loop = sizes.reduce((sum, size) => sum + size, 0);
      spots = flags.map((_, i) => sizes.slice(0, i % items.length).reduce((sum, size) => sum + size, 0) + Math.floor(i / items.length) * loop);
    }
    function fly(time: number) {
      const passed = Math.min(0.05, (time - last) / 1000 || 0);
      last = time;
      const aim = over || hold ? 0 : speed;
      if (!hold) { pace += (aim - pace) * Math.min(1, passed * 2.400); at += pace * passed; }
      lean += (Math.max(-24, Math.min(24, pace * 0.11)) - lean) * Math.min(1, passed * 5);
      flags.forEach((flag, i) => {
        const x = ((((spots[i] - at) % (loop * copies)) + loop * copies * 1.500) % (loop * copies)) - loop * copies * 0.5 + width / 2;
        const across = Math.max(-0.2, Math.min(1.2, (x + 50) / width));
        flag.style.transform = `translate(${x.toFixed(1)}px, ${(4 * across * (1 - across) * 26).toFixed(1)}px) rotate(${(lean + Math.sin(time / 900 + i * 1.700) * 1.800).toFixed(2)}deg)`;
      });
      frame = seen ? requestAnimationFrame(fly) : 0;
    }
    const down = (event: PointerEvent) => { hold = { x: event.clientX, id: event.pointerId }; el.setPointerCapture(event.pointerId); };
    const move = (event: PointerEvent) => { if (!hold) return; const by = hold.x - event.clientX; hold.x = event.clientX; at += by; pace = pace * 0.7 + by * 60 * 0.3; };
    const up = () => { hold = undefined; };
    const enter = (event: PointerEvent) => { if (event.pointerType === "mouse") over = true; };
    const leave = () => { over = false; };
    const sizes = new ResizeObserver(measure);
    const sight = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; if (seen && !frame) { last = 0; frame = requestAnimationFrame(fly); } });
    measure();
    sizes.observe(el);
    sight.observe(el);
    frame = requestAnimationFrame(fly);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame); seen = false; sizes.disconnect(); sight.disconnect(); delete el.dataset.flying;
      for (const flag of flags) flag.style.transform = "";
      el.removeEventListener("pointerdown", down); el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up); el.removeEventListener("pointerenter", enter); el.removeEventListener("pointerleave", leave);
    };
  }, [items.length, speed]);
  const copies = 3;
  return (
    <>
      <style href="bora-logo-breeze" precedence="default">
        {css}
      </style>
      <div ref={root} className={className ? `bora-pennants ${className}` : "bora-pennants"} role="group" aria-label={label}>
        <svg viewBox="0 0 100 26" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0Q50 52 100 0" /></svg>
        <ul>
          {Array.from({ length: copies }, (_, copy) => items.map((item) => <li key={`${copy}${item.name}`} aria-hidden={copy > 0 || undefined} data-copy={copy || undefined}>{item.logo}{named ? <span>{item.name}</span> : <span className="bora-pennants__sr">{item.name}</span>}</li>))}
        </ul>
      </div>
    </>
  );
}

const css = `
.bora-pennants {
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
:where(.dark, [data-theme="dark"]) .bora-pennants {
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
.bora-pennants { position: relative; width: 100%; min-width: 0; color: var(--_ink); font-size: 15px; line-height: 20px; user-select: none; }
.bora-pennants > svg { display: none; }
.bora-pennants ul { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; margin: 0; padding: 0; color: inherit; list-style: none; }
.bora-pennants li { display: flex; align-items: center; gap: 10px; box-sizing: border-box; min-height: 52px; margin: 0; padding: 0 18px 0 15px; border-radius: 6px 6px 22px 8px; background: var(--_surface); box-shadow: var(--_shadow); font-weight: 500; letter-spacing: -0.015em; white-space: nowrap; }
.bora-pennants li[data-copy] { display: none; }
.bora-pennants[data-flying] { height: 112px; overflow: hidden; cursor: grab; touch-action: pan-y; -webkit-mask: linear-gradient(90deg, transparent, #000 12% 88%, transparent); mask: linear-gradient(90deg, transparent, #000 12% 88%, transparent); }
.bora-pennants[data-flying]:active { cursor: grabbing; }
.bora-pennants[data-flying] > svg { position: absolute; top: 14px; left: 0; display: block; width: 100%; height: 26px; overflow: visible; fill: none; stroke: var(--_line); stroke-width: 1.500; }
.bora-pennants[data-flying] > svg > path { vector-effect: non-scaling-stroke; }
.bora-pennants[data-flying] ul { display: block; }
.bora-pennants[data-flying] li { position: absolute; top: 18px; left: 0; display: flex; transform-origin: 50% -4px; will-change: transform; }
.bora-pennants[data-flying] li::before { content: ""; position: absolute; top: -8px; left: calc(50% - 3px); width: 6px; height: 14px; border-radius: 4px 2px 4px 2px; background: var(--_line); }
.bora-pennants__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
`;
