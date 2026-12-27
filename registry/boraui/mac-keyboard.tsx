"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { feel } from "./touch-feel";
import { playSound, renderSound } from "./ui-sound";

export type MacKeyboardProps = {
  /** Called with every key, like "a", "A", "Enter" or "Backspace". */
  onKey?: (key: string) => void;
  /** The keys also go down with the real keyboard. */
  live?: boolean;
  /** Every key sounds a little different. */
  sound?: boolean;
  finish?: "midnight" | "silver";
  /** Light under the keys. It wakes up around the one you press. */
  backlit?: boolean;
  className?: string;
};

type Key = { code: string; w?: number; main: ReactNode; top?: ReactNode; key?: string; up?: string; at?: "start" | "end"; letter?: boolean };

const draw = (d: string) => <svg viewBox="0 0 16 16" aria-hidden="true"><path d={d} /></svg>;
const sun = (r: number, ray: number) => `M${8 - r} 8a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0M8 ${3.6 - ray}v${ray}M8 12.4v${ray}M${3.6 - ray} 8h${ray}M12.4 8h${ray}M4.9 4.9l${-ray * 0.7} ${-ray * 0.7}M11.1 11.1l${ray * 0.7} ${ray * 0.7}M11.1 4.9l${ray * 0.7} ${-ray * 0.7}M4.9 11.1l${-ray * 0.7} ${ray * 0.7}`;
const speaker = "M2 6.3v3.4h2.2L7.3 12.4V3.6L4.2 6.3Z";
const tops = [
  sun(2, 0.6), sun(2.4, 1.8), "M2 3h5v4H2ZM9 3h5v3H9ZM2 9h5v4H2ZM9 8h5v5H9Z", "M3 7a4 4 0 1 0 8 0a4 4 0 1 0-8 0M10 10l3.5 3.5", "M6 4.5a2 2 0 0 1 4 0V8a2 2 0 0 1-4 0ZM4 7.5a4 4 0 0 0 8 0M8 11.5V14", "M12.8 9.6A5.4 5.4 0 0 1 6.4 3.2A5.4 5.4 0 1 0 12.8 9.6Z",
  "M8 4v8L2.5 8ZM14 4v8L8.5 8Z", "M2.5 4v8L8 8ZM10.5 4v8M13.5 4v8", "M8 4v8l5.5-4ZM2 4v8l5.5-4Z", speaker, `${speaker}M9.8 6.2a2.6 2.6 0 0 1 0 3.6`, `${speaker}M9.8 6.2a2.6 2.6 0 0 1 0 3.6M11.8 4.2a5.4 5.4 0 0 1 0 7.6`,
];
const letters = (text: string): Key[] => [...text].map((one) => ({ code: `Key${one}`, main: one, key: one.toLowerCase(), up: one, letter: true }));
const pair = (code: string, main: string, up: string): Key => ({ code, main, top: up, key: main, up });
const side = (code: string, main: string, top: string, w: number, at: "start" | "end"): Key => ({ code, main, top, w, at });

const rows: Key[][] = [
  [{ code: "Escape", main: "esc", w: 1.5, at: "start", key: "Escape" }, ...tops.map((d, i): Key => ({ code: `F${i + 1}`, main: `F${i + 1}`, top: draw(d) })), { code: "Power", main: <i /> }],
  [pair("Backquote", "`", "~"), ...[..."1234567890"].map((n, i) => pair(`Digit${n}`, n, "!@#$%^&*()"[i])), pair("Minus", "-", "_"), pair("Equal", "=", "+"), { code: "Backspace", main: "delete", w: 1.5, at: "end", key: "Backspace" }],
  [{ code: "Tab", main: "tab", w: 1.5, at: "start", key: "Tab" }, ...letters("QWERTYUIOP"), pair("BracketLeft", "[", "{"), pair("BracketRight", "]", "}"), pair("Backslash", "\\", "|")],
  [{ code: "CapsLock", main: "caps lock", w: 1.75, at: "start" }, ...letters("ASDFGHJKL"), pair("Semicolon", ";", ":"), pair("Quote", "'", "\""), { code: "Enter", main: "return", w: 1.75, at: "end", key: "Enter", letter: true }],
  [{ code: "ShiftLeft", main: "shift", w: 2.25, at: "start" }, ...letters("ZXCVBNM"), pair("Comma", ",", "<"), pair("Period", ".", ">"), pair("Slash", "/", "?"), { code: "ShiftRight", main: "shift", w: 2.25, at: "end" }],
  [{ code: "Fn", main: "fn", at: "start" }, side("ControlLeft", "control", "⌃", 1, "end"), side("AltLeft", "option", "⌥", 1, "end"), side("MetaLeft", "command", "⌘", 1.25, "end"), { code: "Space", main: "", w: 5, key: " ", letter: true }, side("MetaRight", "command", "⌘", 1.25, "start"), side("AltRight", "option", "⌥", 1, "start")],
];
const arrows: [string, string][] = [["ArrowUp", "M8 6 11 10H5Z"], ["ArrowLeft", "M6 8l4-3v6Z"], ["ArrowDown", "M8 10 5 6h6Z"], ["ArrowRight", "M10 8 6 5v6Z"]];

/** The wide keys sound a little lower. */
const wide = new Set(["Backspace", "Tab", "CapsLock", "ShiftLeft", "ShiftRight"]);
/** Where each key is, from the left (-1) to the right (1), to hear it from there. */
const places = new Map(rows.flatMap((row, i) => {
  const wide = row.reduce((sum, one) => sum + (one.w ?? 1), 0) + (i === 5 ? 3 : 0);
  let at = 0;
  return row.map((one) => { const w = one.w ?? 1; at += w; return [one.code, ((at - w / 2) / wide) * 2 - 1] as const; });
}));

/** The keyboard of a laptop, key by key. It goes down with yours, lights up under your fingers and sounds like one. */
export function MacKeyboard({ onKey, live = true, sound = true, finish = "midnight", backlit = true, className }: MacKeyboardProps) {
  const [down, setDown] = useState<string[]>([]);
  const [caps, setCaps] = useState(false);
  const [shift, setShift] = useState(false);
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  // Each key has its own voice, and no finger falls twice the same way
  const knock = (code: string, up = false) => {
    if (!sound) return;
    const big = code === "Space" || code === "Enter", own = big ? 1 : wide.has(code) ? 0.9 : 0.96 + ((code.charCodeAt(code.length - 1) * 7) % 13) / 130;
    void playSound(up ? "key-up" : code === "Space" ? "key-space" : code === "Enter" ? "key-return" : "key-down", {
      volume: (up ? 0.17 : 0.5) * (0.86 + Math.random() * 0.28),
      pitch: own * (up && big ? 0.84 : 1) * (0.985 + Math.random() * 0.03),
      side: (places.get(code) ?? 0.8) * 0.4,
    });
  };
  const heard = useRef(new Set<string>());
  const hit = (code: string) => { heard.current.add(code); knock(code); };
  const free = (code: string) => { if (heard.current.delete(code)) knock(code, true); };
  const sink = (code: string) => { clearTimeout(timers.current[code]); setDown((all) => (all.includes(code) ? all : [...all, code])); };
  // A quick press still goes all the way down
  const rise = (code: string) => { clearTimeout(timers.current[code]); timers.current[code] = setTimeout(() => setDown((all) => all.filter((one) => one !== code)), 70); };

  useEffect(() => {
    const all = timers.current;
    if (sound) for (const name of ["key-down", "key-up", "key-space", "key-return"] as const) void renderSound(name);
    return () => Object.values(all).forEach(clearTimeout);
  }, [sound]);
  const latest = useRef({ hit, free });
  useEffect(() => { latest.current = { hit, free }; });
  useEffect(() => {
    if (!live) return;
    const press = (event: KeyboardEvent) => {
      setCaps(event.getModifierState("CapsLock"));
      // Caps Lock only says when it turns on or off, so it can't stay down
      sink(event.code);
      if (event.code === "CapsLock") rise(event.code);
      const typing = (event.target as Element | null)?.closest?.("input, textarea, [contenteditable]");
      if (typing && !event.repeat && !event.metaKey && !event.ctrlKey) latest.current.hit(event.code);
    };
    const lift = (event: KeyboardEvent) => { rise(event.code); latest.current.free(event.code); if (event.key === "Meta") setDown([]); };
    const silent = heard.current;
    const clear = () => { setDown([]); silent.clear(); };
    addEventListener("keydown", press);
    addEventListener("keyup", lift);
    addEventListener("blur", clear);
    return () => { removeEventListener("keydown", press); removeEventListener("keyup", lift); removeEventListener("blur", clear); };
  }, [live]);

  function touch(one: Key) {
    sink(one.code);
    hit(one.code);
    feel("key");
    if (one.code === "CapsLock") setCaps(!caps);
    else if (one.code.startsWith("Shift")) setShift(!shift);
    else if (one.key) { onKey?.(one.up && (shift || (caps && one.letter)) ? one.up : one.key); setShift(false); }
  }
  const cap = (one: Key) => (
    <button key={one.code} type="button" tabIndex={-1} data-letter={one.letter || undefined} data-at={one.at} data-code={one.code} data-two={one.top ? "" : undefined}
      data-down={down.includes(one.code) || (shift && one.code.startsWith("Shift")) || undefined} data-lit={(one.code === "CapsLock" && caps) || undefined} style={{ "--w": one.w ?? 1 } as CSSProperties}
      onPointerDown={(event) => { event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); touch(one); }} onPointerUp={() => { rise(one.code); free(one.code); }} onPointerCancel={() => { rise(one.code); free(one.code); }}>
      {one.top && <span>{one.top}</span>}<span>{one.main}</span>
    </button>
  );

  return (
    <>
      <style href="bora-mac-keyboard" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-keys ${className}` : "bora-keys"} data-finish={finish} data-backlit={backlit || undefined} aria-hidden="true">
        <div>
          {rows.map((row, i) => (
            <div key={i} data-row={i}>
              {row.map(cap)}
              {i === 5 && <div className="bora-keys__arrows">{arrows.map(([code, d]) => cap({ code, key: code, main: draw(d) }))}</div>}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

const css = `
.bora-keys { --deck: linear-gradient(168deg, #3a3e46, #2a2d34 40%, #24272d); --rim: rgb(255 255 255 / 0.16); --cap: #17181a; --cap-top: #202124; --ink: #e9ebee; --glow: 236 240 255; container-type: inline-size; box-sizing: border-box; width: 100%; user-select: none; -webkit-user-select: none; font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif; }
.bora-keys[data-finish="silver"] { --deck: linear-gradient(168deg, #eceded, #d6d7d9 45%, #c6c7ca); --rim: rgb(255 255 255 / 0.9); }
.bora-keys > div { --u: calc((100cqw - 2.4cqw) / 14.5); --gap: calc(var(--u) * 0.095); display: grid; gap: var(--gap); padding: 1.2cqw; border-radius: calc(var(--u) * 0.42); background: var(--deck); box-shadow: inset 0 1px 0 var(--rim), inset 0 0 0 1px rgb(255 255 255 / 0.05), 0 1px 2px rgb(0 0 0 / 0.4), 0 34px 60px -30px rgb(0 0 0 / 0.65); }
.bora-keys > div > div { display: flex; gap: var(--gap); height: calc(var(--u) * 0.94); }
.bora-keys > div > [data-row="0"] { height: calc(var(--u) * 0.62); }
.bora-keys button { position: relative; display: flex; flex: var(--w) 1 0; flex-direction: column; align-items: center; justify-content: center; gap: 0.12em; box-sizing: border-box; min-width: 0; margin: 0; padding: 0; border: 0; border-radius: calc(var(--u) * 0.15); background: linear-gradient(var(--cap-top), var(--cap) 70%); box-shadow: 0 0 0 calc(var(--u) * 0.022) #070708, inset 0 1px 0 rgb(255 255 255 / 0.13), inset 0 -1px 1px rgb(0 0 0 / 0.5), 0 calc(var(--u) * 0.045) calc(var(--u) * 0.03) rgb(0 0 0 / 0.62); color: var(--ink); font: inherit; font-size: calc(var(--u) * 0.31); font-weight: 400; line-height: 1; cursor: default; touch-action: manipulation; transition: transform 190ms cubic-bezier(0.3, 1.6, 0.5, 1), box-shadow 420ms, background-color 200ms; }
.bora-keys button > span { display: grid; place-items: center; pointer-events: none; }
.bora-keys[data-backlit] button > span { text-shadow: 0 0 calc(var(--u) * 0.1) rgb(var(--glow) / 0.42); }
.bora-keys button[data-two] { gap: calc(var(--u) * 0.1); font-size: calc(var(--u) * 0.25); }
.bora-keys button[data-at] { align-items: flex-start; justify-content: flex-end; padding: calc(var(--u) * 0.12); font-size: calc(var(--u) * 0.185); white-space: nowrap; }
.bora-keys button[data-at="end"] { align-items: flex-end; }
.bora-keys button[data-at][data-two] { justify-content: space-between; }
.bora-keys button[data-at][data-two] > span:first-child { font-size: calc(var(--u) * 0.24); }
.bora-keys [data-row="0"] > button { gap: calc(var(--u) * 0.04); font-size: calc(var(--u) * 0.125); }
.bora-keys [data-row="0"] > button[data-at] { justify-content: center; font-size: calc(var(--u) * 0.18); }
.bora-keys svg { width: calc(var(--u) * 0.27); height: calc(var(--u) * 0.27); fill: none; stroke: currentColor; stroke-width: 1.2; stroke-linecap: round; stroke-linejoin: round; }
.bora-keys [data-code="F7"] svg, .bora-keys [data-code="F8"] svg, .bora-keys [data-code="F9"] svg, .bora-keys__arrows svg { fill: currentColor; }
.bora-keys [data-code="Power"] { background: #101112; }
.bora-keys [data-code="Power"] i { width: calc(var(--u) * 0.44); height: calc(var(--u) * 0.44); border-radius: 50%; box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.1), inset 0 2px 5px rgb(0 0 0 / 0.8); background: linear-gradient(145deg, #0a0a0b, #232427); }
.bora-keys [data-code="CapsLock"]::before { content: ""; position: absolute; top: calc(var(--u) * 0.15); left: calc(var(--u) * 0.14); width: calc(var(--u) * 0.08); height: calc(var(--u) * 0.08); border-radius: 50%; background: #3a3c40; transition: background-color 160ms, box-shadow 160ms; }
.bora-keys [data-lit]::before { background: #5cf07f; box-shadow: 0 0 calc(var(--u) * 0.12) #5cf07f; }
.bora-keys button:is([data-down], :active) { background-color: var(--cap); box-shadow: 0 0 0 calc(var(--u) * 0.022) #070708, inset 0 1px 0 rgb(255 255 255 / 0.05), inset 0 2px 5px rgb(0 0 0 / 0.55), 0 0 0 rgb(0 0 0 / 0.6); transform: translateY(calc(var(--u) * 0.035)) scale(0.975); transition-duration: 30ms; }
.bora-keys[data-backlit] button:is([data-down], :active) { z-index: 1; box-shadow: 0 0 0 calc(var(--u) * 0.022) #070708, inset 0 2px 5px rgb(0 0 0 / 0.5), 0 0 calc(var(--u) * 0.06) calc(var(--u) * 0.035) rgb(var(--glow) / 0.72), 0 0 calc(var(--u) * 0.5) calc(var(--u) * 0.08) rgb(var(--glow) / 0.26); }
.bora-keys__arrows { display: grid; flex: 3 1 0; grid-template: 1fr 1fr / repeat(3, 1fr); gap: 1px var(--gap); min-width: 0; }
.bora-keys__arrows > button { width: 100%; }
.bora-keys__arrows > button:nth-child(1) { grid-area: 1 / 2; }
.bora-keys__arrows > button:nth-child(2) { grid-area: 2 / 1; }
.bora-keys__arrows > button:nth-child(3) { grid-area: 2 / 2; }
.bora-keys__arrows > button:nth-child(4) { grid-area: 2 / 3; }
.bora-keys__arrows svg { width: calc(var(--u) * 0.24); height: calc(var(--u) * 0.24); stroke: none; }
/* On a phone, only what thumbs can hit */
@container (max-width: 560px) {
  .bora-keys > div { --u: calc(97.6cqw / 10); --gap: 1.2cqw; padding: 2.4cqw 1.6cqw; border-radius: 18px; }
  .bora-keys > div > div { justify-content: center; height: calc(var(--u) * 1.2); }
  .bora-keys > div > :is([data-row="0"], [data-row="1"]), .bora-keys button:not([data-letter]), .bora-keys__arrows { display: none !important; }
  .bora-keys button { flex: 0 1 calc(var(--u) * var(--w)); border-radius: calc(var(--u) * 0.18); font-size: calc(var(--u) * 0.42); }
  .bora-keys button[data-at] { flex-basis: calc(var(--u) * 1.5); font-size: calc(var(--u) * 0.26); }
  .bora-keys [data-row="4"] { padding-inline: calc(var(--u) * 1); }
}
@media (prefers-reduced-motion: reduce) { .bora-keys button { transition: none; } }
`;
