"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent as Press, type ReactNode } from "react";
import { feel } from "./touch-feel";
import { playSound } from "./ui-sound";

export type SafeDialProps = {
  /** The numbers to stop at, from 0 to 99. */
  combination: number[];
  /** What it protects, in a few words. */
  title: string;
  /** Runs when it opens. Reject and the door closes again. */
  onOpen: () => void | Promise<void>;
  /** What is behind the door. */
  children?: ReactNode;
  /** People close it from inside. */
  onClose?: () => void;
  sound?: boolean;
  className?: string;
};

const REST = 430;
const fold = (value: number) => ((value % 100) + 100) % 100;

/** For what should never happen by accident. Turn the dial to each number and let it rest: you feel every notch, hear the bolts, and the door opens. */
export function SafeDial({ combination, title, onOpen, children, onClose, sound = true, className }: SafeDialProps) {
  const root = useRef<HTMLDivElement>(null), dial = useRef<HTMLDivElement>(null), lamp = useRef<HTMLElement>(null);
  const [done, setDone] = useState(0), [state, setState] = useState<"shut" | "busy" | "open">("shut"), [wrong, setWrong] = useState(""), [shown, setShown] = useState(0);
  const it = useRef({ at: 0, v: 0, notch: 0, frame: 0, before: 0, held: false, last: 0, wait: undefined as ReturnType<typeof setTimeout> | undefined, tick: 0 });
  const next = combination[done], live = useRef({ next, state, done });
  useEffect(() => { live.current = { next, state, done }; });
  useEffect(() => { const me = it.current; return () => { cancelAnimationFrame(me.frame); clearTimeout(me.wait); }; }, []);

  const say = (name: Parameters<typeof playSound>[0], volume: number, pitch = 1) => { if (sound) void playSound(name, { volume, pitch }); };
  function draw() {
    const me = it.current, notch = Math.round(me.at);
    dial.current!.style.transform = `rotate(${(-me.at * 3.6).toFixed(3)}deg)`;
    const far = live.current.next === undefined ? 50 : Math.abs(((fold(me.at) - live.current.next + 150) % 100) - 50);
    lamp.current!.style.opacity = Math.max(0.12, 1 - far / 9).toFixed(2);
    if (notch === me.notch) return;
    me.notch = notch;
    setShown(fold(notch));
    clearTimeout(me.wait);
    const now = performance.now();
    if (now - me.tick > 28) { me.tick = now; feel("tick"); say(fold(notch) === live.current.next ? "notch" : "tick", fold(notch) === live.current.next ? 0.5 : 0.16, notch % 10 ? 1 : 0.82); }
    // Right where it should be: if it rests there, the wheel falls
    if (fold(notch) === live.current.next && live.current.state === "shut") me.wait = setTimeout(fall, REST);
  }
  function fall() {
    const now = live.current;
    if (now.state !== "shut" || fold(Math.round(it.current.at)) !== now.next) return;
    feel("on"); say("lock", 0.5);
    const more = now.done + 1;
    setDone(more); setWrong("");
    if (more < combination.length) return;
    setState("busy");
    void Promise.resolve().then(onOpen).then(() => { feel("done"); say("tap-steel", 0.6, 0.6); setState("open"); }, (error) => { feel("wrong"); say("limit", 0.4); setWrong(error instanceof Error && error.message ? error.message : "It stays shut. Try again."); setDone(0); setState("shut"); });
  }
  // It has weight: it keeps going a little, and falls in the nearest notch
  function coast(time: number) {
    const me = it.current, gone = Math.min(0.032, me.before ? (time - me.before) / 1000 : 0.016);
    me.before = time;
    if (Math.abs(me.v) > 5) me.v *= Math.exp(-gone * 3.6);
    else me.v += ((Math.round(me.at) - me.at) * 320 - me.v * 26) * gone;
    me.at += me.v * gone;
    const rests = Math.abs(me.v) < 0.05 && Math.abs(Math.round(me.at) - me.at) < 0.004;
    if (rests) { me.at = Math.round(me.at); me.v = 0; }
    draw();
    me.frame = rests ? 0 : requestAnimationFrame(coast);
  }
  function take(event: Press<HTMLDivElement>) {
    if (event.button || state !== "shut") return;
    const me = it.current, box = event.currentTarget.getBoundingClientRect(), x = box.left + box.width / 2, y = box.top + box.height / 2, el = event.currentTarget, id = event.pointerId;
    const angle = (one: { clientX: number; clientY: number }) => (Math.atan2(one.clientY - y, one.clientX - x) * 180) / Math.PI;
    let last = angle(event), when = event.timeStamp;
    el.setPointerCapture(id);
    cancelAnimationFrame(me.frame); me.frame = 0; me.v = 0; me.held = true;
    const move = (one: PointerEvent) => {
      const now = angle(one), by = -((((now - last) % 360) + 540) % 360 - 180) / 3.6, gone = Math.max(4, one.timeStamp - when) / 1000;
      last = now; when = one.timeStamp;
      me.at += by; me.v = me.v * 0.6 + (by / gone) * 0.4;
      draw();
    };
    const end = (one: PointerEvent) => {
      el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", end); el.removeEventListener("pointercancel", end);
      me.held = false; me.before = 0;
      if (one.timeStamp - when > 70 || matchMedia("(prefers-reduced-motion: reduce)").matches) me.v = 0;
      me.v = Math.max(-90, Math.min(90, me.v));
      me.frame = requestAnimationFrame(coast);
    };
    el.addEventListener("pointermove", move); el.addEventListener("pointerup", end); el.addEventListener("pointercancel", end);
  }
  function key(event: KeyboardEvent) {
    const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[event.key];
    if (!by || state !== "shut") return;
    event.preventDefault();
    const me = it.current;
    cancelAnimationFrame(me.frame); me.frame = 0; me.v = 0; me.at = Math.round(me.at) + by;
    draw();
  }
  function shut() { say("tap-steel", 0.5, 0.5); feel("off"); setState("shut"); setDone(0); setWrong(""); onClose?.(); root.current!.querySelector<HTMLElement>("[role=slider]")?.focus({ preventScroll: true }); }
  const two = (value: number) => String(value).padStart(2, "0");
  return (
    <>
      <style href="bora-safe-dial" precedence="default">
        {css}
      </style>
      <div ref={root} role="group" aria-label={title} className={className ? `bora-vault ${className}` : "bora-vault"} data-state={state}>
        <div className="bora-vault__in" inert={state !== "open"}><div>{children ?? <strong>Open</strong>}</div><button type="button" onClick={shut}>Close the door</button></div>
        <div className="bora-vault__door" inert={state === "open"}>
          <i className="bora-vault__bolt" /><i className="bora-vault__bolt" /><i className="bora-vault__bolt" /><i className="bora-vault__edge" />
          <div className="bora-vault__face">
            <p className="bora-vault__title">{title}</p>
            <div className="bora-vault__seat">
              <i ref={lamp} className="bora-vault__lamp" />
              <div className="bora-vault__dial" role="slider" tabIndex={0} aria-label={next === undefined ? "Dial" : `Dial. Turn it to ${next} and let it rest`} aria-valuemin={0} aria-valuemax={99} aria-valuenow={shown} onPointerDown={take} onKeyDown={key}>
                <div ref={dial}><svg viewBox="-100 -100 200 200" aria-hidden="true">
                  {Array.from({ length: 60 }, (_, i) => <rect key={`g${i}`} x="-2.6" y="-99" width="5.2" height="9" rx="1.6" fill={i % 2 ? "#0c0c0d" : "#3b3b40"} transform={`rotate(${i * 6})`} />)}
                  {Array.from({ length: 100 }, (_, i) => <line key={i} y1="-86" y2={i % 10 ? (i % 5 ? -80 : -77) : -73} stroke="#efe9dc" strokeWidth={i % 10 ? 0.9 : 1.7} transform={`rotate(${i * 3.6})`} />)}
                  {Array.from({ length: 10 }, (_, i) => <text key={i} y="-59.5" textAnchor="middle" fill="#efe9dc" fontSize="11.5" fontWeight="550" transform={`rotate(${i * 36})`}>{i * 10}</text>)}
                </svg></div>
                <span className="bora-vault__knob" />
              </div>
            </div>
            <ol aria-label="Combination">{combination.map((number, i) => <li key={i} data-done={i < done || undefined} data-now={(i === done && state === "shut") || undefined}><span>{two(number)}</span><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 10.5 3.4 3.4L15 7" pathLength="1" /></svg></li>)}</ol>
            <p className="bora-vault__say" role={wrong ? "alert" : "status"}>{wrong || (state === "busy" ? "Pulling the bolts…" : next === undefined ? "" : <>Turn to <b>{next}</b> and let it rest</>)}</p>
          </div>
        </div>
      </div>
    </>
  );
}

const css = `
.bora-vault { position: relative; box-sizing: border-box; width: min(100%, 372px); padding: 15px; border-radius: 34px; background: linear-gradient(150deg, #4a4a4e, #29292c 42%, #1b1b1d); box-shadow: inset 0 1.5px 0 rgb(255 255 255 / 0.2), inset 0 -2px 3px rgb(0 0 0 / 0.5), 0 34px 60px -30px rgb(0 0 0 / 0.6), 0 6px 14px -6px rgb(0 0 0 / 0.35); color: #f3efe6; font-size: 1rem; line-height: 1.4; perspective: 2400px; font-variant-numeric: tabular-nums; }
.bora-vault button { margin: 0; border: 0; color: inherit; font: inherit; cursor: pointer; }
.bora-vault__in { position: absolute; inset: 15px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 20px; padding: 28px 18px 24px 104px; border-radius: 21px; background: radial-gradient(120% 80% at 60% 0, #6a4a24, #2a1f14 52%, #15110c); box-shadow: inset 0 0 0 1px #000, inset 0 12px 40px rgb(0 0 0 / 0.75), inset 22px 0 30px -14px rgb(0 0 0 / 0.8); text-align: center; }
.bora-vault__in > * { opacity: 0; transform: translateY(12px); transition: opacity 300ms, transform 700ms cubic-bezier(0.22, 1, 0.36, 1); }
.bora-vault[data-state="open"] .bora-vault__in > * { opacity: 1; transform: none; transition-delay: 620ms; }
.bora-vault__in > button { min-height: 44px; padding: 0 20px; border-radius: 22px; background: rgb(255 255 255 / 0.12); font-weight: 500; }
.bora-vault__door { position: relative; transform-origin: 0 50%; transform-style: preserve-3d; transition: transform 1.5s cubic-bezier(0.5, 0, 0.12, 1); }
.bora-vault[data-state="open"] .bora-vault__door { transform: rotateY(-77deg); transition-delay: 260ms; }
.bora-vault__face { position: relative; display: grid; justify-items: center; padding: 22px 18px 20px; border-radius: 21px; background: radial-gradient(130% 100% at 25% 0, rgb(255 255 255 / 0.16), transparent 52%), repeating-linear-gradient(91deg, rgb(255 255 255 / 0.018) 0 1px, transparent 1px 3px), linear-gradient(165deg, #59595d, #38383c 48%, #2a2a2d); box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.26), inset 0 0 0 1px rgb(255 255 255 / 0.06), inset 0 -2px 0 rgb(0 0 0 / 0.35), 0 0 0 1.5px #0d0d0e, 0 0 9px 2px rgb(0 0 0 / 0.55); backface-visibility: hidden; }
.bora-vault__edge { position: absolute; inset: 6px 0 6px auto; width: 26px; background: linear-gradient(90deg, #8d8d92, #4b4b50); transform: rotateY(90deg); transform-origin: 100% 50%; }
.bora-vault__bolt { position: absolute; right: -9px; z-index: -1; width: 30px; height: 26px; border-radius: 5px; background: linear-gradient(#efece6, #a4a29e 45%, #66645f); transition: translate 620ms cubic-bezier(0.6, 0, 0.2, 1); }
.bora-vault__bolt:nth-child(1) { top: 17%; } .bora-vault__bolt:nth-child(2) { top: 47%; } .bora-vault__bolt:nth-child(3) { top: 77%; }
.bora-vault:is([data-state="busy"], [data-state="open"]) .bora-vault__bolt { translate: -26px 0; }
.bora-vault[data-state="open"] .bora-vault__bolt { opacity: 0; transition: opacity 200ms 200ms, translate 620ms; }
.bora-vault p { margin: 0; }
.bora-vault__title { max-width: 26ch; font-size: 1.06rem; font-weight: 550; letter-spacing: -0.015em; text-align: center; text-wrap: balance; }
.bora-vault__seat { position: relative; width: min(100%, 256px); margin: 22px 0 16px; padding: 9px; box-sizing: border-box; border-radius: 50%; background: conic-gradient(from 210deg, #77777c, #2b2b2e 20%, #8a8a8f 34%, #35353a 55%, #a2a2a7 72%, #3a3a3e 88%, #77777c); box-shadow: 0 1px 0 rgb(255 255 255 / 0.18), 0 12px 24px -8px rgb(0 0 0 / 0.7); }
.bora-vault__seat::before { content: ""; position: absolute; top: -9px; left: 50%; z-index: 2; border: solid transparent; border-width: 13px 7px 0; margin-left: -7px; border-top-color: #e2a043; filter: drop-shadow(0 1px 1px rgb(0 0 0 / 0.6)); }
.bora-vault__lamp { position: absolute; top: -28px; left: 50%; width: 90px; height: 60px; margin-left: -45px; border-radius: 50%; background: radial-gradient(closest-side, rgb(255 178 62 / 0.75), transparent); opacity: 0.12; pointer-events: none; }
.bora-vault__dial { position: relative; aspect-ratio: 1; border-radius: 50%; background: radial-gradient(circle at 50% 30%, #2f2f33, #131315 70%); box-shadow: inset 0 2px 6px rgb(0 0 0 / 0.8); outline: 0; cursor: grab; touch-action: none; -webkit-user-select: none; user-select: none; }
.bora-vault__dial:active { cursor: grabbing; }
.bora-vault__dial:focus-visible { outline: 2px solid #22b8d6; outline-offset: 5px; }
.bora-vault__dial > div { will-change: transform; }
.bora-vault__dial svg { display: block; width: 100%; }
.bora-vault__knob { position: absolute; inset: 27%; border-radius: 50%; background: radial-gradient(circle at 36% 26%, rgb(255 255 255 / 0.65), transparent 34%), conic-gradient(from 40deg, #f4f1ea, #7f7d79 14%, #d9d6cf 26%, #6d6b67 42%, #ebe8e1 56%, #83817d 72%, #dedbd4 86%, #f4f1ea); box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.4), inset 0 -4px 8px rgb(0 0 0 / 0.25), 0 9px 15px rgb(0 0 0 / 0.65); pointer-events: none; }
.bora-vault ol { display: flex; gap: 8px; margin: 0; padding: 0; list-style: none; }
.bora-vault li { position: relative; display: grid; place-items: center; width: 54px; height: 40px; border-radius: 11px; background: #161618; box-shadow: inset 0 2px 5px rgb(0 0 0 / 0.8), 0 1px 0 rgb(255 255 255 / 0.12); color: #a5a29b; font-size: 1.1rem; font-weight: 550; transition: color 300ms; }
.bora-vault li[data-now] { color: #ffc062; }
.bora-vault li > span { transition: opacity 260ms, transform 460ms cubic-bezier(0.22, 1, 0.36, 1); }
.bora-vault li[data-done] > span { opacity: 0; transform: translateY(-10px); }
.bora-vault li > svg { position: absolute; width: 23px; height: 23px; fill: none; stroke: #ffc062; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1; stroke-dashoffset: 1; opacity: 0; }
.bora-vault li[data-done] > svg { stroke-dashoffset: 0; opacity: 1; transition: stroke-dashoffset 420ms 120ms cubic-bezier(0.22, 1, 0.36, 1); }
.bora-vault .bora-vault__say { min-height: 1.4em; margin-top: 13px; color: #cfcbc2; font-size: 0.94rem; }
.bora-vault__say[role="alert"] { color: #ffab9e; }
.bora-vault__say b { color: #ffc062; font-weight: 600; }
.bora-vault button:focus-visible { outline: 2px solid #22b8d6; outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { .bora-vault, .bora-vault * { transition: none !important; } }
`;
