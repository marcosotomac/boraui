"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";

export type WaitlistPageProps = {
  /** The name and the logo of the product. */
  brand: ReactNode;
  title: string;
  text: string;
  /** People already waiting. */
  count: number;
  /** Saves the email and returns the place in the line, if you know it. Reject to let them try again. */
  onJoin: (email: string) => void | number | Promise<void | number>;
  /** Links in the corner. */
  actions?: ReactNode;
  className?: string;
};

type Window = { x: number; y: number; w: number; h: number; lit: number; to: number; home: boolean; lamp: number };
type House = { x: number; y: number; w: number; far: boolean };

/** An early access page where everyone who waits is a lit window. Join, and yours turns on. */
export function WaitlistPage({ brand, title, text, count, onJoin, actions, className }: WaitlistPageProps) {
  const [state, setState] = useState<"open" | "sending" | "in" | "failed">("open");
  const [place, setPlace] = useState<number>();
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const flag = useRef<HTMLParagraphElement>(null);
  const move = useRef<() => void>(() => {});

  useEffect(() => {
    const box = root.current, view = canvas.current, pen = view?.getContext("2d");
    if (!box || !view || !pen) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let windows: Window[] = [], houses: House[] = [], request = 0, mine: Window | undefined, moved = false;
    const chance = (i: number) => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

    function build() {
      if (!view || !box) return;
      const wide = box.offsetWidth, high = box.offsetHeight, sharp = Math.min(2, devicePixelRatio);
      view.width = wide * sharp; view.height = high * sharp;
      pen!.setTransform(sharp, 0, 0, sharp, 0, 0);
      windows = []; houses = [];
      const cell = wide < 600 ? 13 : 17;
      let n = 1;
      for (const far of [true, false]) for (let x = far ? -20 : -6; x < wide; ) {
        const cols = 3 + Math.floor(chance(n++) * 5), w = cols * cell + cell * 0.6;
        // Tall at the sides, low in the middle, so the words keep their sky
        const side = Math.abs((x + w / 2) / wide - 0.5) * 2;
        const tall = high * ((far ? 0.12 : 0.08) + side ** 2.4 * (far ? 0.4 : 0.34) * Math.min(1, wide / 900)) * (0.72 + chance(n++) * 0.5);
        const rows = Math.max(2, Math.floor(tall / (cell * 1.25))), top = high - rows * cell * 1.25 - cell;
        houses.push({ x, y: top, w, far });
        if (!far) for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) {
          const on = chance(n++) < 0.36 ? 0.55 + chance(n) * 0.45 : 0;
          windows.push({ x: x + cell * 0.55 + col * cell, y: top + cell * 0.8 + row * cell * 1.25, w: cell * 0.5, h: cell * 0.68, lit: on, to: on, home: on > 0, lamp: chance(n + 3) });
        }
        x += w + (far ? -4 : 3);
      }
      // Someone who joined keeps a window after the page changes size
      if (moved) settle();
      paint();
    }
    function paint() {
      if (!pen || !box) return;
      const wide = box.offsetWidth, high = box.offsetHeight;
      pen.clearRect(0, 0, wide, high);
      for (const far of [true, false]) {
        pen.fillStyle = far ? "#22221f" : "#0b0b0a";
        for (const house of houses) if (house.far === far) pen.fillRect(house.x, house.y, house.w, high - house.y);
      }
      for (const item of windows) {
        pen.fillStyle = "#1d1d1b";
        pen.fillRect(item.x, item.y, item.w, item.h);
        if (item.lit < 0.02) continue;
        pen.globalAlpha = item.lit;
        pen.fillStyle = item === mine ? "#fff0c4" : item.lamp > 0.8 ? "#e9ddc3" : item.lamp > 0.3 ? "#eeb155" : "#d08d34";
        pen.fillRect(item.x, item.y, item.w, item.h);
        pen.globalAlpha = 1;
      }
      if (mine) {
        const glow = pen.createRadialGradient(mine.x + mine.w / 2, mine.y + mine.h / 2, 2, mine.x + mine.w / 2, mine.y + mine.h / 2, 64);
        glow.addColorStop(0, `rgb(255 214 130 / ${0.5 * mine.lit})`);
        glow.addColorStop(1, "rgb(255 214 130 / 0)");
        pen.fillStyle = glow;
        pen.fillRect(mine.x - 64, mine.y - 64, 140, 140);
      }
    }
    function step() {
      let busy = false;
      for (const item of windows) {
        const away = item.to - item.lit;
        if (Math.abs(away) < 0.01) { item.lit = item.to; continue; }
        item.lit += away * (away > 0 ? 0.16 : 0.03);
        busy = true;
      }
      paint();
      request = busy ? requestAnimationFrame(step) : 0;
    }
    const wake = () => { if (calm) { for (const item of windows) item.lit = item.to; paint(); } else if (!request) request = requestAnimationFrame(step); };
    /** Finds a dark window near the middle for whoever joined. */
    function settle() {
      const wide = box!.offsetWidth;
      const free = windows.filter((item) => !item.home && item.x > 30 && item.x < wide - 30);
      mine = free.sort((a, b) => Math.abs(a.x - wide * 0.72) - Math.abs(b.x - wide * 0.72) || a.y - b.y)[0] ?? windows[0];
      if (!mine) return;
      mine.home = true; mine.to = 1;
      const el = flag.current;
      if (el) { el.style.left = `${Math.min(wide - 90, Math.max(90, mine.x + mine.w / 2))}px`; el.style.top = `${mine.y - 14}px`; }
    }
    move.current = () => { moved = true; settle(); wake(); };
    const pass = (event: PointerEvent) => {
      const area = box.getBoundingClientRect(), zoom = area.width / box.offsetWidth || 1;
      const x = (event.clientX - area.left) / zoom, y = (event.clientY - area.top) / zoom;
      for (const item of windows) {
        const far = Math.hypot(item.x - x, item.y - y);
        item.to = item === mine ? 1 : Math.max(item.home ? 0.55 + item.lamp * 0.45 : 0, far < 105 ? 1 - far / 150 : 0);
      }
      wake();
    };
    const leave = () => { for (const item of windows) item.to = item === mine ? 1 : item.home ? 0.55 + item.lamp * 0.45 : 0; wake(); };
    const size = new ResizeObserver(build);
    size.observe(box);
    box.addEventListener("pointermove", pass);
    box.addEventListener("pointerleave", leave);
    return () => { cancelAnimationFrame(request); size.disconnect(); box.removeEventListener("pointermove", pass); box.removeEventListener("pointerleave", leave); };
  }, []);

  async function join(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email")).trim();
    setState("sending");
    try {
      const number = await onJoin(email);
      setPlace(typeof number === "number" ? number : count + 1);
      setState("in");
      move.current();
    } catch { setState("failed"); }
  }

  return (
    <>
      <style href="bora-waitlist-page" precedence="default">
        {css}
      </style>
      <div ref={root} className={className ? `bora-waitlist ${className}` : "bora-waitlist"}>
        <canvas ref={canvas} aria-hidden="true" />
        <header><div>{brand}</div>{actions}</header>
        <div className="bora-waitlist__words">
          <h1>{title}</h1>
          <p>{text}</p>
          {state === "in" ? (
            <p className="bora-waitlist__in" role="status">You’re number {place?.toLocaleString("en-US")}. We’ll write when your door opens.</p>
          ) : (
            <form onSubmit={join}>
              <input type="email" name="email" required autoComplete="email" aria-label="Your email" placeholder="Your email" />
              <button type="submit" disabled={state === "sending"}>{state === "sending" ? "One moment" : "Join the list"}</button>
              {state === "failed" && <p role="alert">That didn’t work. Try once more.</p>}
            </form>
          )}
          <p className="bora-waitlist__count"><i aria-hidden="true" />{(count + (state === "in" ? 1 : 0)).toLocaleString("en-US")} lights are on</p>
        </div>
        <p ref={flag} className="bora-waitlist__flag" data-on={state === "in" || undefined} aria-hidden="true">This one is you</p>
      </div>
    </>
  );
}

const css = `
.bora-waitlist { --_ease: cubic-bezier(0.22, 1, 0.36, 1); position: relative; isolation: isolate; display: flex; flex-direction: column; box-sizing: border-box; width: 100%; min-height: 640px; overflow: hidden; border-radius: inherit; background: #151514; color: #f5f1e8; font-size: 15px; line-height: 1.5; }
.bora-waitlist > canvas { position: absolute; inset: 0; z-index: -1; width: 100%; height: 100%; }
.bora-waitlist :is(h1, p) { margin: 0; }
.bora-waitlist header { display: flex; align-items: center; justify-content: space-between; gap: 20px; padding: 24px 30px; }
.bora-waitlist__words { display: grid; justify-items: center; margin: clamp(26px, 6vw, 62px) auto 210px; padding: 0 24px; text-align: center; }
.bora-waitlist h1 { max-width: 11em; font-size: clamp(36px, 6.4vw, 64px); font-weight: 450; line-height: 1.01; letter-spacing: -0.052em; text-wrap: balance; }
.bora-waitlist h1 + p { max-width: 30em; margin-top: 18px; color: #c9c6bd; font-size: 17px; text-wrap: pretty; }
.bora-waitlist form { position: relative; width: min(420px, 100%); margin-top: 30px; }
.bora-waitlist input { box-sizing: border-box; width: 100%; height: 58px; padding: 0 152px 0 22px; border: 0; border-radius: 24px 9px 24px 9px; background: #f5efe2; color: #1b1b1a; font: inherit; font-size: 16px; box-shadow: 0 18px 36px -18px rgb(0 0 0 / 0.7); }
.bora-waitlist input::placeholder { color: #6b685f; opacity: 1; }
.bora-waitlist button { position: absolute; top: 6px; right: 6px; height: 46px; padding: 0 20px; border: 0; border-radius: 18px 6px 18px 6px; background: #1b1b1a; color: #f5f1e8; font: inherit; font-weight: 500; cursor: pointer; transition: background-color 320ms, scale 420ms var(--_ease); }
.bora-waitlist button:hover { background: #2b2b29; }
.bora-waitlist button:active { scale: 0.96; }
.bora-waitlist :is(input, button):focus-visible { outline: 2px solid #f0b95c; outline-offset: 2px; }
.bora-waitlist [role="alert"] { margin-top: 10px; color: #ffc9b5; }
.bora-waitlist__in { display: flex; align-items: center; min-height: 58px; margin-top: 30px !important; font-size: 18px; font-weight: 500; letter-spacing: -0.015em; animation: bora-waitlist-in 720ms var(--_ease); }
.bora-waitlist__count { display: flex; align-items: center; gap: 9px; margin-top: 18px !important; color: #d9d6cd; font-size: 14px; font-variant-numeric: tabular-nums; }
.bora-waitlist__count i { width: 8px; height: 11px; border-radius: 1px; background: #eeb155; box-shadow: 0 0 12px 1px rgb(238 177 85 / 0.7); }
.bora-waitlist__flag { position: absolute; padding: 6px 13px; border-radius: 14px 14px 14px 4px; background: #f5efe2; color: #1b1b1a; font-size: 13px; font-weight: 500; white-space: nowrap; opacity: 0; transform: translate(-50%, calc(-100% + 14px)); pointer-events: none; transition: opacity 500ms 420ms, transform 900ms 420ms var(--_ease); }
.bora-waitlist__flag[data-on] { opacity: 1; transform: translate(-50%, -100%); }
@keyframes bora-waitlist-in { from { opacity: 0; transform: translateY(12px); } }
@media (max-width: 480px) { .bora-waitlist header { padding: 20px; } .bora-waitlist input { padding-right: 22px; } .bora-waitlist button { position: static; width: 100%; height: 52px; margin-top: 8px; background: #eeb155; color: #1d1406; } .bora-waitlist button:hover { background: #f4c274; } }
@media (prefers-reduced-motion: reduce) { .bora-waitlist * { animation: none !important; transition: none !important; } }
`;
