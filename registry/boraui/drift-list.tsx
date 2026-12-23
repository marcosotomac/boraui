"use client";

import { Children, isValidElement, useEffect, useLayoutEffect, useRef, type ReactNode } from "react";

export type DriftListProps = {
  /** Give every child a key. It is how the list knows who moved. */
  children: ReactNode;
  /** What the list holds, for screen readers. */
  label?: string;
  /** Space between items in pixels. */
  gap?: number;
  className?: string;
};

type Place = { el: HTMLElement; top: number; width: number };
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

/** A list whose items lean into the wind as they change places, land when they arrive and blow away when they leave. */
export function DriftList({ children, label, gap = 8, className }: DriftListProps) {
  const list = useRef<HTMLUListElement>(null);
  const gone = useRef<HTMLDivElement>(null);
  const places = useRef<Map<string, Place>>(undefined);

  const measure = () => new Map([...list.current!.children].map((child) => { const el = child as HTMLElement; return [el.dataset.key!, { el, top: el.offsetTop, width: el.offsetWidth }]; }));

  useLayoutEffect(() => {
    const before = places.current;
    const now = measure();
    places.current = now;
    if (!before || !list.current!.animate || typeof matchMedia !== "function" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (const [key, old] of before) {
      if (now.has(key)) continue;
      const ghost = old.el.cloneNode(true) as HTMLElement;
      for (const el of ghost.querySelectorAll("[id], [name]")) { el.removeAttribute("id"); el.removeAttribute("name"); }
      ghost.style.cssText = `position:absolute;top:${old.top}px;left:0;width:${old.width}px`;
      gone.current!.append(ghost);
      ghost.animate([{ opacity: 1 }, { opacity: 0, transform: "translate(56px, -18px) rotate(4deg)" }], { duration: 440, easing: "cubic-bezier(0.5, 0, 0.8, 0.5)", fill: "both" }).onfinish = () => ghost.remove();
    }
    let landed = 0;
    for (const [key, { el, top }] of now) {
      const old = before.get(key);
      if (!old) {
        el.animate([{ opacity: 0, transform: "translate(-32px, -10px) rotate(-2.5deg)" }, { opacity: 1, transform: "none" }], { duration: 560, delay: 80 + Math.min(240, landed++ * 50), easing: EASE, fill: "backwards" });
        continue;
      }
      if (Math.abs(old.top - top) < 1) continue;
      // Picks up from wherever an unfinished move had taken it
      const moving = getComputedStyle(el).transform;
      const from = old.top - top + (moving === "none" ? 0 : new DOMMatrix(moving).m42);
      for (const animation of el.getAnimations()) animation.cancel();
      const up = from > 0;
      const lean = Math.min(2.2, Math.abs(from) / 70) * (up ? -1 : 1);
      el.animate(
        [
          { transform: `translateY(${from}px)`, zIndex: up ? 2 : 1 },
          { transform: `translate(${up ? 14 : -8}px, ${from * 0.45}px) rotate(${lean}deg)`, zIndex: up ? 2 : 1, offset: 0.3 },
          { transform: "none", zIndex: up ? 2 : 1 },
        ],
        { duration: 520 + Math.min(300, Math.abs(from)), easing: EASE },
      );
    }
  });

  useEffect(() => {
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => { places.current = measure(); });
    observer.observe(list.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <style href="bora-drift-list" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-drift ${className}` : "bora-drift"}>
        <ul ref={list} aria-label={label} style={{ gap }}>
          {Children.toArray(children).filter(isValidElement).map((child) => <li key={child.key} data-key={child.key}>{child}</li>)}
        </ul>
        <div ref={gone} className="bora-drift__gone" aria-hidden="true" inert />
      </div>
    </>
  );
}

const css = `
.bora-drift { position: relative; width: 100%; min-width: 0; }
.bora-drift ul { display: grid; grid-template-columns: minmax(0, 1fr); margin: 0; padding: 0; list-style: none; }
.bora-drift li { position: relative; min-width: 0; list-style: none; }
.bora-drift__gone { position: absolute; inset: 0; z-index: 3; pointer-events: none; }
@media (prefers-reduced-motion: reduce) { .bora-drift li { animation: none; } }
`;
