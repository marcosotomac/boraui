"use client";

import { useEffect, useRef, useState } from "react";

export type TextRevealProps = {
  /** Words appear one after another, once, when the text scrolls into view. */
  children: string;
  /** Milliseconds between words. The whole text never takes more than a second. */
  stagger?: number;
  className?: string;
};

export function TextReveal({ children, stagger = 50, className }: TextRevealProps) {
  const root = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (!root.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setShown(true);
      observer.disconnect();
    }, { threshold: 0.3 });
    observer.observe(root.current);
    return () => observer.disconnect();
  }, []);
  const words = children.split(/\s+/).filter(Boolean);
  const step = Math.min(stagger, 700 / Math.max(1, words.length));
  return (
    <>
      <style href="bora-text-reveal" precedence="default">
        {css}
      </style>
      <span ref={root} className={className ? `bora-reveal ${className}` : "bora-reveal"} data-shown={shown || undefined}>
        <span className="bora-reveal__sr">{children}</span>
        {words.map((word, index) => (
          <span key={index} aria-hidden="true"><span style={{ transitionDelay: `${index * step}ms` }}>{word}</span> </span>
        ))}
      </span>
    </>
  );
}

const css = `
.bora-reveal { position: relative; }
.bora-reveal > span > span { display: inline-block; opacity: 0; filter: blur(4px); transform: translateY(0.3em); transition: opacity 500ms, filter 500ms, transform 600ms cubic-bezier(0.22, 1, 0.36, 1); }
.bora-reveal[data-shown] > span > span { opacity: 1; filter: none; transform: none; }
.bora-reveal__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@media (scripting: none) { .bora-reveal > span > span { opacity: 1; filter: none; transform: none; } }
@media (prefers-reduced-motion: reduce) { .bora-reveal > span > span { opacity: 1; filter: none; transform: none; transition: none; } }
`;
