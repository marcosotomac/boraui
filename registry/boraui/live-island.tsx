"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { feel } from "./touch-feel";
import { playSound } from "./ui-sound";

export type IslandTask = {
  id: string;
  /** Who does it or where: a logo, a small ring, a face. */
  icon: ReactNode;
  title: string;
  /** What fits when it is closed: a time, a percentage. */
  short: ReactNode;
  /** One line more when it opens. */
  text?: ReactNode;
  /** From 0 to 1. */
  progress?: number;
  color?: string;
  /** Buttons or anything else, when it opens. */
  children?: ReactNode;
  /** It needs you: the island opens on its own. */
  urgent?: boolean;
};
export type LiveIslandProps = {
  /** What is going on, the most important first. */
  tasks: IslandTask[];
  label?: string;
  sound?: boolean;
  className?: string;
};

const TALL = 44, GAP = 13;
type Spring = { at: number; v: number; to: number };
const spring = (): Spring => ({ at: 0, v: 0, to: 0 });

/** What is going on, in one drop of ink. It stretches when you touch it, splits in two when there is more than one thing, and becomes one again when they end. */
export function LiveIsland({ tasks, label = "Going on now", sound = true, className }: LiveIslandProps) {
  const id = useId().replace(/\W/g, ""), root = useRef<HTMLDivElement>(null), ink = useRef<HTMLDivElement>(null), main = useRef<HTMLDivElement>(null), drop = useRef<HTMLButtonElement>(null), small = useRef<HTMLDivElement>(null), big = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false), [pick, setPick] = useState<string>();
  const first = tasks.find((task) => task.id === pick) ?? tasks[0], others = tasks.filter((task) => task !== first), second = others[0], shown = open && !!first;
  const body = useRef({ w: spring(), h: spring(), x: spring(), d: spring(), s: spring(), frame: 0, before: 0, born: false });

  // Something that can’t wait opens it
  const urgent = tasks.find((task) => task.urgent)?.id;
  useEffect(() => {
    if (!urgent) return;
    setPick(urgent); setOpen(true); feel("on");
    if (sound) void playSound("notice", { volume: 0.3 });
    return () => setOpen(false);
  }, [urgent, sound]);

  useLayoutEffect(() => {
    const it = body.current, box = root.current!, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const aim = () => {
      const room = box.clientWidth, two = !!second && !shown;
      const wide = shown ? Math.min(room, 372) : first ? Math.min(room - (two ? TALL + GAP : 0), small.current!.offsetWidth) : 118;
      it.w.to = wide;
      it.h.to = shown ? big.current!.offsetHeight : first ? TALL : 34;
      it.x.to = two ? -(TALL + GAP) / 2 : 0;
      // While it is not needed, the drop waits inside
      it.d.to = two ? wide / 2 + GAP + TALL / 2 : Math.max(0, wide / 2 - TALL / 2 - 4);
      it.s.to = two ? 1 : 0.7;
      if (!it.born || calm) { it.born = true; for (const one of [it.w, it.h, it.x, it.d, it.s]) { one.at = one.to; one.v = 0; } }
      if (!it.frame) { it.before = 0; it.frame = requestAnimationFrame(tick); }
    };
    const paint = () => {
      const [a, b] = ink.current!.children as unknown as HTMLElement[], w = it.w.at, h = it.h.at, r = Math.min(h / 2, 34);
      const place = `translate(${(it.x.at - w / 2).toFixed(2)}px, 0)`, size: Partial<CSSStyleDeclaration> = { width: `${w.toFixed(2)}px`, height: `${h.toFixed(2)}px`, borderRadius: `${r.toFixed(1)}px`, transform: place };
      Object.assign(a.style, size); Object.assign(main.current!.style, size);
      const round = `translate(${(it.x.at + it.d.at - TALL / 2).toFixed(2)}px, 0) scale(${it.s.at.toFixed(3)})`;
      b.style.transform = round; drop.current!.style.transform = round;
    };
    const tick = (time: number) => {
      const gone = Math.min(0.032, it.before ? (time - it.before) / 1000 : 0.016);
      it.before = time;
      let rest = 0;
      for (const [one, k, c] of [[it.w, 260, 24], [it.h, 250, 25], [it.x, 230, 24], [it.d, 170, 17], [it.s, 260, 22]] as const) {
        for (let i = 0; i < 2; i++) { one.v += ((one.to - one.at) * k - one.v * c) * (gone / 2); one.at += one.v * (gone / 2); }
        rest = Math.max(rest, Math.abs(one.to - one.at), Math.abs(one.v) / 60);
      }
      if (rest < 0.004) for (const one of [it.w, it.h, it.x, it.d, it.s]) { one.at = one.to; one.v = 0; }
      paint();
      it.frame = rest < 0.004 ? 0 : requestAnimationFrame(tick);
    };
    aim(); paint();
    const watch = new ResizeObserver(aim);
    for (const one of [box, small.current!, big.current!]) watch.observe(one);
    return () => { watch.disconnect(); cancelAnimationFrame(it.frame); it.frame = 0; };
  }, [shown, first?.id, second?.id, first, second]);

  useEffect(() => {
    if (!shown) return;
    const away = (event: Event) => { if (!root.current!.contains(event.target as Node)) setOpen(false); };
    const key = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", away); document.addEventListener("keydown", key);
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("keydown", key); };
  }, [shown]);

  const turn = (next: boolean) => { feel(next ? "tap" : "off"); if (sound) void playSound(next ? "bubble" : "tap-soft", { volume: 0.25 }); setOpen(next); };
  const ring = (task: IslandTask, r: number) => task.progress !== undefined && <svg className="bora-island__ring" viewBox={`0 0 ${r * 2} ${r * 2}`} width={r * 2} height={r * 2} aria-hidden="true"><circle cx={r} cy={r} r={r - 1.5} pathLength="1" /><circle cx={r} cy={r} r={r - 1.5} pathLength="1" style={{ strokeDashoffset: 1 - task.progress }} /></svg>;
  const tone = (task?: IslandTask) => ({ "--_tone": task?.color ?? "#fff" }) as CSSProperties;
  return (
    <>
      <style href="bora-live-island" precedence="default">
        {css}
      </style>
      <div ref={root} className={className ? `bora-island ${className}` : "bora-island"} role="region" aria-label={label} data-open={shown || undefined} data-two={(!!second && !shown) || undefined}>
        <svg width="0" height="0" aria-hidden="true"><filter id={id} x="-30%" y="-60%" width="160%" height="220%" colorInterpolationFilters="sRGB"><feGaussianBlur in="SourceGraphic" stdDeviation="5.5" /><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 26 -11" /></filter></svg>
        <div ref={ink} className="bora-island__ink" style={{ filter: `url(#${id})` }} aria-hidden="true"><i /><i /></div>
        <div ref={main} className="bora-island__main" style={tone(first)}>
          <button type="button" className="bora-island__small" aria-expanded={shown} aria-label={first ? `${first.title}. Open` : "Nothing going on"} disabled={!first} inert={shown} onClick={() => turn(true)}>
            <div ref={small} key={first?.id}>{first && <><span>{first.icon}</span><b>{first.short}</b></>}</div>
          </button>
          <div ref={big} className="bora-island__big" inert={!shown} onClick={(event) => { if (!(event.target as Element).closest("button, a, input")) turn(false); }}>
            {first && <div key={first.id}>
              <header><span className="bora-island__face">{first.icon}{ring(first, 27)}</span><p><strong>{first.title}</strong>{first.text && <span>{first.text}</span>}</p><button type="button" aria-label="Close" onClick={() => turn(false)}><b>{first.short}</b></button></header>
              {first.children && <div className="bora-island__more">{first.children}</div>}
            </div>}
          </div>
        </div>
        <button ref={drop} type="button" className="bora-island__drop" style={tone(second)} inert={!second || shown} aria-label={second ? `${second.title}${others.length > 1 ? ` and ${others.length - 1} more` : ""}. Open` : "Nothing else"} onClick={() => { if (second) { setPick(second.id); turn(true); } }}>
          {second && <span key={second.id}>{second.icon}{ring(second, 20)}</span>}{others.length > 1 && <em>{others.length}</em>}
        </button>
      </div>
    </>
  );
}

const css = `
.bora-island { position: relative; z-index: 5; width: 100%; max-width: 430px; height: 44px; margin: 0 auto; color: #fff; font-size: 0.95rem; line-height: 1.3; font-variant-numeric: tabular-nums; -webkit-font-smoothing: antialiased; }
.bora-island > svg { position: absolute; }
.bora-island__ink { position: absolute; inset: 0; pointer-events: none; }
.bora-island__ink > i { position: absolute; top: 0; left: 50%; width: 44px; height: 44px; border-radius: 22px; background: #000; will-change: transform, width, height; }
.bora-island__main { position: absolute; top: 0; left: 50%; overflow: hidden; }
.bora-island button { margin: 0; padding: 0; border: 0; background: none; color: inherit; font: inherit; cursor: pointer; }
.bora-island .bora-island__small { position: absolute; inset: 0; width: 100%; min-height: 34px; transition: opacity 240ms, filter 300ms, scale 420ms cubic-bezier(0.22, 1, 0.36, 1); }
.bora-island__small > div { position: absolute; top: 0; left: 50%; display: flex; align-items: center; justify-content: space-between; gap: 58px; width: max-content; min-width: 118px; box-sizing: border-box; height: 44px; padding: 0 16px 0 11px; transform: translateX(-50%); animation: bora-island-in 520ms cubic-bezier(0.22, 1, 0.36, 1); }
.bora-island__small span { display: grid; place-items: center; width: 24px; height: 24px; }
.bora-island__small b, .bora-island header button b { color: var(--_tone); font-weight: 550; }
.bora-island__big { position: absolute; top: 0; left: 50%; box-sizing: border-box; width: min(372px, 100vw - 32px); padding: 17px 18px 18px; opacity: 0; filter: blur(9px); transform: translateX(-50%) scale(0.86); transform-origin: 50% 0; transition: opacity 180ms, filter 260ms, transform 520ms cubic-bezier(0.22, 1, 0.36, 1); }
.bora-island[data-open] .bora-island__big { opacity: 1; filter: none; transform: translateX(-50%); transition-delay: 70ms; }
.bora-island[data-open] .bora-island__small { opacity: 0; filter: blur(8px); scale: 1.2; }
.bora-island__big > div { animation: bora-island-in 420ms cubic-bezier(0.22, 1, 0.36, 1); }
.bora-island header { display: flex; align-items: center; gap: 13px; }
.bora-island header > p { display: grid; flex: 1; min-width: 0; margin: 0; }
.bora-island header strong { font-size: 1.03rem; font-weight: 550; letter-spacing: -0.015em; }
.bora-island header p > span { color: #a6a6ad; font-size: 0.92rem; }
.bora-island header > button { align-self: center; min-width: 44px; min-height: 44px; text-align: right; font-size: 1.05rem; }
.bora-island__face, .bora-island__drop > span { position: relative; display: grid; place-items: center; flex: none; width: 54px; height: 54px; }
.bora-island__ring { position: absolute; inset: 0; transform: rotate(-90deg); }
.bora-island__ring circle { fill: none; stroke: var(--_tone); stroke-width: 3; stroke-linecap: round; stroke-dasharray: 1; transition: stroke-dashoffset 700ms cubic-bezier(0.22, 1, 0.36, 1); }
.bora-island__ring circle:first-child { opacity: 0.24; }
.bora-island__more { margin-top: 15px; }
.bora-island .bora-island__drop { position: absolute; top: 0; left: 50%; display: grid; place-items: center; width: 44px; height: 44px; border-radius: 50%; opacity: 0; transition: opacity 180ms; }
.bora-island[data-two] .bora-island__drop { opacity: 1; transition: opacity 260ms 140ms; }
.bora-island__drop > span { width: 40px; height: 40px; animation: bora-island-in 420ms cubic-bezier(0.22, 1, 0.36, 1); }
.bora-island__drop > em { position: absolute; right: -4px; bottom: -4px; min-width: 19px; height: 19px; border-radius: 10px; background: #fff; color: #17171a; font-size: 0.74rem; font-style: normal; font-weight: 650; line-height: 19px; text-align: center; }
.bora-island button:focus-visible { outline: 2px solid #22b8d6; outline-offset: -3px; border-radius: 22px; }
@keyframes bora-island-in { from { opacity: 0; filter: blur(8px); scale: 0.8; } }
@media (prefers-reduced-motion: reduce) { .bora-island *, .bora-island { transition: none !important; animation: none !important; } }
`;
