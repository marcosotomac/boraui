"use client";

import type { CSSProperties, ReactNode } from "react";
import { Glance } from "./glance";

export type BuildStripProps = {
  status: "building" | "ready" | "failed";
  /** From 0 to 1. */
  progress: number;
  /** How long it has taken. */
  seconds: number;
  branch: string;
  commit: string;
  /** The mark of who builds it. */
  logo?: ReactNode;
  /** The word for each status. */
  words?: Partial<Record<"building" | "ready" | "failed", string>>;
  bare?: boolean;
  className?: string;
};

const BARS = 30;
const mix = (from: number[], to: number[], much: number) => `rgb(${from.map((value, i) => Math.round(value + (to[i] - value) * much)).join(" ")})`;

/** A build you can follow without reading the log. The strips light up one by one, and close into a single piece when it is ready. */
export function BuildStrip({ status, progress, seconds, branch, commit, logo, words, bare, className }: BuildStripProps) {
  const lit = status === "ready" ? BARS : Math.round(Math.min(1, Math.max(0, progress)) * BARS), word = { building: "Building", ready: "Ready", failed: "Failed", ...words }[status];
  const clock = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
  return (
    <Glance label={`Build of ${branch}`} className={className} bare={bare} icon={logo} color={status === "ready" ? "#5fe08a" : status === "failed" ? "#ff7a6b" : "#ffc24d"} value={<span key={status} className="bora-build__word" role="status">{word}</span>} side={<code className="bora-build__clock">{clock}</code>}>
      <style href="bora-build-strip" precedence="default">
        {css}
      </style>
      <div className="bora-build" data-status={status} role="progressbar" aria-label="Progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((status === "ready" ? 1 : progress) * 100)}>
        {Array.from({ length: BARS }, (_, i) => <i key={i} data-lit={i < lit || undefined} data-tip={(status === "building" && i === lit) || undefined} style={{ "--c": mix([255, 122, 48], [255, 232, 140], i / BARS), "--i": i } as CSSProperties} />)}
      </div>
      <p className="bora-glance__foot"><span><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><circle cx="5" cy="4.2" r="2.2" /><circle cx="5" cy="15.8" r="2.2" /><circle cx="15" cy="5.5" r="2.2" /><path d="M5 6.4v7.2M15 7.7c0 3.8-3.5 3.8-7 4.3-1.8.3-3 .9-3 2" /></svg><code>{branch}</code></span><code>{commit}</code></p>
    </Glance>
  );
}

const css = `
.bora-build { display: flex; height: 46px; overflow: hidden; margin: 0; border-radius: 13px; }
.bora-build > i { flex: 1; margin: 0 1.6px; border-radius: 1.5px; background: #37373b; transform: skewX(-22deg) scaleX(1.02); transition: background-color 420ms, margin 700ms calc(var(--i) * 16ms) cubic-bezier(0.22, 1, 0.36, 1), transform 700ms calc(var(--i) * 16ms) cubic-bezier(0.22, 1, 0.36, 1); }
.bora-build > i:first-child { margin-left: -12px; } .bora-build > i:last-child { margin-right: -12px; }
.bora-build > i[data-lit] { background: var(--c); animation: bora-build-lit 520ms cubic-bezier(0.22, 1, 0.36, 1); }
.bora-build[data-status="building"] > i[data-lit] { animation: bora-build-lit 520ms cubic-bezier(0.22, 1, 0.36, 1), bora-build-run 2.2s calc(var(--i) * 52ms + 520ms) infinite; }
.bora-build > i[data-tip] { animation: bora-build-tip 1s ease-in-out infinite alternate; }
.bora-build[data-status="ready"] > i { margin-inline: -0.6px; background: #5fe08a; transition-delay: calc(var(--i) * 16ms); transform: skewX(-22deg) scaleX(1.12); animation: none; }
.bora-build[data-status="failed"] > i[data-lit] { background: #ff6a5a; animation: bora-build-fall 620ms calc((30 - var(--i)) * 9ms) cubic-bezier(0.22, 1, 0.36, 1); }
.bora-build__word { display: inline-block; animation: bora-build-word 560ms cubic-bezier(0.22, 1, 0.36, 1); }
.bora-build__clock { font-size: inherit; }
@keyframes bora-build-lit { from { background: #fff; } }
@keyframes bora-build-run { 0%, 24%, 100% { filter: none; } 9% { filter: brightness(1.28) saturate(0.8); } }
@keyframes bora-build-tip { to { background: #7a6540; } }
@keyframes bora-build-fall { 35% { transform: skewX(-6deg) translateY(5px); } }
@keyframes bora-build-word { from { opacity: 0; filter: blur(7px); transform: translateY(9px); } }
@media (prefers-reduced-motion: reduce) { .bora-build > i, .bora-build__word { transition: none !important; animation: none !important; } }
`;
