"use client";

import { createContext, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";

/** Small demos play alone while you see them, and stop when you take over. */
export const Playing = createContext(true);
export const vars = (values: Record<string, string | number>) => values as CSSProperties;

export function useBeat(beats: number, ms: number, rest: number): [number, (beat: number) => void, RefObject<HTMLDivElement | null>] {
  const playing = useContext(Playing);
  const ref = useRef<HTMLDivElement>(null);
  const [beat, setBeat] = useState(0);
  const [seen, setSeen] = useState(false);
  const [taken, setTaken] = useState(false);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) setBeat(rest);
    const watch = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting), { threshold: 0.45 });
    watch.observe(ref.current!);
    return () => watch.disconnect();
  }, [rest]);
  useEffect(() => {
    if (!playing || !seen || taken) return;
    const timer = setInterval(() => setBeat((now) => (now + 1) % beats), ms);
    return () => clearInterval(timer);
  }, [playing, seen, taken, beats, ms]);
  return [beat, (next) => { setTaken(true); setBeat(next); }, ref];
}

export function usePlaying() {
  const [playing, setPlaying] = useState(true);
  useEffect(() => { if (matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false); }, []);
  return [playing, () => setPlaying(!playing)] as const;
}
export const PlayIcon = ({ playing }: { playing: boolean }) => <svg viewBox="0 0 16 16" aria-hidden="true"><path d={playing ? "M4.500 3h2.500v10H4.500ZM9 3h2.500v10H9Z" : "M5 3v10l8-5Z"} /></svg>;

export function Choices({ label, names, at, onPick }: { label: string; names: ReactNode[]; at: number; onPick: (at: number) => void }) {
  return <div className="demo-choices" role="group" aria-label={label}>{names.map((name, i) => <button key={i} type="button" aria-pressed={i === at} onClick={() => onPick(i)}>{name}</button>)}</div>;
}
