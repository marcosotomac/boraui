"use client";

import { useEffect, useRef, useState, type PointerEvent as Press } from "react";
import { feel } from "./touch-feel";
import { playSound, renderSound } from "./ui-sound";

export type MacMouseProps = {
  /** Called with a click on the left or the right half. */
  onPress?: (side: "left" | "right") => void;
  /** Called while a finger strokes it, with the pixels it moved. */
  onStroke?: (x: number, y: number) => void;
  /** It also clicks when people click anywhere on the page. */
  live?: boolean;
  sound?: boolean;
  finish?: "midnight" | "silver";
  className?: string;
};

/** The mouse that is all glass. It leans under your finger, clicks on both sides, and light runs under it when you stroke. */
export function MacMouse({ onPress, onStroke, live = true, sound = true, finish = "midnight", className }: MacMouseProps) {
  const root = useRef<HTMLDivElement>(null);
  const [down, setDown] = useState<"left" | "right">();
  const hold = useRef<{ x: number; y: number; far: number } | undefined>(undefined);
  const wait = useRef<ReturnType<typeof setTimeout>>(undefined);

  const click = (part: "in" | "out") => { if (sound) void playSound(part === "in" ? "mouse-down" : "mouse-up", { volume: (part === "in" ? 0.44 : 0.27) * (0.92 + Math.random() * 0.16), pitch: 0.985 + Math.random() * 0.03 }); };
  const latest = useRef(click);
  useEffect(() => { latest.current = click; });
  useEffect(() => { if (sound) for (const name of ["mouse-down", "mouse-up"] as const) void renderSound(name); return () => clearTimeout(wait.current); }, [sound]);

  useEffect(() => {
    if (!live) return;
    const inside = (event: Event) => root.current?.contains(event.target as Node);
    const press = (event: PointerEvent) => { if (event.pointerType === "mouse" && !inside(event)) setDown(event.button === 2 ? "right" : "left"); };
    const lift = (event: PointerEvent) => { if (!inside(event)) setDown(undefined); };
    addEventListener("pointerdown", press);
    addEventListener("pointerup", lift);
    addEventListener("pointercancel", lift);
    return () => { removeEventListener("pointerdown", press); removeEventListener("pointerup", lift); removeEventListener("pointercancel", lift); };
  }, [live]);

  function light(event: Press) {
    const box = root.current!, area = box.getBoundingClientRect();
    const x = (event.clientX - area.left) / area.width, y = (event.clientY - area.top) / area.height;
    box.style.setProperty("--x", x.toFixed(3));
    box.style.setProperty("--y", y.toFixed(3));
    return x;
  }
  const end = () => { if (!hold.current) return; hold.current = undefined; clearTimeout(wait.current); wait.current = setTimeout(() => { setDown(undefined); latest.current("out"); }, 60); };

  return (
    <>
      <style href="bora-mac-mouse" precedence="default">
        {css}
      </style>
      <div ref={root} className={className ? `bora-mouse ${className}` : "bora-mouse"} data-finish={finish} data-down={down} aria-hidden="true" onContextMenu={(event) => event.preventDefault()}
        onPointerMove={(event) => {
          light(event);
          const from = hold.current;
          if (!from) return;
          const dx = event.clientX - from.x, dy = event.clientY - from.y;
          from.x = event.clientX;
          from.y = event.clientY;
          from.far += Math.hypot(dx, dy);
          onStroke?.(dx, dy);
          // Small steps under the finger, like the teeth of a wheel
          if (from.far > 16) { from.far = 0; feel("tick"); if (sound) void playSound("tick", { volume: 0.05 }); }
        }}
        onPointerDown={(event) => {
          event.preventDefault();
          event.currentTarget.setPointerCapture(event.pointerId);
          const side = event.button === 2 || light(event) > 0.62 ? "right" : "left";
          hold.current = { x: event.clientX, y: event.clientY, far: 0 };
          clearTimeout(wait.current);
          setDown(side);
          click("in");
          feel("tap");
          onPress?.(side);
        }}
        onPointerUp={end} onPointerCancel={end}>
        <div><i /><svg viewBox="0 0 24 24"><path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" /></svg></div>
      </div>
    </>
  );
}

const css = `
.bora-mouse { --glass: linear-gradient(100deg, #0c0d0f, #26282c 22%, #1b1c1f 50%, #232529 80%, #08090a); --side: linear-gradient(90deg, #34363b, #8d9097 12%, #55585e 50%, #8d9097 88%, #2c2e32); --mark: rgb(255 255 255 / 0.2); --shine: rgb(255 255 255 / 0.17); --x: 0.4; --y: 0.2; position: relative; box-sizing: border-box; width: 100%; aspect-ratio: 57 / 113.5; perspective: 700px; cursor: default; touch-action: none; user-select: none; -webkit-user-select: none; }
.bora-mouse[data-finish="silver"] { --glass: linear-gradient(100deg, #cfd0d2, #fbfbfb 20%, #f4f4f5 52%, #ffffff 80%, #c9cacc); --side: linear-gradient(90deg, #8f9196, #e8e9eb 12%, #b9bbbf 50%, #e8e9eb 88%, #888a8f); --mark: rgb(0 0 0 / 0.17); --shine: rgb(255 255 255 / 0.9); }
.bora-mouse::before { content: ""; position: absolute; inset: 3% -1.5% -1.2%; border-radius: 47% / 25%; background: var(--side); box-shadow: 0 2px 3px rgb(0 0 0 / 0.5), 0 26px 40px -14px rgb(0 0 0 / 0.62); }
.bora-mouse > div { position: absolute; inset: 0; overflow: clip; border-radius: 48% / 25%; background: var(--glass); box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.08), inset 0 7px 12px -5px var(--shine), inset 0 -10px 16px -8px rgb(0 0 0 / 0.42), 0 1px 1px rgb(0 0 0 / 0.55); transform-origin: 50% 88%; transition: transform 320ms cubic-bezier(0.3, 1.7, 0.5, 1); }
.bora-mouse > div::before { content: ""; position: absolute; inset: 3% 24% 36% 16%; border-radius: 50% 50% 46% 46% / 30% 30% 70% 70%; background: linear-gradient(172deg, var(--shine), transparent 72%); filter: blur(5px); }
.bora-mouse i { position: absolute; top: calc(var(--y) * 100%); left: calc(var(--x) * 100%); width: 120%; aspect-ratio: 1; border-radius: 50%; background: radial-gradient(closest-side, rgb(236 240 255 / 0.3), transparent); opacity: 0; translate: -50% -50%; transition: opacity 420ms; }
.bora-mouse:hover i { opacity: 0.6; }
.bora-mouse[data-finish="silver"] i { background: radial-gradient(closest-side, rgb(30 34 50 / 0.14), transparent); }
.bora-mouse[data-down] i { opacity: 1; transition-duration: 60ms; }
.bora-mouse svg { position: absolute; bottom: 13%; left: 50%; width: 19%; fill: var(--mark); translate: -50% 0; }
.bora-mouse[data-down] > div { transform: rotateX(-2.4deg) rotateY(-2.6deg) translateY(1px); transition-duration: 45ms; }
.bora-mouse[data-down="right"] > div { transform: rotateX(-2.4deg) rotateY(2.6deg) translateY(1px); }
@media (prefers-reduced-motion: reduce) { .bora-mouse > div, .bora-mouse i { transition: none; } }
`;
