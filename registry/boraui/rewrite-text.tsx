"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

export type RewriteTextProps = {
  /** When it changes, the words that stay glide to their new place, the old ones blow away and the new ones land. */
  children: string;
  /** Tints the new words for a moment, so people notice them. */
  tint?: boolean;
  className?: string;
};

type Word = { id: number; text: string; space: string; fresh: boolean };

/** Keeps the identity of every word both versions share, in order. */
function rewrite(before: Word[], text: string, nextId: () => number): Word[] {
  const after = [...text.matchAll(/(\S+)(\s*)/g)];
  const same = (i: number, j: number) => before[i].text === after[j][1];
  const table = Array.from({ length: before.length + 1 }, () => new Uint16Array(after.length + 1));
  for (let i = before.length - 1; i >= 0; i--) for (let j = after.length - 1; j >= 0; j--) table[i][j] = same(i, j) ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1]);
  let i = 0;
  return after.map(([, word, space], j) => {
    while (i < before.length && !same(i, j) && table[i + 1][j] >= table[i][j + 1]) i++;
    const kept = i < before.length && same(i, j);
    return { id: kept ? before[i++].id : nextId(), text: word, space, fresh: !kept && before.length > 0 };
  });
}

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

/** One version of a text becomes the next in front of you, word by word. */
export function RewriteText({ children, tint = true, className }: RewriteTextProps) {
  const [shown, setShown] = useState(() => { const words = rewrite([], children, counter(0)); return { text: children, words, last: words.length }; });
  if (shown.text !== children) {
    const next = counter(shown.last);
    setShown({ text: children, words: rewrite(shown.words, children, next), last: shown.last + children.length });
  }
  const root = useRef<HTMLSpanElement>(null);
  const gone = useRef<HTMLSpanElement>(null);
  const places = useRef(new Map<number, { x: number; y: number; text: string }>());

  const measure = () => {
    const map = new Map<number, { x: number; y: number; text: string }>();
    for (const el of root.current!.querySelectorAll<HTMLElement>("[data-word]")) map.set(Number(el.dataset.word), { x: el.offsetLeft, y: el.offsetTop, text: el.textContent! });
    return map;
  };

  useLayoutEffect(() => {
    const before = places.current;
    const now = measure();
    places.current = now;
    if (!before.size || !root.current!.animate || typeof matchMedia !== "function" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gone.current!.replaceChildren();
    let left = 0;
    for (const [id, old] of before) {
      if (now.has(id)) continue;
      const ghost = document.createElement("span");
      ghost.textContent = old.text;
      ghost.style.cssText = `left:${old.x}px;top:${old.y}px`;
      gone.current!.append(ghost);
      ghost.animate([{ opacity: 1 }, { opacity: 0, filter: "blur(4px)", transform: `translate(${18 + (id % 4) * 7}px, ${-12 - (id % 3) * 6}px) rotate(${6 + (id % 5) * 2}deg)` }], { duration: 420, delay: Math.min(160, left++ * 18), easing: "cubic-bezier(0.4, 0, 0.9, 0.6)", fill: "both" }).onfinish = () => ghost.remove();
    }
    let landed = 0;
    for (const el of root.current!.querySelectorAll<HTMLElement>("[data-word]")) {
      const id = Number(el.dataset.word);
      const old = before.get(id);
      const place = now.get(id)!;
      if (!old) el.animate([{ opacity: 0, filter: "blur(5px)", transform: "translateY(0.5em) scale(0.96)" }, { opacity: 1, filter: "none", transform: "none" }], { duration: 520, delay: 220 + Math.min(360, landed++ * 26), easing: EASE, fill: "backwards" });
      else if (Math.abs(old.x - place.x) + Math.abs(old.y - place.y) > 1) el.animate([{ transform: `translate(${old.x - place.x}px, ${old.y - place.y}px)` }, { transform: "none" }], { duration: 640, delay: 90, easing: EASE, fill: "backwards" });
    }
  }, [shown]);

  useEffect(() => {
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => { if (root.current) places.current = measure(); });
    observer.observe(root.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <style href="bora-rewrite-text" precedence="default">
        {css}
      </style>
      <span ref={root} className={className ? `bora-rewrite ${className}` : "bora-rewrite"} data-tint={tint || undefined}>
        {shown.words.map((word) => <span key={word.id}><span data-word={word.id} data-fresh={word.fresh || undefined}>{word.text}</span>{word.space}</span>)}
        <span ref={gone} className="bora-rewrite__gone" aria-hidden="true" />
      </span>
    </>
  );
}

const counter = (from: number) => () => from++;

const css = `
.bora-rewrite { position: relative; display: block; white-space: pre-wrap; }
.bora-rewrite [data-word] { display: inline-block; max-width: 100%; border-radius: 0.3em; }
.bora-rewrite[data-tint] [data-fresh] { animation: bora-rewrite-tint 2.6s 500ms ease-out backwards; }
.bora-rewrite__gone > span { position: absolute; white-space: nowrap; pointer-events: none; }
@keyframes bora-rewrite-tint { 0%, 45% { background: rgb(18 160 148 / 0.2); } }
@media (prefers-reduced-motion: reduce) { .bora-rewrite[data-tint] [data-fresh] { animation-duration: 4s; animation-timing-function: step-end; } }
`;
