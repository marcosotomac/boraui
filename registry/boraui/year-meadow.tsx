"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { AgentMark, type AgentCharacter, type AgentHue } from "./agent-mark";

export type MeadowDay = {
  /** Like "2026-03-14". */
  date: string;
  count: number;
};

export type YearMeadowProps = {
  /** What grew here: "Contributions on GitHub". */
  label: string;
  /** One blade of grass for each day, oldest first. */
  days: MeadowDay[];
  /** How one and several are called. */
  unit?: [one: string, many: string];
  /** Who walks to the day you point at. */
  walker?: { name: string; character?: AgentCharacter; hue?: AgentHue };
  className?: string;
};

const day = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", timeZone: "UTC" });
const month = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });

/** A year of work as a meadow. Every day is a blade of grass, the best ones bloom, and someone walks you through it. */
export function YearMeadow({ label, days, unit = ["contribution", "contributions"], walker = { name: "Walker", character: "sprout", hue: "pink" }, className }: YearMeadowProps) {
  const top = useMemo(() => Math.max(1, ...days.map((item) => item.count)), [days]);
  const best = useMemo(() => Math.max(0, days.findIndex((item) => item.count === top)), [days, top]);
  const [picked, setAt] = useState<number>();
  const at = Math.min(picked ?? best, days.length - 1);
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const guide = useRef<HTMLDivElement>(null);
  const now = useRef({ at, wake: () => {} });
  useEffect(() => { now.current.at = at; now.current.wake(); }, [at]);

  const months = useMemo(() => days.flatMap((item, i) => (item.date.endsWith("-01") ? [{ i, name: month.format(new Date(`${item.date}T00:00:00Z`)) }] : [])), [days]);
  const read = days[at];
  const said = `${read.count ? read.count.toLocaleString("en-US") : "No"} ${read.count === 1 ? unit[0] : unit[1]}`;
  const when = day.format(new Date(`${read.date}T00:00:00Z`));

  useEffect(() => {
    const el = root.current!;
    const paper = canvas.current!;
    const pen = paper.getContext?.("2d");
    if (!pen || typeof ResizeObserver !== "function" || typeof IntersectionObserver !== "function") return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const bloom = [...days].map((item) => item.count).sort((a, b) => b - a)[Math.min(days.length - 1, Math.floor(days.length * 0.045))] || Infinity;
    const place = (i: number) => (i + 0.5) / days.length;
    const roll = (i: number) => { const v = Math.sin(i * 127.1) * 43758.5453; return v - Math.floor(v); };
    let [w, h, frame, visible, ticks, speed] = [0, 0, 0, false, 0, 0];
    let x = place(now.current.at);
    let colors: string[] = [];
    let grown = still ? 1 : 0;
    const ground = (u: number) => h - 20 - Math.sin(u * 3.1 + 0.4) * 13 - Math.sin(u * 7.4) * 5;

    function paint(ms: number) {
      const t = still ? 0 : ms / 1000;
      if (ticks++ % 40 === 0) { const s = getComputedStyle(el); colors = ["--_dry", "--_grass", "--_deep", "--_bloom1", "--_bloom2", "--_bloom3", "--_heart", "--_hill"].map((name) => s.getPropertyValue(name)); }
      const goal = place(now.current.at);
      const before = x;
      x = still ? goal : x + (goal - x) * 0.085;
      speed += ((x - before) * w - speed) * 0.2;
      if (visible) grown += (1 - grown) * 0.022;
      pen!.clearRect(0, 0, w, h);
      pen!.fillStyle = colors[7];
      pen!.beginPath();
      pen!.moveTo(0, h);
      for (let u = 0; u <= 1.001; u += 0.02) pen!.lineTo(u * w, ground(u) + 2);
      pen!.lineTo(w, h);
      pen!.fill();
      const thick = Math.max(1.6, Math.min(4.5, (w / days.length) * 1.250));
      const flowers: [number, number, number, number][] = [];
      days.forEach((item, i) => {
        const u = place(i);
        const share = Math.sqrt(item.count / top);
        const wave = Math.max(0, Math.min(1, grown * 1.7 - u * 0.7));
        const tall = (item.count ? 22 + share * (h * 0.64) : 6 + roll(i) * 9) * wave;
        const away = (u - x) * w;
        const near = Math.exp(-(away * away) / 1500);
        const wind = Math.sin(t * 1.5 - u * 9) * 0.1 + Math.sin(t * 3.1 + i) * 0.025 + (roll(i + 9) - 0.5) * 0.22;
        const bend = wind + (away < 0 ? -1 : 1) * near * 0.62 * (i === now.current.at ? 0 : 1) + speed * 0.012 * near;
        const [bx, by] = [u * w, ground(u) + 4];
        const [tx, ty] = [bx + Math.sin(bend) * tall, by - Math.cos(bend) * tall];
        const [mx, my] = [bx + Math.sin(bend * 0.35) * tall * 0.55, by - tall * 0.6];
        pen!.fillStyle = !item.count ? colors[0] : i === now.current.at || share > 0.55 ? colors[2] : colors[1];
        pen!.beginPath();
        pen!.moveTo(bx - thick / 2, by);
        pen!.quadraticCurveTo(mx - thick / 2, my, tx, ty);
        pen!.quadraticCurveTo(mx + thick / 2, my, bx + thick / 2, by);
        pen!.fill();
        if (item.count >= bloom && wave > 0.9) flowers.push([tx, ty, bend, i]);
      });
      for (const [fx, fy, turn, i] of flowers) {
        const r = (3.4 + Math.sqrt(days[i].count / top) * 5.5) * Math.min(1, (grown - 0.8) * 6);
        if (r <= 0) continue;
        pen!.fillStyle = colors[3 + (i % 3)];
        for (let k = 0; k < 5; k++) { const a = turn + (k / 5) * Math.PI * 2; pen!.beginPath(); pen!.ellipse(fx + Math.cos(a) * r * 0.72, fy + Math.sin(a) * r * 0.72, r * 0.72, r * 0.5, a, 0, Math.PI * 2); pen!.fill(); }
        pen!.fillStyle = colors[6];
        pen!.beginPath();
        pen!.arc(fx, fy, r * 0.42, 0, Math.PI * 2);
        pen!.fill();
      }
      const hop = still ? 0 : Math.abs(Math.sin(ms / 85)) * Math.min(9, Math.abs(speed) * 2.2);
      guide.current!.style.transform = `translate(${x * w}px, ${ground(x) + 9 - hop}px) rotate(${still ? 0 : Math.max(-9, Math.min(9, speed * 1.4))}deg)`;
      frame = visible && !still ? requestAnimationFrame(paint) : 0;
    }
    const sized = new ResizeObserver(() => {
      [w, h] = [el.clientWidth, el.clientHeight];
      const dpr = Math.min(2, devicePixelRatio || 1);
      [paper.width, paper.height] = [w * dpr, h * dpr];
      pen.setTransform(dpr, 0, 0, dpr, 0, 0);
      ticks = 0;
      if (!frame) paint(performance.now());
    });
    sized.observe(el);
    const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible && !frame) frame = requestAnimationFrame(paint); }, { threshold: 0.2 });
    seen.observe(el);
    now.current.wake = () => { if (still) { ticks = 0; paint(0); } };
    return () => { visible = false; cancelAnimationFrame(frame); sized.disconnect(); seen.disconnect(); };
  }, [days, top]);

  function point(event: PointerEvent) {
    const box = root.current!.getBoundingClientRect();
    setAt(Math.max(0, Math.min(days.length - 1, Math.floor(((event.clientX - box.left) / box.width) * days.length))));
  }
  function onKeyDown(event: KeyboardEvent) {
    const next = { ArrowRight: at + 1, ArrowUp: at + 1, ArrowLeft: at - 1, ArrowDown: at - 1, PageUp: at + 30, PageDown: at - 30, Home: 0, End: days.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setAt(Math.max(0, Math.min(days.length - 1, next)));
  }
  const side = at / days.length;
  return (
    <>
      <style href="bora-year-meadow" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-meadow ${className}` : "bora-meadow"}>
        <div ref={root} className="bora-meadow__field" role="slider" tabIndex={0} aria-label={label} aria-valuemin={0} aria-valuemax={days.length - 1} aria-valuenow={at} aria-valuetext={`${when}: ${said}`} onPointerMove={point} onPointerDown={point} onKeyDown={onKeyDown}>
          <canvas ref={canvas} aria-hidden="true" />
          <div ref={guide} className="bora-meadow__guide" data-side={side < 0.16 ? "start" : side > 0.84 ? "end" : undefined} aria-hidden="true">
            <p><b>{said}</b><span>{when}</span></p>
            <AgentMark {...walker} size={46} label={null} />
          </div>
        </div>
        <ol aria-hidden="true">{months.map((item) => <li key={item.i} style={{ left: `${(item.i / days.length) * 100}%` }}>{item.name}</li>)}</ol>
      </div>
    </>
  );
}

const css = `
.bora-meadow {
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
:where(.dark, [data-theme="dark"]) .bora-meadow {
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
.bora-meadow { --_dry: #b9cfae; --_grass: #6fae6a; --_deep: #2f7d5b; --_hill: #dcebd3; --_bloom1: #ff7a59; --_bloom2: #dd5f9c; --_bloom3: #7c5fd3; --_heart: #ffcf5c; width: 100%; min-width: 0; color: var(--_ink); font-size: 13px; line-height: 18px; text-align: start; }
:where(.dark, [data-theme="dark"]) .bora-meadow { --_dry: #35513f; --_grass: #4f8f63; --_deep: #7fd19a; --_hill: #1b2b23; }
.bora-meadow__field { position: relative; height: 300px; border-radius: 26px 10px 26px 10px; cursor: crosshair; touch-action: pan-y; user-select: none; }
.bora-meadow__field:focus-visible { outline: 2px solid var(--_focus); outline-offset: 4px; }
.bora-meadow__field > canvas { position: absolute; inset: 0; width: 100%; height: 100%; border-radius: inherit; }
.bora-meadow__guide { position: absolute; top: 0; left: 0; width: 0; height: 0; pointer-events: none; }
.bora-meadow__guide > .bora-mark { position: absolute; bottom: 0; left: -23px; }
.bora-meadow__guide > p { position: absolute; bottom: 58px; left: 0; display: grid; width: max-content; margin: 0; padding: 9px 14px 10px; border-radius: 18px 18px 18px 6px; background: var(--_surface); box-shadow: var(--_shadow-float); translate: -50%; }
.bora-meadow__guide[data-side="start"] > p { translate: -18px; }
.bora-meadow__guide[data-side="end"] > p { border-radius: 18px 18px 6px 18px; translate: calc(-100% + 18px); }
.bora-meadow__guide b { font-size: 15px; font-weight: 550; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
.bora-meadow__guide p > span { color: var(--_muted); }
.bora-meadow > ol { position: relative; height: 18px; margin: 10px 0 0; padding: 0; overflow: hidden; color: var(--_muted); list-style: none; }
.bora-meadow > ol > li { position: absolute; margin: 0; }
@media (max-width: 640px) { .bora-meadow__field { height: 250px; } .bora-meadow > ol > li:nth-child(even) { display: none; } }
`;
