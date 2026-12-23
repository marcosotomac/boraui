"use client";

import { useEffect, useRef, useState } from "react";

export type TextSwapProps = {
  /** When it changes, the old text melts into the new one and the width follows. */
  children: string;
  className?: string;
};

export function TextSwap({ children, className }: TextSwapProps) {
  const [previous, setPrevious] = useState<{ text: string; key: number }>();
  const last = useRef(children);
  const root = useRef<HTMLSpanElement>(null);
  const width = useRef(0);
  const count = useRef(0);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (last.current !== children) {
      setPrevious({ text: last.current, key: ++count.current });
      last.current = children;
      const next = el.offsetWidth;
      if (width.current && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        el.animate([{ width: `${width.current}px` }, { width: `${next}px` }], { duration: 300, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
      }
    }
    width.current = el.offsetWidth;
  }, [children]);

  return (
    <>
      <style href="bora-text-swap" precedence="default">
        {css}
      </style>
      <span ref={root} className={className ? `bora-swap ${className}` : "bora-swap"}>
        {previous && <span key={`old-${previous.key}`} className="bora-swap__old" aria-hidden="true">{previous.text}</span>}
        <span key={children} className={previous ? "bora-swap__new" : undefined}>{children}</span>
      </span>
    </>
  );
}

const css = `
.bora-swap { position: relative; display: inline-block; white-space: nowrap; vertical-align: bottom; }
.bora-swap > span { display: inline-block; }
.bora-swap__new { animation: bora-swap-in 300ms cubic-bezier(0.22, 1, 0.36, 1); }
.bora-swap__old { position: absolute; inset: 0 auto auto 0; pointer-events: none; animation: bora-swap-out 200ms cubic-bezier(0.22, 1, 0.36, 1) forwards; }
@keyframes bora-swap-in { from { opacity: 0; filter: blur(3px); transform: translateY(0.35em); } }
@keyframes bora-swap-out { to { opacity: 0; filter: blur(3px); transform: translateY(-0.35em); } }
@media (prefers-reduced-motion: reduce) { .bora-swap__old { display: none; } .bora-swap__new { animation: none; } }
`;
