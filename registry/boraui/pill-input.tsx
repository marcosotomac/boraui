"use client";

import { useRef, useState, type CSSProperties, type ReactNode } from "react";

export type PillInputProps = {
  /** Return a promise: if it rejects, the text comes back. */
  onSend: (text: string) => void | Promise<void>;
  /** The answer is on its way, so sending waits. */
  busy?: boolean;
  /** Before the text, for example a button to attach or an Agent Mark. */
  start?: ReactNode;
  placeholder?: string;
  /** Accessible name of the field. */
  label?: string;
  className?: string;
};

/** A small pill that opens when you write. What you send leaves with the wind. */
export function PillInput({ onSend, busy = false, start, placeholder = "Write a message", label = "Message", className }: PillInputProps) {
  const [text, setText] = useState("");
  const [failed, setFailed] = useState(false);
  const [gone, setGone] = useState<{ id: number; text: string }>();
  const field = useRef<HTMLTextAreaElement>(null);

  async function send() {
    const draft = text.trim();
    if (!draft || busy) return;
    setGone({ id: (gone?.id ?? 0) + 1, text: draft });
    setText("");
    setFailed(false);
    field.current?.focus();
    try {
      await onSend(draft);
    } catch {
      setText((now) => now || draft);
      setFailed(true);
    }
  }

  return (
    <>
      <style href="bora-pill-input" precedence="default">
        {css}
      </style>
      <form className={className ? `bora-pill ${className}` : "bora-pill"} data-full={text ? "" : undefined} data-busy={busy || undefined} onSubmit={(event) => { event.preventDefault(); send(); }}>
        {gone && (
          <div key={gone.id} className="bora-pill__gone" aria-hidden="true">
            <p>{gone.text.slice(0, 120).split(/(\s+)/).map((word, index) => word.trim() ? <span key={index} style={{ "--i": Math.min(index, 24) } as CSSProperties}>{word}</span> : word)}</p>
            <svg viewBox="0 0 400 120" preserveAspectRatio="none">{[0, 1, 2, 3, 4].map((line) => <path key={line} pathLength={1} style={{ animationDelay: `${line * 60}ms` }} d={`M${-10 + line * 8} ${112 - line * 12}C${110 + line * 10} ${120 - line * 16} ${150 + line * 14} ${52 - line * 6} ${250 + line * 8} ${60 - line * 9}S${370 + line * 5} ${28 - line * 5} 412 ${4 - line * 6}`} />)}</svg>
          </div>
        )}
        <div className="bora-pill__box">
          {start && <span className="bora-pill__start">{start}</span>}
          <textarea ref={field} rows={1} value={text} placeholder={placeholder} aria-label={label} onChange={(event) => setText(event.target.value)} onKeyDown={(event) => {
            if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
            event.preventDefault();
            send();
          }} />
          <button type="submit" aria-label="Send" disabled={busy || !text.trim()}>
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.500" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 13.200C6.600 9.900 9.400 6.600 8 2.800M3.600 7.200C6.200 6.600 7.600 5.300 8 2.800c.4 2.500 1.800 3.800 4.400 4.400" /></svg>
          </button>
        </div>
        {failed && <p className="bora-pill__error" role="alert">It wasn’t sent. Your text is still here.</p>}
      </form>
    </>
  );
}

const css = `
.bora-pill {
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
:where(.dark, [data-theme="dark"]) .bora-pill {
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
.bora-pill { position: relative; display: grid; justify-items: center; width: 100%; color: var(--_ink); font-size: 14px; line-height: 22px; }
.bora-pill__box { position: relative; display: flex; align-items: end; gap: 6px; box-sizing: border-box; width: min(270px, 100%); padding: 6px; border-radius: 26px 10px 26px 10px; background: var(--_surface); box-shadow: var(--_shadow-float); transition: width 620ms var(--_ease); }
.bora-pill:is(:focus-within, [data-full]) .bora-pill__box { width: 100%; }
.bora-pill__box:has(textarea:focus-visible) { outline: 2px solid color-mix(in srgb, var(--_focus) 55%, transparent); outline-offset: 2px; }
.bora-pill__start { display: grid; flex: none; place-items: center; min-width: 38px; height: 38px; }
.bora-pill textarea { flex: 1; min-width: 0; max-height: 168px; margin: 0; padding: 8px 6px; border: 0; outline: 0; background: none; color: inherit; font: inherit; resize: none; field-sizing: content; }
.bora-pill textarea:first-child { padding-inline-start: 14px; }
.bora-pill textarea::placeholder { color: var(--_muted); opacity: 1; }
.bora-pill button[type="submit"] { display: grid; flex: none; place-items: center; width: 38px; height: 38px; margin: 0; padding: 0; border: 0; border-radius: 18px 6px 18px 6px; background: var(--_primary); color: var(--_on-primary); cursor: pointer; transition: opacity 200ms, rotate 520ms var(--_ease), scale 300ms var(--_ease); }
.bora-pill button[type="submit"]:disabled { rotate: 90deg; opacity: 0.32; cursor: default; }
.bora-pill button[type="submit"]:not(:disabled):active { scale: 0.92; }
.bora-pill button[type="submit"] svg { width: 18px; }
.bora-pill button:focus-visible { outline: 2px solid var(--_focus); outline-offset: 2px; }
.bora-pill__gone { position: absolute; right: 0; bottom: calc(100% - 14px); left: 0; height: 120px; pointer-events: none; }
.bora-pill__gone p { position: absolute; bottom: 0; left: 16px; right: 60px; margin: 0; }
.bora-pill__gone p span { display: inline-block; animation: bora-pill-fly 1100ms calc(var(--i) * 26ms) cubic-bezier(0.4, 0, 0.3, 1) both; }
.bora-pill__gone svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; fill: none; stroke: var(--_info); stroke-width: 1.5; stroke-linecap: round; }
.bora-pill__gone path { vector-effect: non-scaling-stroke; stroke-dasharray: 0.34 1; animation: bora-pill-wind 1300ms ease-in-out both; }
.bora-pill__error { margin: 9px 0 0; color: var(--_danger); font-size: 13px; }
@media (pointer: coarse) { .bora-pill textarea { font-size: 16px; } .bora-pill button[type="submit"], .bora-pill__start { min-width: 42px; height: 42px; } .bora-pill textarea { padding-block: 10px; } }
@keyframes bora-pill-fly { 0% { opacity: 0; } 12% { opacity: 1; } 100% { opacity: 0; transform: translate(130px, -104px) rotate(-16deg) scale(0.72); filter: blur(2px); } }
@keyframes bora-pill-wind { 0% { stroke-dashoffset: 0.34; opacity: 0; } 25% { opacity: 0.75; } 100% { stroke-dashoffset: -1; opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .bora-pill__gone { display: none; } .bora-pill * { transition: none !important; } }
`;
