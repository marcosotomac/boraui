"use client";

import { useEffect, useRef, type ReactNode } from "react";

export type SmoothHeightProps = {
  /** When this content changes size, the space around it glides to the new height. */
  children: ReactNode;
  className?: string;
};

export function SmoothHeight({ children, className }: SmoothHeightProps) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = outer.current;
    const content = inner.current;
    if (!box || !content || typeof ResizeObserver === "undefined") return; // some test environments lack it
    let last = content.offsetHeight;
    let running: Animation | undefined;
    const observer = new ResizeObserver(() => {
      const next = content.offsetHeight;
      if (Math.abs(next - last) < 1) return;
      const from = running ? box.offsetHeight : last; // continues from where an unfinished glide is
      last = next;
      running?.cancel();
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const glide = box.animate([{ height: `${from}px`, overflow: "clip" }, { height: `${next}px`, overflow: "clip" }], { duration: 320, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
      running = glide;
      glide.onfinish = () => { if (running === glide) running = undefined; };
    });
    observer.observe(content);
    return () => {
      observer.disconnect();
      running?.cancel();
    };
  }, []);
  return (
    <div ref={outer} className={className}>
      {/* flow-root keeps the margins of the content inside the measured height */}
      <div ref={inner} style={{ display: "flow-root" }}>{children}</div>
    </div>
  );
}
