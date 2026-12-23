"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

export type TextMark = {
  /** The exact words to mark. The first match counts. */
  text: string;
  /** highlight what matters, underline what to check, or strike what goes. */
  kind?: "highlight" | "underline" | "strike";
  hue?: "yellow" | "teal" | "pink";
  /** Why it is marked, read by screen readers after the words. */
  note?: string;
};

export type MarkerTextProps = {
  children: string;
  /** Drawn one after another, in the order of the text. */
  marks: TextMark[];
  /** Turn it off to leave the text clean, and on again to draw. */
  active?: boolean;
  className?: string;
};

/** An agent reads with a marker in its hand, stroke by stroke, even when the words run over several lines. */
export function MarkerText({ children, marks, active = true, className }: MarkerTextProps) {
  const root = useRef<HTMLSpanElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") {
      setSeen(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setSeen(true);
      observer.disconnect();
    }, { threshold: 0.4 });
    observer.observe(root.current!);
    return () => observer.disconnect();
  }, []);

  const found = marks.map((mark) => ({ ...mark, at: children.indexOf(mark.text) })).filter((mark) => mark.at >= 0 && mark.text).sort((a, b) => a.at - b.at);
  const parts: (string | (TextMark & { at: number; delay: number; time: number }))[] = [];
  let end = 0;
  let clock = 150;
  for (const mark of found) {
    if (mark.at < end) continue; // overlaps the one before
    const time = Math.min(1100, 260 + mark.text.length * 13);
    parts.push(children.slice(end, mark.at), { ...mark, delay: clock, time });
    end = mark.at + mark.text.length;
    clock += time + 140;
  }
  parts.push(children.slice(end));

  return (
    <>
      <style href="bora-marker-text" precedence="default">
        {css}
      </style>
      <span ref={root} className={className ? `bora-marker ${className}` : "bora-marker"} data-on={(seen && active) || undefined}>
        {parts.map((part) => typeof part === "string" ? part : (
          <mark key={part.at} data-kind={part.kind ?? "highlight"} data-hue={part.hue ?? "yellow"} style={{ "--delay": `${part.delay}ms`, "--time": `${part.time}ms` } as CSSProperties}>
            {part.text}{part.note && <span className="bora-marker__note"> ({part.note})</span>}
          </mark>
        ))}
      </span>
    </>
  );
}

// The same stroke, by hand: thick on the way in, thinner on the way out
const stroke = (color: string) => `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 24' preserveAspectRatio='none'%3E%3Cpath fill='${color}' d='M2 6C40 2 92 4 140 2.500 164 2 188 3 198 4.500 199.500 9 198 16 197 20 160 22.500 104 20 62 22 38 23 14 22.500 3 21 1 16 .5 10 2 6Z'/%3E%3C/svg%3E")`;
const line = (color: string) => `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 10' preserveAspectRatio='none'%3E%3Cpath fill='none' stroke='${color}' stroke-width='2.600' stroke-linecap='round' d='M2 6C34 2 66 8 100 5s66-3 98 1'/%3E%3C/svg%3E")`;

const css = `
.bora-marker mark { padding: 0.08em 0.14em; margin: 0 -0.14em; background: no-repeat 0 50% / 0% 100%; color: inherit; }
.bora-marker mark[data-kind="highlight"] { background-image: ${stroke("rgb(250 200 40 / 0.42)")}; }
.bora-marker mark[data-kind="highlight"][data-hue="teal"] { background-image: ${stroke("rgb(30 175 160 / 0.3)")}; }
.bora-marker mark[data-kind="highlight"][data-hue="pink"] { background-image: ${stroke("rgb(235 100 165 / 0.3)")}; }
.bora-marker mark:is([data-kind="underline"], [data-kind="strike"]) { background-position: 0 100%; background-size: 0% 0.34em; background-image: ${line("rgb(214 150 10)")}; }
.bora-marker mark:is([data-kind="underline"], [data-kind="strike"])[data-hue="teal"] { background-image: ${line("rgb(24 155 142)")}; }
.bora-marker mark:is([data-kind="underline"], [data-kind="strike"])[data-hue="pink"] { background-image: ${line("rgb(215 80 145)")}; }
.bora-marker mark[data-kind="strike"] { background-position: 0 58%; }
.bora-marker[data-on] mark { background-size: 100% 100%; transition: background-size var(--time) var(--delay) cubic-bezier(0.5, 0.1, 0.3, 1); }
.bora-marker[data-on] mark:is([data-kind="underline"], [data-kind="strike"]) { background-size: 100% 0.34em; }
.bora-marker__note { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
@media (forced-colors: active) { .bora-marker mark { text-decoration: underline; } }
@media (prefers-reduced-motion: reduce) { .bora-marker[data-on] mark { transition: none; } }
`;
