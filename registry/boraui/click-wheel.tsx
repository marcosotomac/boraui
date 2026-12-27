"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { feel } from "./touch-feel";
import { playSound, renderSound } from "./ui-sound";

export type WheelItem = {
  id: string;
  label: string;
  /** A logo or an icon. */
  icon?: ReactNode;
  /** Short text on the right. */
  note?: string;
  /** What the screen shows when you go in. Without it, choosing only calls onSelect. */
  view?: ReactNode;
};
export type ClickWheelProps = {
  /** Shown on top of the list. */
  title: string;
  items: WheelItem[];
  onSelect?: (id: string) => void;
  /** Clicks as it turns. */
  sound?: boolean;
  finish?: "graphite" | "silver";
  className?: string;
};

const STEP = 22, ROW = 34, SEEN = 5;

/** The player that fits in a pocket. Turn the wheel with your finger, press the middle to go in and Menu to come back. */
export function ClickWheel({ title, items, onSelect, sound = true, finish = "graphite", className }: ClickWheelProps) {
  const id = useId();
  const [at, setAt] = useState(0);
  const [inside, enter] = useState(false);
  // The first row on screen. It only moves when the light reaches an edge
  const [top, setTop] = useState(0);
  const [pressed, press] = useState<"menu" | "middle">();
  const wheel = useRef<HTMLDivElement>(null);
  const turn = useRef<{ angle: number; sum: number } | undefined>(undefined);
  const now = useRef({ at, inside });
  useLayoutEffect(() => { now.current = { at, inside }; });
  useEffect(() => { if (sound) for (const name of ["tick", "mouse-down", "mouse-up"] as const) void renderSound(name); }, [sound]);
  const item = items[Math.min(at, items.length - 1)];

  function move(by: number) {
    if (now.current.inside) return;
    const next = Math.min(items.length - 1, Math.max(0, now.current.at + by));
    if (next === now.current.at) return;
    now.current.at = next;
    setAt(next);
    setTop((first) => Math.min(next, Math.max(first, next - SEEN + 1)));
    feel("tick");
    if (sound) void playSound("tick", { volume: 0.2, pitch: 0.97 + Math.random() * 0.06 });
  }
  function click(part: "menu" | "middle") {
    press(part);
    feel("tap");
    if (sound) void playSound("mouse-down", { volume: 0.34, pitch: 0.92 });
    if (part === "menu") { enter(false); return; }
    if (inside) return;
    onSelect?.(item.id);
    if (item.view) enter(true);
  }
  function lift() {
    turn.current = undefined;
    if (pressed && sound) void playSound("mouse-up", { volume: 0.2, pitch: 0.92 });
    press(undefined);
  }
  const angleOf = (event: PointerEvent) => {
    const box = wheel.current!.getBoundingClientRect(), x = event.clientX - box.left - box.width / 2, y = event.clientY - box.top - box.height / 2;
    return { angle: (Math.atan2(y, x) * 180) / Math.PI, far: Math.hypot(x, y) / (box.width / 2) };
  };
  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    const { angle, far } = angleOf(event);
    wheel.current!.style.setProperty("--angle", `${angle}deg`);
    if (far < 0.4) click("middle");
    else {
      turn.current = { angle, sum: 0 };
      if (angle < -62 && angle > -118) click("menu");
    }
  }
  function onPointerMove(event: PointerEvent) {
    const from = turn.current;
    if (!from) return;
    const { angle } = angleOf(event), by = ((angle - from.angle + 540) % 360) - 180;
    from.angle = angle;
    from.sum += by;
    wheel.current!.style.setProperty("--angle", `${angle}deg`);
    const steps = Math.trunc(from.sum / STEP);
    if (steps) { from.sum -= steps * STEP; move(steps); }
  }
  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "ArrowDown") move(1);
    else if (event.key === "ArrowUp") move(-1);
    else if (event.key === "Home") move(-items.length);
    else if (event.key === "End") move(items.length);
    else if ((event.key === "Enter" || event.key === " ") && !inside) { click("middle"); setTimeout(() => press(undefined), 110); }
    else if ((event.key === "Escape" || event.key === "Backspace") && inside) { click("menu"); setTimeout(() => press(undefined), 110); }
    else return;
    event.preventDefault();
  }

  return (
    <>
      <style href="bora-click-wheel" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-pod ${className}` : "bora-pod"} data-finish={finish}>
        <div className="bora-pod__screen" data-inside={inside || undefined}>
          <header aria-hidden="true"><span>{inside ? item.label : title}</span><i /></header>
          <div className="bora-pod__views">
            <div role="listbox" tabIndex={0} aria-label={title} aria-activedescendant={`${id}-${item.id}`} aria-describedby={`${id}-how`} onKeyDown={onKeyDown}>
              <div style={{ transform: `translateY(${-top * ROW}px)` }}>
                <i style={{ transform: `translateY(${at * ROW}px)` }} />
                {items.map((one, i) => (
                  <div key={one.id} id={`${id}-${one.id}`} role="option" aria-selected={i === at}>
                    {one.icon && <span>{one.icon}</span>}<b>{one.label}</b>{one.note && <small>{one.note}</small>}
                    {one.view && <svg viewBox="0 0 8 12" aria-hidden="true"><path d="m2 2 4 4-4 4" /></svg>}
                  </div>
                ))}
              </div>
            </div>
            <div className="bora-pod__view" aria-live="polite">{inside && item.view}</div>
          </div>
          <span id={`${id}-how`} hidden>Enter goes in, Escape comes back</span>
        </div>
        <div ref={wheel} className="bora-pod__wheel" data-pressed={pressed} data-turning={turn.current ? "" : undefined} aria-hidden="true" onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={lift} onPointerCancel={lift}>
          <i /><b>MENU</b>
          <svg viewBox="0 0 100 100"><path d="M10 46.5 4.5 50l5.5 3.5zM15.5 46.5 10 50l5.5 3.5zM3.2 46.5h1.2v7H3.2zM90 46.5l5.5 3.5-5.5 3.5zM84.5 46.5 90 50l-5.5 3.5zM95.6 46.5h1.2v7h-1.2zM45.5 88.5 51 92l-5.5 3.5zM52.5 88.5h1.4v7h-1.4zM55.2 88.5h1.4v7h-1.4z" /></svg>
          <span />
        </div>
      </div>
    </>
  );
}

const css = `
.bora-pod { --body: linear-gradient(160deg, #4a4d53, #2b2d31 38%, #212327 70%, #34363b); --rim: rgb(255 255 255 / 0.26); --ring: linear-gradient(180deg, #17181a, #1f2023); --ink: #c9ccd2; --core: linear-gradient(160deg, #3d4046, #26282c); box-sizing: border-box; display: grid; justify-items: center; gap: 22px; width: 256px; padding: 16px 16px 24px; border-radius: 30px; background: var(--body); box-shadow: inset 0 0 0 1px var(--rim), inset 0 1.5px 1px rgb(255 255 255 / 0.36), inset 0 -2px 3px rgb(0 0 0 / 0.4), 0 2px 4px rgb(0 0 0 / 0.3), 0 34px 60px -22px rgb(0 0 0 / 0.6); user-select: none; -webkit-user-select: none; }
.bora-pod[data-finish="silver"] { --body: linear-gradient(160deg, #fdfdfd, #dcdde0 40%, #cfd1d5 72%, #eceded); --rim: rgb(0 0 0 / 0.1); --ring: linear-gradient(180deg, #ffffff, #f3f3f4); --ink: #85888e; --core: linear-gradient(160deg, #e4e5e7, #cbccd0); }
.bora-pod__screen { box-sizing: border-box; display: grid; grid-template-rows: 26px 1fr; overflow: hidden; width: 224px; height: 204px; border: 4px solid #08090a; border-radius: 13px; background: #f7f6f2; color: #191817; font-size: 13.5px; line-height: 1.3; box-shadow: 0 1px 0 rgb(255 255 255 / 0.16); }
.bora-pod__screen:has(:focus-visible) { outline: 2px solid #e2a043; outline-offset: 3px; }
.bora-pod__screen > header { position: relative; display: grid; place-items: center; border-bottom: 1px solid rgb(0 0 0 / 0.12); background: linear-gradient(#ffffff, #e6e4de); font-size: 12px; font-weight: 600; }
.bora-pod__screen > header i { position: absolute; right: 8px; width: 19px; height: 9px; border-radius: 2.5px; background: linear-gradient(90deg, #4d8a3d 78%, transparent 0) content-box; padding: 1.5px; box-sizing: border-box; box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.5); }
.bora-pod__views { position: relative; overflow: hidden; min-height: 0; }
.bora-pod__views > div { position: absolute; inset: 0; }
.bora-pod [role="listbox"] { overflow: hidden; outline: 0; }
.bora-pod [role="listbox"] > div > i { position: absolute; inset: 0 0 auto; height: ${ROW}px; background: linear-gradient(#c4583b, #a63c24); }
.bora-pod [role="option"] { position: relative; display: flex; align-items: center; gap: 9px; box-sizing: border-box; height: ${ROW}px; padding: 0 10px; }
.bora-pod [role="option"] > span { display: grid; place-items: center; width: 22px; height: 22px; border-radius: 6px; background: #fff; color: #191817; }
.bora-pod [role="option"] b { flex: 1; overflow: hidden; font-weight: 550; text-overflow: ellipsis; white-space: nowrap; }
.bora-pod [role="option"] small { color: #6b6862; font-size: 12px; font-variant-numeric: tabular-nums; }
.bora-pod [role="option"] > svg { flex: none; width: 7px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; opacity: 0.5; }
.bora-pod [aria-selected="true"], .bora-pod [aria-selected="true"] small { color: #fff; }
.bora-pod__view { visibility: hidden; transform: translateX(100%); background: #f7f6f2; }
.bora-pod [data-inside] .bora-pod__view { visibility: visible; transform: none; }
.bora-pod [data-inside] [role="listbox"] { transform: translateX(-40%); }
.bora-pod__wheel { --angle: -90deg; position: relative; width: 172px; height: 172px; border-radius: 50%; background: var(--ring); color: var(--ink); box-shadow: inset 0 1px 3px rgb(0 0 0 / 0.5), inset 0 0 0 1px rgb(0 0 0 / 0.16), 0 1px 0 rgb(255 255 255 / 0.18); cursor: grab; touch-action: none; }
.bora-pod__wheel:active { cursor: grabbing; }
.bora-pod[data-finish="silver"] .bora-pod__wheel { box-shadow: inset 0 1px 2px rgb(0 0 0 / 0.12), 0 0 0 1px rgb(0 0 0 / 0.07); }
.bora-pod__wheel > i { position: absolute; inset: 0; border-radius: 50%; background: radial-gradient(circle at 86% 50%, rgb(255 255 255 / 0.3), transparent 32%); transform: rotate(var(--angle)); opacity: 0; }
.bora-pod[data-finish="silver"] .bora-pod__wheel > i { background: radial-gradient(circle at 86% 50%, rgb(0 0 0 / 0.17), transparent 32%); }
.bora-pod__wheel:active > i { opacity: 1; }
.bora-pod__wheel > b { position: absolute; top: 15px; left: 50%; translate: -50% 0; font-size: 12px; font-weight: 650; letter-spacing: 0.06em; }
.bora-pod__wheel > svg { position: absolute; inset: 0; fill: currentColor; }
.bora-pod__wheel > span { position: absolute; inset: 33%; border-radius: 50%; background: var(--core); box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.2), 0 0 0 1px rgb(0 0 0 / 0.3), 0 1px 3px rgb(0 0 0 / 0.3); }
.bora-pod[data-finish="silver"] .bora-pod__wheel > span { box-shadow: inset 0 1px 0 #fff, 0 0 0 1px rgb(0 0 0 / 0.1); }
.bora-pod__wheel[data-pressed="middle"] > span { transform: scale(0.965); filter: brightness(0.86); }
.bora-pod__wheel[data-pressed="menu"] { transform: perspective(420px) rotateX(3deg); }
@media (prefers-reduced-motion: no-preference) {
  .bora-pod [role="listbox"] > div, .bora-pod [role="listbox"] > div > i { transition: transform 200ms cubic-bezier(0.22, 1, 0.36, 1); }
  .bora-pod [role="option"], .bora-pod [role="option"] small { transition: color 120ms; }
  .bora-pod [role="listbox"] { transition: transform 460ms cubic-bezier(0.32, 0.72, 0, 1); }
  .bora-pod__view { transition: transform 460ms cubic-bezier(0.32, 0.72, 0, 1), visibility 0s 460ms; }
  .bora-pod [data-inside] .bora-pod__view { transition: transform 460ms cubic-bezier(0.32, 0.72, 0, 1), visibility 0s; }
  .bora-pod__wheel { transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1); }
  .bora-pod__wheel > i { transition: opacity 420ms; }
  .bora-pod__wheel > span { transition: transform 260ms cubic-bezier(0.34, 1.7, 0.5, 1), filter 200ms; }
}
`;
