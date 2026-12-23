"use client";

import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";

export type FoldAwayProps = {
  /** False folds it up. True unfolds it again, even halfway. */
  show: boolean;
  /** Put the space around it inside, as padding, so it folds away too. */
  children: ReactNode;
  /** Called once it is folded. Remove it here, or keep it to allow an undo. */
  onGone?: () => void;
  className?: string;
};

/** Folds a card like a letter until there is nothing left, and opens the same creases to bring it back. */
export function FoldAway({ show, children, onGone, className }: FoldAwayProps) {
  const box = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const paper = useRef<HTMLDivElement>(null);
  const folded = useRef(show ? 0 : 1);
  const first = useRef(true);
  const done = useRef(onGone);
  done.current = onGone;

  useLayoutEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const goal = show ? 0 : 1;
    const from = folded.current;
    const rest = () => {
      folded.current = goal;
      paper.current?.replaceChildren();
      box.current?.removeAttribute("data-folding");
      if (box.current) box.current.style.height = "";
      if (!show) done.current?.();
    };
    if (from === goal && !box.current!.hasAttribute("data-folding")) return;
    if (typeof matchMedia !== "function" || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      rest();
      return;
    }
    const height = sheet.current!.offsetHeight;
    const creases = Math.max(2, Math.min(6, Math.round(height / 64)));
    const part = height / creases;
    // Each strip shows its own slice of a copy. The real content stays in place, so nothing loses its state.
    const strips = Array.from({ length: creases }, (_, index) => {
      const strip = document.createElement("div");
      const copy = sheet.current!.cloneNode(true) as HTMLElement;
      for (const el of copy.querySelectorAll("[id], [name]")) { el.removeAttribute("id"); el.removeAttribute("name"); }
      copy.style.marginTop = `${-index * part}px`;
      strip.style.height = `${part + (index < creases - 1 ? 0.6 : 0)}px`;
      strip.append(copy);
      return strip;
    });
    paper.current!.replaceChildren(...strips);
    box.current!.setAttribute("data-folding", "");
    const time = 200 + 340 * Math.abs(goal - from);
    const paint = (value: number) => {
      folded.current = value;
      const angle = (value * Math.PI) / 2;
      const flat = part * Math.cos(angle);
      strips.forEach((strip, index) => {
        const odd = index % 2 === 1;
        strip.style.transform = `translate3d(0, ${index * flat}px, ${odd ? -part * Math.sin(angle) : 0}px) rotateX(${(odd ? 1 : -1) * value * 90}deg)`;
        strip.style.filter = `brightness(${1 - Math.sin(angle) * (odd ? 0.05 : 0.2)})`;
      });
      paper.current!.style.opacity = String(Math.min(1, (1 - value) * 5));
      box.current!.style.height = `${height * Math.cos(angle)}px`;
    };
    paint(from);
    const began = performance.now();
    let frame = requestAnimationFrame(function fold(now) {
      const passed = Math.min(1, Math.max(0, now - began) / time);
      const eased = passed < 0.5 ? 4 * passed ** 3 : 1 - (-2 * passed + 2) ** 3 / 2;
      paint(from + (goal - from) * eased);
      if (passed < 1) frame = requestAnimationFrame(fold);
      else rest();
    });
    return () => cancelAnimationFrame(frame);
  }, [show]);
  useEffect(() => { if (box.current) box.current.inert = !show; }, [show]);

  return (
    <>
      <style href="bora-fold-away" precedence="default">
        {css}
      </style>
      <div ref={box} className={className ? `bora-fold ${className}` : "bora-fold"} data-gone={!show || undefined}>
        <div ref={sheet} className="bora-fold__sheet">{children}</div>
        <div ref={paper} className="bora-fold__paper" aria-hidden="true" />
      </div>
    </>
  );
}

const css = `
.bora-fold { position: relative; min-width: 0; }
.bora-fold[data-gone]:not([data-folding]) { height: 0; overflow: clip; visibility: hidden; }
.bora-fold__sheet { display: flow-root; }
.bora-fold[data-folding] > .bora-fold__sheet { visibility: hidden; }
.bora-fold__paper { position: absolute; inset: 0 0 auto; perspective: 900px; perspective-origin: 50% 0; pointer-events: none; }
.bora-fold__paper > div { position: absolute; inset: 0 0 auto; overflow: clip; overflow-clip-margin: 0; transform-origin: 50% 0; backface-visibility: visible; }
@media (prefers-reduced-motion: reduce) { .bora-fold__paper { display: none; } }
`;
