"use client";

import { useId, useState, type CSSProperties } from "react";
import { AgentMark } from "./agent-mark";

export type IllustrationJarProps = {
  /** Three to six things the agent remembers, in a few words. */
  memories?: string[];
  /** Accessible name of the group of lights. */
  label?: string;
  className?: string;
};

/** Where each light floats inside the glass, in percent. */
const PLACES = [[34, 64], [62, 48], [47, 80], [70, 74], [30, 40], [52, 32]];

/** What an agent remembers, kept as lights in a jar. Point at one to read it. */
export function IllustrationJar({ memories = ["Ana likes short emails", "Lamps ship on Tuesdays", "Never call before ten", "Lisbon pays in euros", "The cable was too short"], label = "Things the agent remembers", className }: IllustrationJarProps) {
  const id = useId();
  const [read, setRead] = useState(0);
  const shown = memories.slice(0, PLACES.length);
  const [x, y] = PLACES[read] ?? PLACES[0];
  return (
    <>
      <style href="bora-illustration-jar" precedence="default">
        {css}
      </style>
      <div role="group" aria-label={label} className={className ? `bora-jar ${className}` : "bora-jar"}>
        <p role="status" key={read}>{shown[read]}</p>
        <div className="bora-jar__glass">
          <span className="bora-jar__keeper"><AgentMark name="Keeper" character="puff" hue="violet" size={62} label={null} look={[(x - 50) / 40, 0.9]} /></span>
          <svg viewBox="0 0 200 220" fill="none" aria-hidden="true">
            <defs>
              <linearGradient id={`${id}g`} x1="0" x2="1"><stop stopColor="#fff" stopOpacity="0.5" /><stop offset="0.16" stopColor="#fff" stopOpacity="0.1" /><stop offset="0.8" stopColor="#fff" stopOpacity="0.05" /><stop offset="1" stopColor="#fff" stopOpacity="0.36" /></linearGradient>
              <radialGradient id={`${id}l`} cy="0.75"><stop stopColor="#ffd37a" stopOpacity="0.62" /><stop offset="1" stopColor="#ffd37a" stopOpacity="0" /></radialGradient>
            </defs>
            <ellipse cx="100" cy="210" rx="92" ry="9" fill="#0c0b2c" opacity="0.5" />
            <path d="M52 40h96c0 16 28 22 28 52v88a28 28 0 0 1-28 28H52a28 28 0 0 1-28-28V92c0-30 28-36 28-52Z" fill={`url(#${id}l)`} />
            <path d="M52 40h96c0 16 28 22 28 52v88a28 28 0 0 1-28 28H52a28 28 0 0 1-28-28V92c0-30 28-36 28-52Z" fill={`url(#${id}g)`} stroke="#fff" strokeOpacity="0.45" strokeWidth="1.5" />
            <path d="M37 96c0-14 7-20 13-27M37 112v58" stroke="#fff" strokeOpacity="0.75" strokeWidth="5" strokeLinecap="round" />
            <path d="M52 22h90a8 8 0 0 1 8 8v4a8 8 0 0 1-8 8H58a10 10 0 0 1-10-10v-6a4 4 0 0 1 4-4Z" fill="#e8a65c" /><path d="M48 32c30 5 70 5 102 0v2a8 8 0 0 1-8 8H58a10 10 0 0 1-10-10Z" fill="#b56f35" />
          </svg>
          {shown.map((memory, index) => (
            <button key={memory} type="button" aria-label={memory} aria-pressed={index === read} style={{ left: `${PLACES[index][0]}%`, top: `${PLACES[index][1]}%`, "--late": `${index * -1.7}s` } as CSSProperties} onPointerEnter={() => setRead(index)} onFocus={() => setRead(index)} onClick={() => setRead(index)}><i /></button>
          ))}
        </div>
      </div>
    </>
  );
}

const css = `
.bora-jar { position: relative; display: grid; place-items: end center; width: 100%; aspect-ratio: 10 / 7; overflow: hidden; border-radius: 26px 10px 26px 10px; background: radial-gradient(90% 80% at 50% 88%, #7a5fd6, #3a2f8a 46%, #1a1947); container-type: size; }
.bora-jar p { position: absolute; z-index: 1; top: 7%; margin: 0; padding: 7px 15px; border-radius: 17px 6px 17px 6px; background: rgb(255 255 255 / 0.95); color: #221d52; font-size: 14px; font-weight: 500; line-height: 20px; animation: bora-jar-say 480ms cubic-bezier(0.22, 1, 0.36, 1); }
.bora-jar__glass { position: relative; height: 66cqh; aspect-ratio: 200 / 220; margin-bottom: 5cqh; }
.bora-jar__glass > svg { width: 100%; height: 100%; overflow: visible; }
.bora-jar__keeper { position: absolute; z-index: 1; top: calc(10% - 52px); left: 50%; display: grid; margin-left: -31px; transform-origin: 50% 100%; animation: bora-jar-breathe 4s ease-in-out infinite; }
.bora-jar button { position: absolute; display: grid; place-items: center; width: 34px; height: 34px; margin: -17px; padding: 0; border: 0; border-radius: 50%; background: none; cursor: pointer; animation: bora-jar-drift 7s ease-in-out var(--late) infinite; }
.bora-jar button:focus-visible { outline: 2px solid #fff; }
.bora-jar i { width: 11px; height: 11px; border-radius: 50%; background: #fff3cf; box-shadow: 0 0 16px 5px rgb(255 205 110 / 0.75); transition: scale 420ms cubic-bezier(0.34, 1.6, 0.5, 1), box-shadow 420ms; }
.bora-jar [aria-pressed="true"] i { scale: 1.6; box-shadow: 0 0 24px 9px rgb(255 214 130 / 0.95); }
@keyframes bora-jar-say { from { opacity: 0; transform: translateY(8px) scale(0.94); } }
@keyframes bora-jar-breathe { 50% { transform: scale(1.03, 0.96); } }
@keyframes bora-jar-drift { 0%, 100% { transform: translate(-3px, 4px); } 35% { transform: translate(5px, -5px); } 70% { transform: translate(-4px, -2px); } }
@media (prefers-reduced-motion: reduce) { .bora-jar * { animation: none !important; transition: none !important; } }
`;
