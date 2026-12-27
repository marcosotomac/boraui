"use client";

import { useEffect, useRef, useState, type PointerEvent as Press, type ReactNode, type RefObject } from "react";
import { feel } from "./touch-feel";

export type RulerStop = {
  /** The id of the part of the page it stands for. */
  id: string;
  title: string;
  /** A picture or a line for its card. */
  peek?: ReactNode;
};
export type ScrollRulerProps = {
  stops: RulerStop[];
  /** What scrolls. The page if you leave it out. */
  within?: RefObject<HTMLElement | null>;
  side?: "left" | "right";
  label?: string;
  className?: string;
};

const TICKS = 61;

/** The scrollbar as a ruler. Its lines swell where you are, a card says what part it is, and you can take it by the hand and go. */
export function ScrollRuler({ stops, within, side = "right", label = "Where you are", className }: ScrollRulerProps) {
  const root = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const [near, setNear] = useState(false);
  const [places, setPlaces] = useState<number[]>([]);
  const live = useRef({ to: 0, now: 0, hand: undefined as number | undefined, wide: 0, frame: 0, held: false });
  const wake = useRef<() => void>(() => {});
  const key = stops.map((stop) => stop.id).join();

  useEffect(() => {
    const box = root.current!, el = within?.current ?? document.scrollingElement as HTMLElement, from: HTMLElement | Window = within?.current ?? window, it = live.current;
    const ticks = [...box.querySelectorAll<HTMLElement>(".bora-rule__ticks > i")], needle = box.querySelector<HTMLElement>(".bora-rule__needle")!, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const names = [...box.querySelectorAll<HTMLElement>(".bora-rule__ticks > b")];
    let marks: number[] = [], tall = 1, before = 0, shown = -1;
    const room = () => Math.max(1, el.scrollHeight - el.clientHeight);
    const measure = () => {
      const top = within?.current ? el.getBoundingClientRect().top - el.scrollTop : -el.scrollTop;
      marks = key.split(",").map((id) => { const part = document.getElementById(id); return part ? Math.min(1, Math.max(0, (part.getBoundingClientRect().top - top - el.clientHeight * 0.12) / room())) : 0; });
      tall = needle.parentElement!.clientHeight || 1;
      setPlaces(marks);
      read();
    };
    const step = (time: number) => {
      const gone = Math.min(0.04, before ? (time - before) / 1000 : 0.016), soft = calm ? 1 : 1 - Math.exp(-gone * (it.held ? 26 : 13));
      before = time;
      it.now += (it.to - it.now) * soft;
      it.wide += ((it.hand === undefined ? 0 : 1) - it.wide) * soft;
      const hand = it.hand ?? it.now;
      ticks.forEach((tick, i) => {
        const v = i / (TICKS - 1), a = (v - it.now) * 15, b = (v - hand) * 20;
        const swell = Math.max(Math.exp(-a * a), it.wide * 0.8 * Math.exp(-b * b));
        tick.style.transform = `scaleX(${(0.3 + swell * 0.7).toFixed(3)})`;
        tick.style.opacity = (0.3 + swell * 0.7).toFixed(3);
      });
      needle.style.top = `${it.now * 100}%`;
      // The card stands in front of the names around it
      const card = needle.lastElementChild as HTMLElement, tip = it.now * tall, half = card.clientHeight / 2 + 18;
      // and never leaves the ruler
      card.style.top = `${Math.max(half - 34, Math.min(tall + 34 - half, tip)) - tip}px`;
      names.forEach((name, i) => name.toggleAttribute("data-under", Math.abs(marks[i] * tall - tip - (parseFloat(card.style.top) || 0)) < half));
      const rest = Math.abs(it.to - it.now) > 0.0004 || Math.abs((it.hand === undefined ? 0 : 1) - it.wide) > 0.01 || it.hand !== undefined;
      it.frame = rest ? requestAnimationFrame(step) : 0;
    };
    const run = () => { if (!it.frame) { before = 0; it.frame = requestAnimationFrame(step); } };
    wake.current = run;
    function read() {
      it.to = Math.min(1, Math.max(0, el.scrollTop / room()));
      let next = 0;
      marks.forEach((mark, i) => { if (it.to >= Math.min(1, mark - (el.clientHeight * 0.33) / room()) - 0.004) next = i; });
      if (next !== shown) { if (shown >= 0 && it.held) feel("tick"); shown = next; setAt(next); }
      box.setAttribute("aria-valuenow", String(Math.round(it.to * 100)));
      run();
    }
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    if (el.firstElementChild) watch.observe(el.firstElementChild);
    from.addEventListener("scroll", read, { passive: true });
    return () => { watch.disconnect(); from.removeEventListener("scroll", read); cancelAnimationFrame(it.frame); it.frame = 0; };
  }, [key, within]);

  const scroller = () => within?.current ?? (document.scrollingElement as HTMLElement);
  function go(to: number, smooth: boolean) { const el = scroller(); el.scrollTo({ top: to * (el.scrollHeight - el.clientHeight), behavior: smooth && !matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "instant" }); }
  const where = (event: Press) => { const box = root.current!.querySelector(".bora-rule__ticks")!.getBoundingClientRect(); return Math.min(1, Math.max(0, (event.clientY - box.top) / box.height)); };
  function move(event: Press) { const it = live.current, to = where(event); it.hand = to; if (it.held) go(to, false); wake.current(); }
  const leave = () => { if (live.current.held) return; live.current.hand = undefined; setNear(false); wake.current(); };
  const stop = stops[at];
  return (
    <>
      <style href="bora-scroll-ruler" precedence="default">
        {css}
      </style>
      <div ref={root} className={className ? `bora-rule ${className}` : "bora-rule"} data-side={side} data-near={near || undefined} role="scrollbar" aria-label={label} aria-orientation="vertical" aria-controls={stop?.id} aria-valuemin={0} aria-valuemax={100} aria-valuenow={0} aria-valuetext={stop?.title} tabIndex={0}
        onPointerEnter={(event) => { if (event.pointerType === "mouse") setNear(true); }} onPointerMove={move} onPointerLeave={leave}
        onPointerDown={(event) => { if (event.button) return; event.currentTarget.setPointerCapture(event.pointerId); live.current.held = true; setNear(true); feel("tap"); move(event); }}
        onPointerUp={(event) => { live.current.held = false; if (event.pointerType !== "mouse") leave(); }} onPointerCancel={() => { live.current.held = false; leave(); }}
        onKeyDown={(event) => {
          const next = event.key === "ArrowDown" || event.key === "PageDown" ? at + 1 : event.key === "ArrowUp" || event.key === "PageUp" ? at - 1 : event.key === "Home" ? 0 : event.key === "End" ? stops.length - 1 : -9;
          if (next === -9) return;
          event.preventDefault();
          if (stops[next]) go(event.key === "End" ? 1 : event.key === "Home" ? 0 : places[next] ?? 0, true);
        }}>
        <div className="bora-rule__ticks" aria-hidden="true">
          {Array.from({ length: TICKS }, (_, i) => <i key={i} />)}
          {stops.map((one, i) => <b key={one.id} data-on={i === at || undefined} style={{ top: `${(places[i] ?? 0) * 100}%` }}><span>{one.title}</span></b>)}
          <div className="bora-rule__needle"><i />{stop && <div key={stop.id} className="bora-rule__card">{stop.peek && <div>{stop.peek}</div>}<strong>{stop.title}</strong></div>}</div>
        </div>
      </div>
    </>
  );
}

const css = `
.bora-rule {
  /* bora tokens: set the --bora-* variables once to theme every component */
  --_ink: var(--bora-ink, #18181b);
  --_muted: var(--bora-muted, #68686f);
  --_surface: var(--bora-surface, #ffffff);
  --_subtle: var(--bora-subtle, rgb(24 24 27 / 0.05));
  --_edge: var(--bora-edge, rgb(0 0 0 / 0.07));
  --_line: var(--bora-line, #8c8c94);
  --_primary: var(--bora-primary, #18181b);
  --_on-primary: var(--bora-on-primary, #fafafa);
  --_focus: var(--bora-focus, #0e7490);
  --_danger: var(--bora-danger, #b42318);
  --_success: var(--bora-success, #18794e);
  --_warning: var(--bora-warning, #8a5a00);
  --_info: var(--bora-info, #1d5fae);
  --_chart: var(--bora-chart, #257de0);
  --_radius: var(--bora-radius, 10px);
  --_radius-card: var(--bora-radius-card, 18px);
  --_ease: cubic-bezier(0.22, 1, 0.36, 1);
  --_shadow: 0 0 0 1px var(--_edge), 0 1px 2px rgb(0 0 0 / 0.03), 0 10px 28px -14px rgb(0 0 0 / 0.1);
  --_shadow-float: 0 0 0 1px var(--_edge), 0 4px 12px -2px rgb(0 0 0 / 0.06), 0 24px 48px -12px rgb(0 0 0 / 0.18);
}
:where(.dark, [data-theme="dark"]) .bora-rule {
  --_ink: var(--bora-ink, #f1f1f3);
  --_muted: var(--bora-muted, #a0a0a8);
  --_surface: var(--bora-surface, #1b1b1e);
  --_subtle: var(--bora-subtle, rgb(255 255 255 / 0.07));
  --_edge: var(--bora-edge, rgb(255 255 255 / 0.08));
  --_line: var(--bora-line, #74747d);
  --_primary: var(--bora-primary, #f1f1f3);
  --_on-primary: var(--bora-on-primary, #18181b);
  --_focus: var(--bora-focus, #22b8d6);
  --_danger: var(--bora-danger, #ff9385);
  --_success: var(--bora-success, #5fcf9a);
  --_warning: var(--bora-warning, #e8b44a);
  --_info: var(--bora-info, #7db8f7);
  --_chart: var(--bora-chart, #338ced);
  --_shadow: 0 0 0 1px var(--_edge), inset 0 1px 0 rgb(255 255 255 / 0.03), 0 10px 28px -14px rgb(0 0 0 / 0.5);
  --_shadow-float: 0 0 0 1px var(--_edge), inset 0 1px 0 rgb(255 255 255 / 0.04), 0 24px 48px -12px rgb(0 0 0 / 0.7);
}
.bora-rule { --_hot: #b5452b; --_far: 1; position: relative; width: 58px; height: 100%; min-height: 200px; color: var(--_ink); font-size: 0.86rem; line-height: 1.35; cursor: ns-resize; touch-action: none; user-select: none; }
:where(.dark, [data-theme="dark"]) .bora-rule { --_hot: #e2a043; }
.bora-rule__ticks { position: absolute; inset: 24px 0; }
.bora-rule__ticks > i { position: absolute; right: 12px; width: 30px; height: 1.5px; margin-top: -0.75px; border-radius: 1px; background: currentColor; opacity: 0.3; transform: scaleX(0.3); transform-origin: 100% 50%; }
.bora-rule[data-side="left"] .bora-rule__ticks > i { right: auto; left: 12px; transform-origin: 0 50%; }
${Array.from({ length: TICKS }, (_, i) => `.bora-rule__ticks > i:nth-child(${i + 1}) { top: ${((i / (TICKS - 1)) * 100).toFixed(2)}%; }`).join("\n")}
.bora-rule__needle { position: absolute; right: 0; left: 0; height: 0; pointer-events: none; }
.bora-rule__needle > i { position: absolute; top: -1px; right: 12px; width: 40px; height: 2px; border-radius: 1px; background: var(--_hot); }
.bora-rule[data-side="left"] .bora-rule__needle > i { right: auto; left: 12px; }
.bora-rule__card { position: absolute; top: 0; right: 66px; display: grid; gap: 7px; width: max-content; max-width: 190px; padding: 7px 14px; border-radius: 17px; background: var(--_surface); box-shadow: var(--_shadow-float); translate: 0 -50%; transform-origin: 100% 50%; animation: bora-rule-card 520ms cubic-bezier(0.3, 1.25, 0.5, 1); }
.bora-rule[data-side="left"] .bora-rule__card { right: auto; left: 66px; transform-origin: 0 50%; }
.bora-rule__card:has(> div) { padding: 7px 7px 10px; }
.bora-rule__card > div { overflow: hidden; border-radius: 11px; }
@media (max-width: 640px) { .bora-rule__card > div { display: none; } }
.bora-rule__card > strong { padding: 0 5px; font-weight: 550; white-space: nowrap; }
.bora-rule__card:not(:has(> div)) > strong { padding: 0; }
.bora-rule__ticks > b { position: absolute; right: 52px; height: 0; color: var(--_muted); font-weight: 500; opacity: 0; translate: 10px 0; transition: opacity 260ms, translate 380ms var(--_ease); pointer-events: none; }
.bora-rule[data-side="left"] .bora-rule__ticks > b { right: auto; left: 52px; translate: -10px 0; }
.bora-rule__ticks > b > span { display: block; white-space: nowrap; translate: 0 -50%; }
.bora-rule[data-near] .bora-rule__ticks > b:not([data-on], [data-under]) { opacity: 1; translate: 0 0; }
.bora-rule:focus-visible { outline: 2px solid var(--_focus); outline-offset: -2px; border-radius: 16px; }
@keyframes bora-rule-card { from { opacity: 0; filter: blur(6px); scale: 0.8; } }
@media (prefers-reduced-motion: reduce) { .bora-rule * { transition: none !important; animation: none !important; } }
`;
