"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { playSound, renderSound } from "./ui-sound";

export type FlapRow = {
  id: string;
  /** A logo before the words. */
  icon?: ReactNode;
  /** One text for each column. */
  cells: string[];
};
export type FlapBoardProps = {
  /** The name of each column and how many letters fit in it. */
  columns: { label: string; size: number; /** Leaves when the board is narrow. */ optional?: boolean }[];
  /** Change them and only the letters that are different turn. */
  rows: FlapRow[];
  /** What the board is about, for screen readers. */
  label: string;
  /** Clacks while the letters turn. */
  sound?: boolean;
  /** Called when someone presses a row. */
  onPress?: (id: string) => void;
  className?: string;
};

const LETTERS = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.:-+%$/";
const TURN = 74;

/** Counts how many letters are turning, so a hundred of them sound like a board and not like a storm. */
let last = 0;
function clack(side: number) {
  const time = performance.now();
  if (time - last < 34) return;
  last = time;
  void playSound("key-up", { volume: 0.07 + Math.random() * 0.05, pitch: 0.62 + Math.random() * 0.2, side });
}

/** The board of the old stations. Every letter is a pair of flaps that fall until they find the right one. */
export function FlapBoard({ columns, rows, label, sound = true, onPress, className }: FlapBoardProps) {
  const icons = rows.some((row) => row.icon);
  // How many letters fit across, with the spaces between columns
  const across = (list: FlapBoardProps["columns"]) => list.reduce((sum, { size }) => sum + size, 0) + (list.length - 1) * 0.7 + (icons ? 1.9 : 0);
  const wide = across(columns), narrow = across(columns.filter(({ optional }) => !optional));
  useEffect(() => { if (sound) void renderSound("key-up"); }, [sound]);
  let start = 0;
  return (
    <>
      <style href="bora-flap-board" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-flap ${className}` : "bora-flap"} style={{ "--wide": wide, "--narrow": narrow } as CSSProperties}>
        <table aria-label={label}>
          <thead><tr>{icons && <td />}{columns.map((column) => <th key={column.label} scope="col" data-optional={column.optional || undefined} style={{ "--size": column.size } as CSSProperties}>{column.label}</th>)}</tr></thead>
          <tbody>
            {rows.map((row, r) => (
              <tr key={r} data-press={onPress ? "" : undefined} onClick={onPress && (() => onPress(row.id))}>
                {icons && <td className="bora-flap__icon"><span key={row.id}>{row.icon}</span></td>}
                {columns.map((column, c) => {
                  const text = (row.cells[c] ?? "").toUpperCase().slice(0, column.size).padEnd(column.size);
                  start = c ? start + columns[c - 1].size : 0;
                  return (
                    <td key={column.label} data-optional={column.optional || undefined}>
                      {onPress && c === 0 ? <button type="button" className="bora-flap__said" onClick={(event) => { event.stopPropagation(); onPress(row.id); }}>{row.cells[c]}</button> : <span className="bora-flap__said">{row.cells[c]}</span>}
                      <span className="bora-flap__word" aria-hidden="true">{[...text].map((letter, i) => <Flap key={i} letter={letter} wait={(start + i) * 16 + r * 70} side={((start + i) / wide) * 1.2 - 0.6} sound={sound} />)}</span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function Flap({ letter, wait, side, sound }: { letter: string; wait: number; side: number; sound: boolean }) {
  const root = useRef<HTMLElement>(null);
  // It starts empty, and what it shows after that is only changed by hand
  const shown = useRef(" ");
  const loud = useRef(sound);
  useEffect(() => { loud.current = sound; }, [sound]);

  useEffect(() => {
    const [top, bottom, front, back] = root.current!.children as unknown as HTMLElement[];
    const write = (text: string, ...parts: HTMLElement[]) => { for (const part of parts) part.firstElementChild!.textContent = text; };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { shown.current = letter; write(letter, top, bottom, front, back); return; }
    let alive = true, timer: ReturnType<typeof setTimeout>;
    const running: Animation[] = [];
    // The real ones go through the whole alphabet. These take the end of the way, so nobody waits
    const goal = LETTERS.indexOf(letter), from = LETTERS.indexOf(shown.current);
    let left = shown.current === letter ? 0 : Math.min(7, goal < 0 || from < 0 ? 4 : (goal - from + LETTERS.length) % LETTERS.length);
    const step = () => {
      if (!alive || left <= 0) return;
      left--;
      const next = left ? LETTERS[(goal - left + LETTERS.length) % LETTERS.length] ?? " " : letter, old = shown.current;
      const time = left ? TURN : TURN * 2.1;
      shown.current = next;
      write(next, top, back);
      write(old, bottom, front);
      front.style.visibility = back.style.visibility = "visible";
      const fall = front.animate([{ transform: "rotateX(0deg)", filter: "brightness(1)" }, { transform: "rotateX(-90deg)", filter: "brightness(0.5)" }], { duration: time * 0.5, easing: "cubic-bezier(0.5, 0, 0.9, 0.6)", fill: "forwards" });
      const land = back.animate(left ? [{ transform: "rotateX(90deg)", filter: "brightness(1.5)" }, { transform: "rotateX(0deg)", filter: "brightness(1)" }]
        // The last one bounces a little before it rests
        : [{ transform: "rotateX(90deg)", filter: "brightness(1.5)" }, { transform: "rotateX(0deg)", filter: "brightness(1)", offset: 0.5 }, { transform: "rotateX(15deg)", offset: 0.72 }, { transform: "rotateX(0deg)" }], { duration: time * (left ? 0.5 : 1), delay: time * (left ? 0.5 : 0.25), easing: "ease-out", fill: "both" });
      running.push(fall, land);
      land.onfinish = () => {
        write(next, bottom, front);
        front.style.visibility = back.style.visibility = "";
        fall.cancel();
        land.cancel();
        running.length = 0;
        if (loud.current) clack(side);
        step();
      };
    };
    if (left) timer = setTimeout(step, wait);
    return () => {
      alive = false;
      clearTimeout(timer);
      running.forEach((one) => one.cancel());
      write(shown.current, top, bottom, front, back);
      front.style.visibility = back.style.visibility = "";
    };
  }, [letter, wait, side]);

  return <i ref={root}><span><b> </b></span><span><b> </b></span><span><b> </b></span><span><b> </b></span></i>;
}

const css = `
.bora-flap { container-type: inline-size; box-sizing: border-box; width: 100%; padding: clamp(10px, 2.4%, 22px); border-radius: 22px; background: linear-gradient(170deg, #26272a, #17181a 55%, #111214); color: #f1ece0; box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.09), inset 0 1px 0 rgb(255 255 255 / 0.14), 0 30px 60px -28px rgb(0 0 0 / 0.6); }
.bora-flap table { --u: calc(100cqw / var(--wide)); display: block; border-spacing: 0; font-size: calc(var(--u) * 0.98); }
.bora-flap :is(thead, tbody) { display: block; }
@container (max-width: 520px) { .bora-flap table { --u: calc(100cqw / var(--narrow)); } .bora-flap [data-optional] { display: none; } }
.bora-flap tr { display: flex; gap: calc(var(--u) * 0.7); }
.bora-flap tbody tr { margin-top: calc(var(--u) * 0.26); border-radius: calc(var(--u) * 0.2); }
.bora-flap tr[data-press] { cursor: pointer; }
.bora-flap :is(td, th) { position: relative; padding: 0; }
.bora-flap th { width: calc(var(--u) * var(--size)); padding-bottom: 2px; color: #a8a399; font-size: max(10.5px, var(--u) * 0.44); font-weight: 500; text-align: left; white-space: nowrap; }
.bora-flap thead td, .bora-flap__icon { flex: none; width: calc(var(--u) * 1.2); }
.bora-flap__icon { display: grid; place-items: center; perspective: 200px; }
.bora-flap__icon > span { display: grid; place-items: center; width: calc(var(--u) * 1.2); height: calc(var(--u) * 1.2); border-radius: calc(var(--u) * 0.24); background: #f1ece0; color: #171614; }
.bora-flap__icon svg { width: 66%; height: 66%; }
.bora-flap__said { position: absolute; width: 1px; height: 1px; margin: 0; padding: 0; overflow: hidden; border: 0; clip-path: inset(50%); white-space: nowrap; }
.bora-flap tr:has(:focus-visible) { outline: 2px solid #e2a043; outline-offset: 3px; }
.bora-flap__word { display: flex; }
.bora-flap__word > i { position: relative; box-sizing: border-box; width: var(--u); height: calc(var(--u) * 1.56); border: solid transparent; border-width: 0 calc(var(--u) * 0.035); font-style: normal; perspective: calc(var(--u) * 6); }
.bora-flap__word > i > span { position: absolute; inset: 0 0 calc(50% + 0.5px); overflow: hidden; border-radius: calc(var(--u) * 0.13) calc(var(--u) * 0.13) 0 0; background: linear-gradient(#303236, #26282b); transform-origin: 50% 100%; backface-visibility: hidden; }
.bora-flap__word > i > span:nth-child(even) { inset: calc(50% + 0.5px) 0 0; border-radius: 0 0 calc(var(--u) * 0.13) calc(var(--u) * 0.13); background: linear-gradient(#202124, #2a2c2f); transform-origin: 50% 0; }
.bora-flap__word > i > span:nth-child(n + 3) { z-index: 1; visibility: hidden; }
.bora-flap__word b { position: absolute; inset: 0 0 auto; height: calc(var(--u) * 1.56); font-weight: 560; line-height: calc(var(--u) * 1.56); text-align: center; }
.bora-flap__word > i > span:nth-child(even) b { inset: auto 0 0; }
.bora-flap__word > i::after { content: ""; position: absolute; z-index: 2; inset: calc(50% - 0.5px) 0 auto; height: 1px; background: #070708; }
@media (prefers-reduced-motion: no-preference) {
  .bora-flap__icon > span { animation: bora-flap-in 460ms cubic-bezier(0.3, 1.4, 0.5, 1) backwards; }
  /* The hand that passes over them lifts them a little */
  .bora-flap__word > i > span:nth-child(2) { transition: transform 700ms cubic-bezier(0.3, 1.9, 0.4, 1); }
  @media (hover: hover) { .bora-flap__word > i:hover > span:nth-child(2) { transform: rotateX(24deg); transition-duration: 90ms; } }
  @keyframes bora-flap-in { from { transform: rotateX(-90deg); } }
}
`;
