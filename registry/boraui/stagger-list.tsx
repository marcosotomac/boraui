"use client";

import { Children, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type StaggerListProps = {
  /** Direct children enter one after another once in view. */
  children: ReactNode;
  /** Milliseconds between items. Total cascade is capped so long lists stay brisk. */
  stagger?: number;
  /** Space between items in pixels. Defaults to 8. */
  gap?: number;
  className?: string;
};

/** Calm staggered entrance for agent steps, search hits or cards without dragging on long lists. */
export function StaggerList({ children, stagger = 45, gap = 8, className }: StaggerListProps) {
  const root = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (!root.current || typeof IntersectionObserver === "undefined") {
      setShown(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setShown(true);
        observer.disconnect();
      },
      { threshold: 0.15 },
    );
    observer.observe(root.current);
    return () => observer.disconnect();
  }, []);

  const items = Children.toArray(children);
  const step = Math.min(stagger, 420 / Math.max(1, items.length));

  return (
    <>
      <style href="bora-stagger-list" precedence="default">
        {css}
      </style>
      <div
        ref={root}
        className={className ? `bora-stagger ${className}` : "bora-stagger"}
        data-shown={shown || undefined}
        style={{ "--bora-stagger-gap": `${gap}px` } as CSSProperties}
      >
        {items.map((child, index) => (
          <div key={index} className="bora-stagger__item" style={{ transitionDelay: `${Math.round(index * step)}ms` }}>
            {child}
          </div>
        ))}
      </div>
    </>
  );
}

const css = `
.bora-stagger { display: grid; gap: var(--bora-stagger-gap, 8px); width: 100%; min-width: 0; }
.bora-stagger__item { min-width: 0; opacity: 0; transform: translateY(10px) scale(0.988); transition: opacity 340ms cubic-bezier(0.22, 1, 0.36, 1), transform 420ms cubic-bezier(0.22, 1, 0.36, 1); }
.bora-stagger[data-shown] .bora-stagger__item { opacity: 1; transform: none; }
@media (scripting: none) { .bora-stagger__item { opacity: 1; transform: none; } }
@media (prefers-reduced-motion: reduce) {
  .bora-stagger__item { opacity: 1; transform: none; transition: none; }
}
`;
