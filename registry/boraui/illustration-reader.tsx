"use client";

import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { feel } from "./touch-feel";

export type ReaderLine = { label: string; value: string; /** What is wrong with it. Written under the line once it has been read. */ issue?: string };
export type IllustrationReaderProps = {
  title: string;
  /** A number or a date, at the other end of the heading. */
  note?: string;
  lines: ReaderLine[];
  /** How many lines have been read already. */
  defaultRead?: number;
  onRead?: (read: number) => void;
  className?: string;
};

const ROW = 50;
/** A paper being read line by line under a ruler. Drag the ruler down and it marks what is wrong. */
export function IllustrationReader({ title, note, lines, defaultRead = 0, onRead, className }: IllustrationReaderProps) {
  const last = lines.length, [read, setRead] = useState(Math.min(defaultRead, last)), [held, setHeld] = useState<number>(), start = useRef({ y: 0, at: 0, scale: 1 });
  const at = held ?? read, passed = Math.round(at), wrong = lines.slice(0, passed).filter((line) => line.issue).length, total = lines.filter((line) => line.issue).length;
  const go = (next: number) => { const to = Math.max(0, Math.min(last, next)); if (to === read) return; feel(lines[to - 1]?.issue && to > read ? "tick" : "tap"); setRead(to); onRead?.(to); };
  const down = (event: PointerEvent<HTMLDivElement>) => { event.currentTarget.setPointerCapture(event.pointerId); start.current = { y: event.clientY, at: read, scale: event.currentTarget.getBoundingClientRect().height / event.currentTarget.offsetHeight || 1 }; setHeld(read); };
  const move = (event: PointerEvent<HTMLDivElement>) => { if (held === undefined) return; const next = Math.max(0, Math.min(last, start.current.at + (event.clientY - start.current.y) / start.current.scale / ROW)); if (Math.round(next) > passed && lines[Math.round(next) - 1]?.issue) feel("tick"); setHeld(next); };
  const drop = () => { if (held === undefined) return; const to = Math.round(held); setHeld(undefined); setRead(to); if (to !== read) onRead?.(to); };
  const key = (event: KeyboardEvent) => { const to = ({ ArrowDown: read + 1, ArrowRight: read + 1, ArrowUp: read - 1, ArrowLeft: read - 1, Home: 0, End: last } as Record<string, number>)[event.key]; if (to === undefined) return; event.preventDefault(); go(to); };
  return (
    <div className={className ? `bora-proofread ${className}` : "bora-proofread"}>
      <style href="bora-illustration-reader" precedence="default">
        {css}
      </style>
      <div className="bora-proofread__paper">
        <p className="bora-proofread__head"><b>{title}</b>{note && <span>{note}</span>}</p>
        <ul>{lines.map((line, i) => <li key={line.label} data-bad={(line.issue && i < passed) || undefined}><span>{line.label}</span><b>{line.value}{line.issue && <svg viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M88 5C62-1 12 1 4 13S38 30 66 27 104 12 84 5 52 3 40 5" /></svg>}</b>{line.issue && <em aria-hidden={i >= passed || undefined}>{line.issue}</em>}</li>)}</ul>
        <div className="bora-proofread__ruler" data-held={held !== undefined || undefined} style={{ "--at": `${at * ROW}px` } as CSSProperties} role="slider" tabIndex={0} aria-label="Ruler" aria-orientation="vertical" aria-valuemin={0} aria-valuemax={last} aria-valuenow={passed} aria-valuetext={`${passed} of ${last} lines read, ${wrong} marked`} onPointerDown={down} onPointerMove={move} onPointerUp={drop} onPointerCancel={drop} onKeyDown={key}><i /></div>
      </div>
      <p className="bora-proofread__sum" role="status">{passed < last ? `${wrong || "Nothing"} marked so far` : total ? `${total} to put right` : "Nothing to put right"}</p>
    </div>
  );
}

const css = `
.bora-proofread { --_card: #fff; --_tray: #f1ede6; --_ink: #2a221b; --_soft: #6f6458; --_line: #ddd3c5; --_edge: rgb(70 45 20 / 0.09); --_red: #ad3f26; --_wash: #fbeae3; --_green: #3f6f4c; --_mint: #e6f0e4; --_drop: 0 18px 34px -20px rgb(70 40 14 / 0.42), 0 2px 5px -2px rgb(70 40 14 / 0.12); --_ease: cubic-bezier(0.22, 1, 0.36, 1); box-sizing: border-box; width: 100%; max-width: 400px; margin-inline: auto; color: var(--_ink); font-size: 14px; line-height: 20px; letter-spacing: -0.005em; } :where(.dark, [data-theme="dark"]) .bora-proofread { --_card: #2a2724; --_tray: #1f1d1b; --_ink: #f3ece2; --_soft: #b5aa9d; --_line: #4a433b; --_edge: rgb(255 240 220 / 0.1); --_red: #f0957b; --_wash: #46271e; --_green: #9fcfaa; --_mint: #24382a; --_drop: 0 18px 34px -18px rgb(0 0 0 / 0.7); }
.bora-proofread { padding-inline: 14px; }
.bora-proofread__paper { position: relative; padding: 18px 16px 34px; border-radius: 5px; background: var(--_card); box-shadow: 0 0 0 1px var(--_edge), var(--_drop); } .bora-proofread__head { display: flex; justify-content: space-between; gap: 12px; height: 34px; margin: 0; } .bora-proofread__head b { min-width: 0; overflow: hidden; font-weight: 600; text-overflow: ellipsis; white-space: nowrap; } .bora-proofread__head span { flex: none; color: var(--_soft); font-variant-numeric: tabular-nums; }
.bora-proofread ul { margin: 0; padding: 0; list-style: none; } .bora-proofread li { display: grid; grid-template-columns: 1fr auto; align-content: center; box-sizing: border-box; height: 50px; border-top: 1px solid var(--_line); } .bora-proofread li > span { color: var(--_soft); } .bora-proofread li > b { position: relative; font-weight: 500; font-variant-numeric: tabular-nums; } .bora-proofread li em { grid-column: 1 / -1; height: 0; color: var(--_red); font-size: 13px; line-height: 17px; font-style: normal; opacity: 0; transition: height 420ms var(--_ease), opacity 300ms; } .bora-proofread li[data-bad] em { height: 17px; opacity: 1; }
.bora-proofread li svg { position: absolute; inset: -4px -9px; width: calc(100% + 18px); height: calc(100% + 8px); overflow: visible; } .bora-proofread li path { fill: none; stroke: var(--_red); stroke-width: 1.6; stroke-linecap: round; vector-effect: non-scaling-stroke; stroke-dasharray: 1; stroke-dashoffset: 1; opacity: 0; transition: stroke-dashoffset 620ms var(--_ease), opacity 60ms; } .bora-proofread li[data-bad] path { stroke-dashoffset: 0; opacity: 1; }
.bora-proofread__ruler { position: absolute; top: 52px; left: -14px; right: -14px; height: 28px; border-radius: 4px; background: linear-gradient(rgb(255 255 255 / 0.5), rgb(255 255 255 / 0) 40%), rgb(226 160 74 / 0.5); box-shadow: inset 0 0 0 1px rgb(150 92 20 / 0.34), inset 0 1px rgb(255 255 255 / 0.7), 0 12px 18px -10px rgb(90 52 10 / 0.5); transform: translateY(var(--at)); transition: transform 560ms var(--_ease), box-shadow 300ms; cursor: grab; touch-action: none; } .bora-proofread__ruler[data-held] { cursor: grabbing; transition: box-shadow 300ms; box-shadow: inset 0 0 0 1px rgb(150 92 20 / 0.34), inset 0 1px rgb(255 255 255 / 0.7), 0 22px 26px -12px rgb(90 52 10 / 0.55); } .bora-proofread__ruler:focus-visible { outline: 2px solid var(--_red); outline-offset: 3px; } .bora-proofread__ruler::after { content: ""; position: absolute; inset: -9px 0; }
.bora-proofread__ruler i { position: absolute; inset: 0 12px; background: repeating-linear-gradient(90deg, rgb(84 48 8 / 0.75) 0 1px, transparent 1px 40px) 0 0 / 100% 12px no-repeat, repeating-linear-gradient(90deg, rgb(84 48 8 / 0.5) 0 1px, transparent 1px 8px) 0 0 / 100% 6px no-repeat; } .bora-proofread__sum { margin: 14px 0 0; color: var(--_soft); text-align: center; }
@media (prefers-reduced-motion: reduce) { .bora-proofread *, .bora-proofread *::after { animation: none !important; transition: none !important; } }
`;
