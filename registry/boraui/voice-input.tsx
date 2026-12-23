"use client";

import { useEffect, useRef, useState } from "react";

export type VoiceInputProps = {
  /** Return a promise: if it rejects, the text comes back. */
  onSend: (text: string) => void | Promise<void>;
  /** Start listening with your own speech to text. Call heard with all the words so far and level with the volume from 0 to 1. Return a function that stops. */
  onListen: (heard: (text: string) => void, level: (volume: number) => void) => () => void;
  /** The answer is on its way, so sending waits. */
  busy?: boolean;
  placeholder?: string;
  /** Accessible name of the field. */
  label?: string;
  className?: string;
};

const BARS = 34;

/** Type, or press the microphone and see your voice become words. */
export function VoiceInput({ onSend, onListen, busy = false, placeholder = "Ask, or say it", label = "Message", className }: VoiceInputProps) {
  const [text, setText] = useState("");
  const [listening, setListening] = useState(false);
  const [failed, setFailed] = useState(false);
  const field = useRef<HTMLTextAreaElement>(null);
  const waves = useRef<HTMLSpanElement>(null);
  const stop = useRef<(() => void) | null>(null);
  useEffect(() => () => stop.current?.(), []);

  function listen() {
    const before = text.trim();
    const levels: number[] = Array(BARS).fill(0);
    let on = true;
    setListening(true);
    const end = onListen(
      (words) => on && setText([before, words].filter(Boolean).join(" ")),
      (volume) => {
        if (!on) return;
        levels.push(Math.min(1, Math.max(0, volume)));
        levels.shift();
        levels.forEach((level, index) => (waves.current?.children[index] as HTMLElement | undefined)?.style.setProperty("--level", level.toFixed(2)));
      },
    );
    stop.current = () => { on = false; end(); stop.current = null; };
  }
  function finish() {
    stop.current?.();
    setListening(false);
    requestAnimationFrame(() => field.current?.focus());
  }
  async function send() {
    const draft = text.trim();
    if (!draft || busy) return;
    if (listening) finish();
    setText("");
    setFailed(false);
    try {
      await onSend(draft);
    } catch {
      setText((now) => now || draft);
      setFailed(true);
    }
  }

  return (
    <>
      <style href="bora-voice-input" precedence="default">
        {css}
      </style>
      <form className={className ? `bora-voice-input ${className}` : "bora-voice-input"} data-listening={listening || undefined} onSubmit={(event) => { event.preventDefault(); send(); }}>
        <textarea ref={field} rows={1} value={text} readOnly={listening} placeholder={listening ? "Listening" : placeholder} aria-label={label} onChange={(event) => setText(event.target.value)} onKeyDown={(event) => {
          if (event.key === "Escape" && listening) finish();
          if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
          event.preventDefault();
          send();
        }} />
        <div className="bora-voice-input__bar">
          <button type="button" className="bora-voice-input__mic" aria-label={listening ? "Stop listening" : "Speak"} aria-pressed={listening} onClick={listening ? finish : listen}>
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.600" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {listening ? <path d="M8.500 5H14a1.500 1.500 0 0 1 1.500 1.500V11a4.500 4.500 0 0 1-4.500 4.500H6A1.500 1.500 0 0 1 4.500 14V9a4 4 0 0 1 4-4Z" fill="currentColor" /> : <path d="M10 2.500c2 0 3 1.300 3 3.200V9c0 2-1.200 3.200-3 3.200S7 11 7 9V5.700c0-1.900 1-3.200 3-3.200ZM4.300 9.200c.200 3.600 2.500 5.600 5.700 5.600s5.500-2 5.700-5.600M10 15v2.700" />}
            </svg>
          </button>
          <span ref={waves} className="bora-voice-input__waves" aria-hidden="true">{Array.from({ length: BARS }, (_, index) => <i key={index} />)}</span>
          <button type="submit" className="bora-voice-input__send" aria-label="Send" disabled={busy || !text.trim()}>
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.500" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 13.200C6.600 9.900 9.400 6.600 8 2.800M3.600 7.200C6.200 6.600 7.600 5.300 8 2.800c.4 2.500 1.800 3.800 4.400 4.400" /></svg>
          </button>
        </div>
        <span className="bora-voice-input__sr" role="status">{listening ? "Listening" : ""}</span>
        {failed && <p role="alert">It wasn’t sent. Your text is still here.</p>}
      </form>
    </>
  );
}

const css = `
.bora-voice-input {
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
:where(.dark, [data-theme="dark"]) .bora-voice-input {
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
.bora-voice-input { --_voice: #1f4a45; position: relative; isolation: isolate; box-sizing: border-box; width: 100%; padding: 18px 10px 10px; overflow: hidden; border-radius: 30px 11px 30px 11px; background: var(--_surface); color: var(--_ink); box-shadow: var(--_shadow-float); font-size: 14.5px; line-height: 23px; transition: color 420ms; }
/* The color comes out of the microphone and covers the paper */
.bora-voice-input::before { content: ""; position: absolute; inset: 0; z-index: -1; background: var(--_voice); clip-path: circle(0 at 29px calc(100% - 29px)); transition: clip-path 760ms var(--_ease); }
.bora-voice-input[data-listening] { color: #fff; }
.bora-voice-input[data-listening]::before { clip-path: circle(150% at 29px calc(100% - 29px)); }
.bora-voice-input textarea { display: block; box-sizing: border-box; width: 100%; min-height: 50px; max-height: 190px; margin: 0; padding: 0 10px 12px; border: 0; outline: 0; background: none; color: inherit; font: inherit; resize: none; field-sizing: content; }
.bora-voice-input textarea::placeholder { color: var(--_muted); opacity: 1; transition: color 300ms; }
.bora-voice-input[data-listening] textarea::placeholder { color: #cfe3df; }
.bora-voice-input:has(textarea:focus-visible) { outline: 2px solid color-mix(in srgb, var(--_focus) 55%, transparent); outline-offset: 2px; }
.bora-voice-input p { margin: 10px 10px 4px; color: var(--_danger); font-size: 13px; }
.bora-voice-input__bar { display: flex; align-items: center; gap: 12px; }
.bora-voice-input button { display: grid; flex: none; place-items: center; width: 38px; height: 38px; margin: 0; padding: 0; border: 0; border-radius: 17px 6px 17px 6px; cursor: pointer; transition: background-color 300ms, color 300ms, opacity 200ms, scale 300ms var(--_ease); }
.bora-voice-input button:active { scale: 0.92; }
.bora-voice-input button svg { width: 19px; }
.bora-voice-input button:focus-visible { outline: 2px solid var(--_focus); outline-offset: 2px; }
.bora-voice-input[data-listening] button:focus-visible { outline-color: #fff; }
.bora-voice-input__mic { background: var(--_subtle); color: var(--_ink); }
.bora-voice-input__send { background: var(--_primary); color: var(--_on-primary); }
.bora-voice-input__send:disabled { opacity: 0.32; cursor: default; }
.bora-voice-input[data-listening] .bora-voice-input__mic, .bora-voice-input[data-listening] .bora-voice-input__send { background: #fff; color: var(--_voice); }
.bora-voice-input__waves { display: flex; flex: 1; align-items: center; justify-content: space-between; min-width: 0; height: 34px; overflow: hidden; opacity: 0; transition: opacity 360ms 160ms; }
.bora-voice-input[data-listening] .bora-voice-input__waves { opacity: 1; }
.bora-voice-input__waves i { --level: 0; flex: none; width: 3px; height: calc(3px + var(--level) * 28px); border-radius: 3px 1px 3px 1px; background: #a9d6cd; transition: height 130ms linear; }
.bora-voice-input__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@media (pointer: coarse) { .bora-voice-input textarea { font-size: 16px; } .bora-voice-input button { width: 44px; height: 44px; } }
@media (max-width: 420px) { .bora-voice-input__waves i:nth-child(3n) { display: none; } }
@media (prefers-reduced-motion: reduce) { .bora-voice-input, .bora-voice-input *, .bora-voice-input::before { transition: none !important; } }
`;
