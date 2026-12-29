"use client";

import { useLayoutEffect, useRef, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { RollingNumber } from "./rolling-number";
import { feel } from "./touch-feel";

export type GlanceProps = {
  /** What it is, for people who can’t see it. */
  label: string;
  icon?: ReactNode;
  /** Numbers roll. Anything else is shown as it is. */
  value?: ReactNode;
  /** Intl.NumberFormat options for the number. */
  format?: Intl.NumberFormatOptions;
  unit?: ReactNode;
  /** The small word on the other side. */
  side?: ReactNode;
  /** The color of the icon and the small word. */
  color?: string;
  /** Leaves out the black plate, to put several on one. */
  bare?: boolean;
  className?: string;
  children?: ReactNode;
};

/** One number you can read from across the room, and the drawing that explains it. The base of all the glances. */
export function Glance({ label, icon, value, format, unit, side, color = "#fff", bare, className, children }: GlanceProps) {
  return (
    <>
      <style href="bora-glance" precedence="default">
        {css}
      </style>
      <div role="group" aria-label={label} className={className ? `bora-glance ${className}` : "bora-glance"} data-bare={bare || undefined} style={{ "--_tone": color } as CSSProperties}>
        {(icon || value !== undefined || side) && (
          <div className="bora-glance__head">
            {icon && <span className="bora-glance__icon" aria-hidden="true">{icon}</span>}
            {value !== undefined && <strong>{typeof value === "number" ? <RollingNumber value={value} format={format} /> : value}</strong>}
            {unit && <span>{unit}</span>}
            {side && <em>{side}</em>}
          </div>
        )}
        {children}
      </div>
    </>
  );
}

/** Lets people run a finger, the mouse or the arrows over a drawing to read it. `at` goes from 0 to 1, and is undefined when they leave. */
export function GlanceScrub({ label, text, steps, at, hold, onMove, className, children }: { label: string; text?: string; steps: number; /** Only while they press, for things that change. */ hold?: boolean; at?: number; onMove: (at: number | undefined, event?: PointerEvent<HTMLElement>) => void; className?: string; children: ReactNode }) {
  const last = useRef(-1);
  const go = (next: number, event?: PointerEvent<HTMLElement>) => {
    const step = Math.round(next * steps);
    if (event && step !== last.current && (event.buttons || event.pointerType === "touch")) feel("tick");
    last.current = step;
    onMove(next, event);
  };
  const read = (event: PointerEvent<HTMLElement>) => { const box = event.currentTarget.getBoundingClientRect(); go(Math.min(1, Math.max(0, (event.clientX - box.left) / box.width)), event); };
  const now = Math.round((at ?? 1) * steps);
  return (
    <div className={className ? `bora-glance__scrub ${className}` : "bora-glance__scrub"} role="slider" tabIndex={0} aria-label={label} aria-valuemin={0} aria-valuemax={steps} aria-valuenow={now} aria-valuetext={text}
      onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); read(event); }} onPointerMove={(event) => { if (event.buttons || (event.pointerType === "mouse" && !hold)) read(event); }}
      onPointerUp={(event) => { if (event.pointerType !== "mouse") onMove(undefined); }} onPointerCancel={() => onMove(undefined)} onPointerLeave={() => onMove(undefined)} onBlur={() => onMove(undefined)}
      onKeyDown={(event: KeyboardEvent) => {
        const next = { ArrowLeft: now - 1, ArrowDown: now - 1, ArrowRight: now + 1, ArrowUp: now + 1, Home: 0, End: steps }[event.key];
        if (next === undefined) { if (event.key === "Escape") onMove(undefined); return; }
        event.preventDefault();
        go(Math.min(steps, Math.max(0, next)) / steps);
      }}>
      {children}
    </div>
  );
}

/** Takes a list of numbers softly to where they should be, and draws every step of the way. */
export function useGlide(target: number[], draw: (now: number[]) => void, { speed = 9, from = 0, stagger = 0 }: { speed?: number; from?: number; stagger?: number } = {}) {
  const paint = useRef(draw), now = useRef<number[]>(undefined);
  useLayoutEffect(() => { paint.current = draw; });
  const key = target.join();
  useLayoutEffect(() => {
    const first = !now.current;
    const list = now.current = target.map((value, i) => now.current ? now.current[i] ?? value : from);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { now.current = [...target]; paint.current(target); return; }
    let frame = 0, before = 0, start = 0;
    const step = (time: number) => {
      start ||= time;
      const soft = 1 - Math.exp(-Math.min(0.05, before ? (time - before) / 1000 : 0.016) * speed);
      before = time;
      let rest = false;
      target.forEach((to, i) => {
        if (first && time - start < i * stagger) { rest = true; return; }
        const gap = to - list[i];
        if (Math.abs(gap) > Math.max(1e-4, Math.abs(to) * 5e-4)) { list[i] += gap * soft; rest = true; } else list[i] = to;
      });
      paint.current(list);
      frame = rest ? requestAnimationFrame(step) : 0;
    };
    paint.current(list);
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
    // The numbers themselves are the reason to move
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}

const css = `
.bora-glance { container-type: inline-size; box-sizing: border-box; position: relative; width: 100%; max-width: 440px; padding: 22px 24px 24px; border-radius: 32px; background: #000; box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.07), 0 24px 48px -28px rgb(0 0 0 / 0.5); color: #fff; font-size: 1rem; line-height: 1.3; font-variant-numeric: tabular-nums; -webkit-font-smoothing: antialiased; }
.bora-glance[data-bare] { padding: 0; border-radius: 0; background: none; box-shadow: none; }
.bora-glance__head { display: flex; align-items: baseline; gap: 0 8px; min-height: 52px; margin-bottom: 12px; white-space: nowrap; }
.bora-glance__icon { align-self: center; display: grid; place-items: center; flex: none; width: 34px; height: 34px; margin-right: 3px; color: var(--_tone); }
.bora-glance__icon > svg { display: block; width: 100%; height: 100%; }
.bora-glance__head > strong { font-size: clamp(2rem, 11.5cqi, 2.7rem); font-weight: 600; letter-spacing: -0.045em; line-height: 1.2; }
.bora-glance__head > span:not(.bora-glance__icon) { overflow: hidden; min-width: 0; color: #a6a6ad; font-size: clamp(1rem, 5.6cqi, 1.3rem); font-weight: 450; letter-spacing: -0.02em; text-overflow: ellipsis; }
.bora-glance__head > em { margin-left: auto; padding-left: 6px; color: var(--_tone); font-size: clamp(1rem, 5.6cqi, 1.3rem); font-style: normal; font-weight: 450; letter-spacing: -0.02em; }
.bora-glance svg { overflow: visible; }
.bora-glance__scrub { position: relative; border-radius: 10px; outline: 0; cursor: crosshair; touch-action: pan-y; -webkit-user-select: none; user-select: none; }
.bora-glance__scrub:focus-visible { outline: 2px solid #22b8d6; outline-offset: 6px; }
.bora-glance__scrub > svg { display: block; width: 100%; height: auto; }
.bora-glance__foot { display: flex; justify-content: space-between; gap: 12px; margin: 12px 0 0; color: #a6a6ad; font-size: clamp(0.88rem, 4.4cqi, 1.05rem); letter-spacing: -0.01em; }
.bora-glance__foot svg { width: 1.2em; height: 1.2em; margin-right: 7px; vertical-align: -0.24em; }
.bora-glance__foot code { font-size: 0.95em; }
`;
