"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";

export type DustAwayProps = {
  /** What the wind takes. */
  children: ReactNode;
  /** Set it to blow it away, and take it back to undo. */
  gone: boolean;
  /** Called once nothing is left. */
  onGone?: () => void;
  /** Milliseconds for the whole change. */
  duration?: number;
  className?: string;
};

/** Deletes something by turning it into sand that the wind takes. Undo and every grain comes back. */
export function DustAway({ children, gone, onGone, duration = 1250, className }: DustAwayProps) {
  const id = `dust${useId().replace(/[^\w]/g, "")}`;
  const root = useRef<HTMLDivElement>(null);
  const shift = useRef<SVGFEDisplacementMapElement>(null);
  const drift = useRef<SVGFEOffsetElement>(null);
  const at = useRef(gone ? 1 : 0);
  const done = useRef(onGone);
  useEffect(() => { done.current = onGone; });

  useEffect(() => {
    const box = root.current;
    if (!box) return;
    const body = box.firstElementChild!.firstElementChild as HTMLElement;
    const to = gone ? 1 : 0;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let request = 0, last = 0;
    function draw() {
      const now = at.current, blow = Math.min(1, now / 0.78), fold = Math.max(0, (now - 0.68) / 0.32);
      const smooth = fold * fold * (3 - 2 * fold);
      box!.style.setProperty("--open", `${1 - smooth}fr`);
      if (now === 0 || now === 1) {
        body.style.filter = body.style.maskImage = "";
        body.style.visibility = now ? "hidden" : "";
        return;
      }
      body.style.visibility = "";
      // The far side goes first, and the edge between here and gone is wide and loose
      const edge = 135 - blow * 170;
      body.style.maskImage = `linear-gradient(96deg, #000 ${edge - 34}%, rgb(0 0 0 / 0.5) ${edge - 12}%, transparent ${edge + 8}%)`;
      body.style.filter = `url(#${id})`;
      shift.current?.setAttribute("scale", String(blow ** 1.7 * 170));
      drift.current?.setAttribute("dx", String(blow ** 2 * 46));
      drift.current?.setAttribute("dy", String(blow ** 2 * -20));
    }
    function step(time: number) {
      const by = Math.min(50, time - (last || time)) / duration;
      last = time;
      at.current = to ? Math.min(1, at.current + by) : Math.max(0, at.current - by * 1.25);
      draw();
      if (at.current !== to) request = requestAnimationFrame(step);
      else if (to) done.current?.();
    }
    if (at.current === to) draw();
    else if (calm) { at.current = to; draw(); if (to) done.current?.(); } else request = requestAnimationFrame(step);
    return () => cancelAnimationFrame(request);
  }, [gone, duration, id]);

  return (
    <>
      <style href="bora-dust-away" precedence="default">
        {css}
      </style>
      <div ref={root} className={className ? `bora-dust ${className}` : "bora-dust"} inert={gone}>
        <div><div>{children}</div></div>
        <svg width="0" height="0" aria-hidden="true">
          <filter id={id} x="-20%" y="-120%" width="150%" height="340%" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="4" result="grain" />
            <feDisplacementMap ref={shift} in="SourceGraphic" in2="grain" scale="0" xChannelSelector="R" yChannelSelector="G" />
            <feOffset ref={drift} dx="0" dy="0" />
          </filter>
        </svg>
      </div>
    </>
  );
}

const css = `
.bora-dust { --open: 1fr; position: relative; display: grid; grid-template-rows: var(--open); width: 100%; }
.bora-dust > div { min-width: 0; min-height: 0; }
.bora-dust > div > div { min-width: 0; }
.bora-dust > svg { position: absolute; }
`;
