"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { feel } from "./touch-feel";
import { playSound, renderSound, soundsMuted } from "./ui-sound";

export type RecordMark = { at: number; label: string; note?: string };
export type RecordDeckProps = {
  /** What is on the record. */
  title: string;
  /** How long it lasts, in seconds. */
  length: number;
  /** The moments that matter, in order. Each one leaves a wider groove. */
  marks: RecordMark[];
  /** Printed in the middle, such as a logo. */
  children?: ReactNode;
  /** Color of the paper in the middle, such as #b5452b. */
  paper?: string;
  /** Seconds that pass in each second of play. */
  speed?: number;
  /** Called while it moves, with the second under the needle. */
  onMove?: (second: number) => void;
  /** The rub of the needle when you move the record by hand. */
  sound?: boolean;
  className?: string;
};

const LAP = 1.8;
/** Dark ink on pale paper. */
const pale = (hex: string) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)); return r * 0.299 + g * 0.587 + b * 0.114 > 150; };
const clock = (time: number) => `${Math.floor(time / 60)}:${String(Math.floor(time % 60)).padStart(2, "0")}`;

/** A run pressed on vinyl. Let it play, push the record back with your hand or put the needle where you want. */
export function RecordDeck({ title, length, marks, children, paper = "#b5452b", speed = 1, onMove, sound = true, className }: RecordDeckProps) {
  const [playing, play] = useState(false);
  const [second, setSecond] = useState(0);
  const disc = useRef<HTMLDivElement>(null), arm = useRef<HTMLDivElement>(null), bar = useRef<HTMLElement>(null);
  /** time: the second under the needle. pace: how fast it goes, 1 is normal. */
  const now = useRef({ time: 0, pace: 0, playing: false, held: false, frame: 0, last: 0, shown: -1 });
  const hand = useRef<{ angle: number; when: number } | undefined>(undefined);
  const needle = useRef(false);
  const rub = useRef<ReturnType<typeof friction>>(undefined);
  const tell = useRef(onMove);
  useEffect(() => { tell.current = onMove; });
  useEffect(() => { if (sound) for (const name of ["mouse-down", "tap-soft"] as const) void renderSound(name); }, [sound]);

  const paint = useCallback(() => {
    const it = now.current, share = it.time / length;
    // The hand moves the record as much as the time moves
    disc.current!.style.transform = `rotate(${(it.time / speed / LAP) * 360}deg)`;
    arm.current!.style.setProperty("--in", share.toFixed(4));
    bar.current!.style.transform = `scaleX(${share})`;
    const whole = Math.floor(it.time);
    if (whole !== it.shown) { it.shown = whole; setSecond(whole); }
    tell.current?.(it.time);
  }, [length, speed]);

  const run = useCallback(() => {
    const it = now.current;
    if (it.frame) return;
    it.last = performance.now();
    const step = (when: number) => {
      const gone = Math.min(0.05, (when - it.last) / 1000);
      it.last = when;
      if (!it.held) {
        // A heavy plate: it takes a moment to get up to speed, and to stop
        const goal = it.playing ? 1 : 0;
        it.pace += (goal - it.pace) * (1 - Math.exp(-gone * (it.playing ? 5 : 3.4)));
        it.time = Math.min(length, Math.max(0, it.time + it.pace * speed * gone));
        if (it.time >= length && it.playing) { it.playing = false; play(false); }
      }
      rub.current?.move(it.held ? it.pace : 0);
      if (it.held) it.pace *= Math.exp(-gone * 9);
      paint();
      it.frame = it.held || it.playing || Math.abs(it.pace) > 0.004 ? requestAnimationFrame(step) : 0;
    };
    it.frame = requestAnimationFrame(step);
  }, [length, speed, paint]);
  useEffect(() => { const it = now.current; paint(); return () => { cancelAnimationFrame(it.frame); it.frame = 0; rub.current?.stop(); rub.current = undefined; }; }, [paint]);

  function start(next = !now.current.playing) {
    const it = now.current;
    if (next && it.time >= length) it.time = 0;
    it.playing = next;
    play(next);
    feel("tap");
    if (sound) void playSound("mouse-down", { volume: 0.26, pitch: 0.8 });
    run();
  }
  function go(time: number) {
    const it = now.current;
    // What the hand left spinning does not move it from here
    if (!it.playing) it.pace = 0;
    it.time = Math.min(length, Math.max(0, time));
    paint();
  }
  const angleOf = (event: PointerEvent) => { const box = disc.current!.parentElement!.getBoundingClientRect(); return (Math.atan2(event.clientY - box.top - box.height / 2, event.clientX - box.left - box.width / 2) * 180) / Math.PI; };
  function grab(event: PointerEvent<HTMLDivElement>) {
    if (event.button) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    hand.current = { angle: angleOf(event), when: event.timeStamp };
    now.current.held = true;
    now.current.pace = 0;
    feel("tap");
    if (sound && !soundsMuted()) rub.current ??= friction();
    run();
  }
  function push(event: PointerEvent) {
    const from = hand.current;
    if (!from) return;
    const angle = angleOf(event), by = ((angle - from.angle + 540) % 360) - 180, gone = Math.max(4, event.timeStamp - from.when) / 1000;
    from.angle = angle;
    from.when = event.timeStamp;
    const it = now.current, before = it.time, moved = (by / 360) * LAP;
    it.time = Math.min(length, Math.max(0, it.time + moved * speed));
    it.pace = it.pace * 0.6 + Math.min(9, Math.max(-9, moved / gone)) * 0.4;
    if (marks.some(({ at }) => at > Math.min(before, it.time) && at <= Math.max(before, it.time))) feel("tick");
  }
  function free() {
    if (!hand.current) return;
    hand.current = undefined;
    now.current.held = false;
    rub.current?.move(0);
  }
  /** The needle goes from the edge to the middle, so its place says the time. */
  function lead(event: PointerEvent) {
    if (!needle.current) return;
    const box = disc.current!.parentElement!.getBoundingClientRect(), far = Math.hypot(event.clientX - box.left - box.width / 2, event.clientY - box.top - box.height / 2) / (box.width / 2);
    go(((0.94 - far) / 0.5) * length);
  }
  function onKeyDown(event: KeyboardEvent) {
    const it = now.current, big = length / 10;
    if (event.key === "ArrowRight" || event.key === "ArrowUp") go(it.time + 1);
    else if (event.key === "ArrowLeft" || event.key === "ArrowDown") go(it.time - 1);
    else if (event.key === "PageUp") go(it.time + big);
    else if (event.key === "PageDown") go(it.time - big);
    else if (event.key === "Home") go(0);
    else if (event.key === "End") go(length);
    else if (event.key === " ") start();
    else return;
    event.preventDefault();
  }
  const mark = marks.findLastIndex(({ at }) => at <= second);

  return (
    <>
      <style href="bora-record-deck" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-deck33 ${className}` : "bora-deck33"} data-playing={playing || undefined}>
        <div className="bora-deck33__top">
          <div className="bora-deck33__plate" role="slider" tabIndex={0} aria-label={title} aria-valuemin={0} aria-valuemax={length} aria-valuenow={second} aria-valuetext={`${clock(second)}${mark < 0 ? "" : `, ${marks[mark].label}`}`}
            onKeyDown={onKeyDown} onPointerDown={grab} onPointerMove={push} onPointerUp={free} onPointerCancel={free}>
            <div ref={disc} className="bora-deck33__disc">
              {marks.map(({ at, label }) => at > 0 && <i key={label} style={{ inset: `${(3 + (at / length) * 25).toFixed(2)}%` }} />)}
              <div style={{ background: paper, color: pale(paper) ? "#1b1a18" : "#fff6e8" }}><span>{children}</span><small>{title}</small><b /></div>
            </div>
            <em aria-hidden="true" />
          </div>
          <div ref={arm} className="bora-deck33__arm" aria-hidden="true">
            <svg viewBox="0 0 80 300"><defs><linearGradient id="bora-deck33-tube" x1="0" x2="1"><stop stopColor="#8d9097" /><stop offset="0.4" stopColor="#f7f8f9" /><stop offset="1" stopColor="#7a7d84" /></linearGradient></defs>
              <rect x="26" y="4" width="28" height="34" rx="6" fill="#4a4d53" /><path d="M40 34v150c0 18-3 26-14 42l-8 12" fill="none" stroke="url(#bora-deck33-tube)" strokeWidth="6.5" strokeLinecap="round" /><g transform="translate(18 238) rotate(33.7)"><rect x="-10" y="-5" width="20" height="38" rx="5" fill="#1b1c1f" stroke="#6b6e75" strokeWidth="1.5" /><rect x="-5.5" y="2" width="11" height="3.5" rx="1.7" fill="#e2a043" /><path d="M10 6c6 1 9 4 10 9" fill="none" stroke="#a9acb2" strokeWidth="2.2" strokeLinecap="round" /></g><circle cx="40" cy="62" r="21" fill="#2b2d31" stroke="#6b6e75" strokeWidth="1.5" /><circle cx="40" cy="62" r="11" fill="#8d9097" /></svg>
            <span onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); needle.current = true; now.current.held = true; now.current.pace = 0; feel("tap"); run(); }} onPointerMove={lead}
              onPointerUp={() => { if (needle.current && sound) void playSound("tap-soft", { volume: 0.3, pitch: 0.7 }); needle.current = false; now.current.held = false; }} onPointerCancel={() => { needle.current = false; now.current.held = false; }} />
          </div>
        </div>
        <div className="bora-deck33__foot">
          <button type="button" aria-label={playing ? "Pause" : "Play"} onClick={() => start()}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 4.2v11.6" /><path d="M13.5 4.2v11.6" /><path d="M6.5 4.4 15.5 10l-9 5.6z" /></svg></button>
          <div><p><b key={mark}>{mark < 0 ? title : marks[mark].label}</b>{mark >= 0 && marks[mark].note && <span key={`n${mark}`}>{marks[mark].note}</span>}</p>
            <div className="bora-deck33__line"><i ref={bar} />{marks.map(({ at, label }) => at > 0 && <u key={label} style={{ left: `${(at / length) * 100}%` }} />)}</div></div>
          <time>{clock(second)}<small> / {clock(length)}</small></time>
        </div>
      </div>
    </>
  );
}

/** The rub of a needle under the hand: air through a gap that opens with the speed. */
function friction() {
  if (typeof AudioContext === "undefined") return undefined;
  const room = new AudioContext(), hiss = room.createBuffer(1, room.sampleRate, room.sampleRate), data = hiss.getChannelData(0);
  let soft = 0;
  for (let i = 0; i < data.length; i++) { soft += (Math.random() * 2 - 1 - soft) * 0.5; data[i] = soft; }
  const source = room.createBufferSource(), gap = room.createBiquadFilter(), level = room.createGain();
  source.buffer = hiss;
  source.loop = true;
  gap.type = "bandpass";
  gap.Q.value = 2.6;
  level.gain.value = 0;
  source.connect(gap).connect(level).connect(room.destination);
  source.start();
  return {
    move(pace: number) {
      const fast = Math.min(1, Math.abs(pace) / 6), time = room.currentTime;
      gap.frequency.setTargetAtTime(260 + fast * 1900 + (pace < 0 ? 220 : 0), time, 0.02);
      source.playbackRate.setTargetAtTime(0.4 + fast * 1.4, time, 0.02);
      level.gain.setTargetAtTime(fast ** 0.8 * 0.34, time, 0.025);
    },
    stop: () => void room.close(),
  };
}

const css = `
.bora-deck33 { container-type: inline-size; box-sizing: border-box; width: 100%; max-width: 420px; padding: 5%; border-radius: 30px; background: linear-gradient(165deg, #3a3c41, #26282b 45%, #1c1d20); color: #f3efe6; box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.09), inset 0 1px 0 rgb(255 255 255 / 0.2), 0 34px 64px -26px rgb(0 0 0 / 0.62); user-select: none; -webkit-user-select: none; }
.bora-deck33__top { position: relative; padding-right: 17%; }
.bora-deck33__plate { position: relative; aspect-ratio: 1; border-radius: 50%; background: #0b0b0c; box-shadow: 0 0 0 5px #17181a, 0 0 0 6px rgb(255 255 255 / 0.13), 0 14px 26px -6px rgb(0 0 0 / 0.7); cursor: grab; touch-action: none; }
.bora-deck33__plate:active { cursor: grabbing; }
.bora-deck33__plate:focus-visible { outline: 2px solid #e2a043; outline-offset: 9px; border-radius: 50%; }
.bora-deck33__disc { position: absolute; inset: 0; border-radius: 50%; background: repeating-radial-gradient(circle, #121213 0 1px, #1f1f21 1.5px 2.4px); will-change: transform; }
.bora-deck33__disc > i { position: absolute; border: 2px solid #050506; border-radius: 50%; box-shadow: 0 0 0 0.5px rgb(255 255 255 / 0.12); }
.bora-deck33__disc > div { position: absolute; inset: 32%; border-radius: 50%; box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.3), 0 0 0 5px #101011; text-align: center; }
.bora-deck33__disc span { position: absolute; inset: 13% 0 auto; display: grid; place-items: center; }
.bora-deck33__disc span svg { width: 6.4cqw; height: 6.4cqw; }
.bora-deck33__disc small { position: absolute; inset: auto 14% 22%; overflow: hidden; font-size: 2.4cqw; font-weight: 550; line-height: 1.15; }
.bora-deck33__disc b { position: absolute; top: 50%; left: 50%; width: 8%; height: 8%; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #fff, #8d9097 60%, #54575c); translate: -50% -50%; }
/* The light stays where the lamp is while the record turns */
.bora-deck33__plate > em { position: absolute; inset: 0; border-radius: 50%; background: conic-gradient(from 24deg, transparent 0 4%, rgb(255 255 255 / 0.2) 9%, transparent 16% 50%, rgb(255 255 255 / 0.15) 58%, transparent 66%); mask: radial-gradient(circle, transparent 20%, #000 20.5%); pointer-events: none; }
.bora-deck33__arm { --in: 0; position: absolute; top: -3%; right: -1%; width: 21%; aspect-ratio: 80 / 300; transform: rotate(calc(6deg + var(--in) * 21deg)); transform-origin: 50% 20.6%; filter: drop-shadow(-5px 9px 6px rgb(0 0 0 / 0.5)); pointer-events: none; }
.bora-deck33__arm > svg { display: block; width: 100%; }
.bora-deck33__arm > span { position: absolute; left: -26%; bottom: 3%; width: 84%; aspect-ratio: 1; border-radius: 50%; cursor: grab; pointer-events: auto; touch-action: none; }
.bora-deck33:not([data-playing]) .bora-deck33__arm { filter: drop-shadow(-7px 13px 8px rgb(0 0 0 / 0.45)); }
.bora-deck33__foot { display: flex; align-items: center; gap: 14px; margin-top: 7%; font-size: 14px; }
.bora-deck33__foot > button { display: grid; flex: none; place-items: center; width: 46px; height: 46px; padding: 0; border: 0; border-radius: 50%; background: linear-gradient(#f6f2e8, #d9d3c4); color: #1b1a18; box-shadow: inset 0 1px 0 #fff, 0 2px 5px rgb(0 0 0 / 0.5); cursor: pointer; }
.bora-deck33__foot > button:active { box-shadow: inset 0 2px 4px rgb(0 0 0 / 0.3); scale: 0.96; }
.bora-deck33__foot > button:focus-visible { outline: 2px solid #e2a043; outline-offset: 3px; }
.bora-deck33__foot button svg { width: 20px; fill: currentColor; stroke: currentColor; stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; }
.bora-deck33__foot button path { transform-origin: center; opacity: 0; scale: 0.6; }
.bora-deck33__foot button path:last-child { stroke-width: 1.8; opacity: 1; scale: 1; }
.bora-deck33[data-playing] .bora-deck33__foot button path { opacity: 1; scale: 1; }
.bora-deck33[data-playing] .bora-deck33__foot button path:last-child { opacity: 0; scale: 0.6; }
.bora-deck33__foot > div { flex: 1; min-width: 0; }
.bora-deck33__foot p { display: flex; gap: 8px; margin: 0; overflow: hidden; line-height: 22px; white-space: nowrap; }
.bora-deck33__foot p b { font-weight: 550; }
.bora-deck33__foot p span { overflow: hidden; color: #b1aca1; text-overflow: ellipsis; }
.bora-deck33__line { position: relative; height: 4px; margin-top: 7px; overflow: hidden; border-radius: 2px; background: rgb(255 255 255 / 0.15); }
.bora-deck33__line i { position: absolute; inset: 0; background: #e2a043; transform-origin: 0 50%; }
.bora-deck33__line u { position: absolute; top: 0; width: 2px; height: 100%; background: #212326; }
.bora-deck33__foot time { flex: none; font-variant-numeric: tabular-nums; }
.bora-deck33__foot time small { color: #b1aca1; font-size: 13px; }
@media (prefers-reduced-motion: no-preference) {
  .bora-deck33__foot p > * { animation: bora-deck33-in 460ms cubic-bezier(0.22, 1, 0.36, 1); }
  .bora-deck33__foot button { transition: scale 320ms cubic-bezier(0.34, 1.7, 0.5, 1); }
  .bora-deck33__foot button path { transition: opacity 200ms, scale 420ms cubic-bezier(0.34, 1.5, 0.5, 1); }
  .bora-deck33__arm { transition: filter 420ms; }
  @keyframes bora-deck33-in { from { opacity: 0; transform: translateY(9px); } }
}
@media (prefers-reduced-motion: reduce) { .bora-deck33__disc { transform: none !important; } }
`;
