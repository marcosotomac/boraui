"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { feel } from "./touch-feel";
import { playSound } from "./ui-sound";

export type GustFieldProps = {
  label: string;
  type?: "text" | "email" | "search";
  /** They take turns while the field is empty. */
  hints?: string[];
  /** Runs while the words fly. Reject with a reason and they come back. */
  onSend: (value: string) => void | Promise<void>;
  /** Shown once it is done. */
  done?: string;
  sound?: boolean;
  className?: string;
};

type Grain = { x: number; y: number; go: number; a: number; s: number; r: number };

/** Write one line and press Enter: the wind takes it, letter by letter. If something goes wrong, it brings it back. */
export function GustField({ label, type = "text", hints = [], onSend, done = "Got it", sound = true, className }: GustFieldProps) {
  const [value, setValue] = useState("");
  const [state, setState] = useState<"rest" | "flying" | "done">("rest");
  const [wrong, setWrong] = useState("");
  const [hint, setHint] = useState(0);
  const field = useRef<HTMLInputElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const frame = useRef(0);
  const grains = useRef<Grain[]>([]);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  useEffect(() => {
    if (hints.length < 2 || value || state !== "rest") return;
    const next = setInterval(() => setHint((now) => (now + 1) % hints.length), 3200);
    return () => clearInterval(next);
  }, [hints.length, value, state]);

  /** Reads the words off the field, pixel by pixel. */
  function gather() {
    const input = field.current!, paper = canvas.current!, k = Math.min(2, devicePixelRatio || 1), look = getComputedStyle(input);
    const area = paper.getBoundingClientRect(), box = input.getBoundingClientRect();
    paper.width = area.width * k; paper.height = area.height * k;
    const g = paper.getContext("2d", { willReadFrequently: true })!;
    g.scale(k, k);
    g.font = `${look.fontWeight} ${look.fontSize} ${look.fontFamily}`;
    g.letterSpacing = look.letterSpacing === "normal" ? "0px" : look.letterSpacing;
    g.fillStyle = look.color; g.textBaseline = "middle";
    const left = box.left - area.left + parseFloat(look.paddingLeft), middle = box.top - area.top + box.height / 2 + 1, wide = box.width - parseFloat(look.paddingLeft) - parseFloat(look.paddingRight);
    g.save(); g.beginPath(); g.rect(left, 0, wide, area.height); g.clip(); g.fillText(value, left - input.scrollLeft, middle); g.restore();
    const { data, width } = g.getImageData(0, 0, paper.width, paper.height), got: Grain[] = [], step = Math.max(2, Math.round(k * 1.2));
    let right = left;
    for (let y = 0; y < paper.height; y += step) for (let x = 0; x < width; x += step) {
      const a = data[(y * width + x) * 4 + 3];
      if (a > 60) { got.push({ x: x / k, y: y / k, go: 0, a: a / 255, s: (step / k) * (0.8 + Math.random() * 0.5), r: Math.random() }); right = Math.max(right, x / k); }
    }
    // The end of the line leaves first
    for (const one of got) one.go = ((right - one.x) / Math.max(60, right - left)) * 0.5 + one.r * 0.09;
    grains.current = got;
    return look.color;
  }
  function fly(color: string, back: boolean) {
    return new Promise<void>((end) => {
      const paper = canvas.current!, g = paper.getContext("2d")!, k = Math.min(2, devicePixelRatio || 1), long = back ? 800 : 1350, start = performance.now();
      cancelAnimationFrame(frame.current);
      const draw = (now: number) => {
        const run = Math.min(1, (now - start) / long), at = back ? 1 - run : run;
        g.setTransform(k, 0, 0, k, 0, 0);
        g.clearRect(0, 0, paper.width, paper.height);
        g.fillStyle = color;
        for (const one of grains.current) {
          const t = Math.max(0, Math.min(1, (at - one.go) / 0.41));
          if (t >= 1) continue;
          const e = t * t, sway = Math.sin(one.x * 0.03 + t * 5 + one.r * 2.4);
          g.globalAlpha = one.a * (1 - t) ** 1.3;
          const size = one.s * (1 - t * 0.45);
          g.fillRect(one.x + e * (70 + one.r * 150), one.y + e * (sway * 17 - 16 - one.r * 26), size, size);
        }
        g.globalAlpha = 1;
        if (run < 1) frame.current = requestAnimationFrame(draw);
        else { g.clearRect(0, 0, paper.width, paper.height); end(); }
      };
      frame.current = requestAnimationFrame(draw);
    });
  }
  async function send(event: FormEvent) {
    event.preventDefault();
    if (!value.trim() || state === "flying") return;
    setWrong("");
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, color = calm ? "" : gather();
    setState("flying");
    feel("on");
    if (sound) void playSound("sand", { volume: 0.4 });
    const words = value, trip = calm ? Promise.resolve() : fly(color, false);
    try {
      await Promise.all([Promise.resolve(onSend(words.trim())), trip]);
      setValue("");
      setState("done");
      setTimeout(() => setState((now) => (now === "done" ? "rest" : now)), 2600);
    } catch (error) {
      await trip;
      if (!calm) await fly(color, true);
      setState("rest");
      setWrong(error instanceof Error && error.message ? error.message : "It didn’t go through. Try again.");
      feel("wrong");
      requestAnimationFrame(() => field.current?.focus());
    }
  }
  return (
    <>
      <style href="bora-gust-field" precedence="default">
        {css}
      </style>
      <form className={className ? `bora-gust ${className}` : "bora-gust"} data-state={state} onSubmit={send} noValidate={false}>
        <div>
          <input ref={field} type={type} required aria-label={label} aria-invalid={!!wrong || undefined} value={value} readOnly={state === "flying"} autoComplete={type === "email" ? "email" : "off"} onChange={(event) => { setValue(event.target.value); setWrong(""); if (state === "done") setState("rest"); }} />
          {!value && state === "rest" && hints.length > 0 && <span key={hint} className="bora-gust__hint" aria-hidden="true">{hints[hint]}</span>}
          {state === "done" && <span className="bora-gust__done" role="status"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" pathLength="1" /></svg>{done}</span>}
          <canvas ref={canvas} aria-hidden="true" />
          <button type="submit" aria-label="Send" disabled={!value.trim() || state === "flying"}><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" /></svg></button>
        </div>
        {wrong && <p role="alert">{wrong}</p>}
      </form>
    </>
  );
}

const css = `
.bora-gust {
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
:where(.dark, [data-theme="dark"]) .bora-gust {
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
.bora-gust { width: 100%; max-width: 440px; color: var(--_ink); }
.bora-gust > div { position: relative; border-radius: 31px; background: var(--_surface); box-shadow: var(--_shadow); transition: box-shadow 300ms; }
.bora-gust > div:focus-within { box-shadow: 0 0 0 1.5px var(--_line), var(--_shadow-float); }
.bora-gust input { box-sizing: border-box; width: 100%; height: 62px; margin: 0; padding: 0 68px 0 25px; border: 0; border-radius: inherit; outline: 0; background: none; color: inherit; font: inherit; font-size: 1.12rem; letter-spacing: -0.01em; }
.bora-gust[data-state="flying"] input { color: transparent; caret-color: transparent; }
.bora-gust :is(.bora-gust__hint, .bora-gust__done) { position: absolute; top: 0; left: 25px; right: 68px; display: flex; align-items: center; gap: 9px; height: 62px; overflow: hidden; color: var(--_muted); font-size: 1.12rem; letter-spacing: -0.01em; white-space: nowrap; pointer-events: none; animation: bora-gust-hint 620ms var(--_ease); }
.bora-gust .bora-gust__done { color: var(--_ink); }
.bora-gust__done path { fill: none; stroke: var(--_success); stroke-width: 2.6; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1; animation: bora-gust-draw 520ms 120ms var(--_ease) both; }
.bora-gust canvas { position: absolute; top: -50px; left: 0; width: calc(100% + 130px); height: 162px; pointer-events: none; }
@media (max-width: 720px) { .bora-gust canvas { width: 100%; } }
.bora-gust button { position: absolute; top: 9px; right: 9px; display: grid; place-items: center; width: 44px; height: 44px; margin: 0; padding: 0; border: 0; border-radius: 50%; background: var(--_primary); color: var(--_on-primary); cursor: pointer; transition: opacity 260ms, scale 420ms var(--_ease); }
.bora-gust button:disabled { opacity: 0.22; scale: 0.88; cursor: default; }
.bora-gust button:active:not(:disabled) { scale: 0.92; }
.bora-gust button:focus-visible { outline: 2px solid var(--_focus); outline-offset: 2px; }
.bora-gust button path { fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.bora-gust > p { margin: 11px 25px 0; color: var(--_danger); font-size: 0.92rem; }
@keyframes bora-gust-hint { from { opacity: 0; filter: blur(5px); translate: 0 11px; } }
@keyframes bora-gust-draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@media (prefers-reduced-motion: reduce) { .bora-gust * { transition: none !important; animation: none !important; } }
`;
