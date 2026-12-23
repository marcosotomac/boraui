"use client";

import { useId, useRef, useState, type CSSProperties } from "react";

export type DepthInputProps = {
  /** From the quickest to the most careful. Three or four work best. */
  depths: { id: string; name: string; hint: string }[];
  /** The depth in use. */
  value: string;
  onChange: (id: string) => void;
  /** Return a promise: if it rejects, the text comes back. */
  onSend: (message: { text: string; depth: string }) => void | Promise<void>;
  /** The answer is on its way, so sending waits. */
  busy?: boolean;
  placeholder?: string;
  /** Accessible name of the field. */
  label?: string;
  className?: string;
};

/** A question, and how deep the agent should go for the answer. The line sinks with it. */
export function DepthInput({ depths, value, onChange, onSend, busy = false, placeholder = "What do you want to know?", label = "Message", className }: DepthInputProps) {
  const id = useId();
  const [text, setText] = useState("");
  const [failed, setFailed] = useState(false);
  const field = useRef<HTMLTextAreaElement>(null);
  const index = Math.max(0, depths.findIndex((depth) => depth.id === value));
  const deep = depths.length > 1 ? index / (depths.length - 1) : 0;

  async function send() {
    const draft = text.trim();
    if (!draft || busy) return;
    setText("");
    setFailed(false);
    field.current?.focus();
    try {
      await onSend({ text: draft, depth: value });
    } catch {
      setText((now) => now || draft);
      setFailed(true);
    }
  }

  return (
    <>
      <style href="bora-depth-input" precedence="default">
        {css}
      </style>
      <form className={className ? `bora-depth ${className}` : "bora-depth"} style={{ "--deep": deep } as CSSProperties} onSubmit={(event) => { event.preventDefault(); send(); }}>
        <div className="bora-depth__paper">
          <textarea ref={field} rows={1} value={text} placeholder={placeholder} aria-label={label} onChange={(event) => setText(event.target.value)} onKeyDown={(event) => {
            if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
            event.preventDefault();
            send();
          }} />
          <button type="submit" aria-label="Send" disabled={busy || !text.trim()}>
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.500" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 13.200C6.600 9.900 9.400 6.600 8 2.800M3.600 7.200C6.200 6.600 7.600 5.300 8 2.800c.4 2.500 1.800 3.800 4.400 4.400" /></svg>
          </button>
        </div>
        {failed && <p role="alert">It wasn’t sent. Your text is still here.</p>}
        <fieldset>
          <legend>How deep to go</legend>
          <span className="bora-depth__water" aria-hidden="true"><svg viewBox="0 0 80 10" preserveAspectRatio="none"><path d="M0 5q10-6 20 0t20 0 20 0 20 0v6H0Z" /></svg></span>
          <span className="bora-depth__line" aria-hidden="true"><i /></span>
          <div className="bora-depth__names">
            {depths.map((depth) => (
              <label key={depth.id}><input type="radio" name={id} value={depth.id} checked={depth.id === value} onChange={() => onChange(depth.id)} />{depth.name}</label>
            ))}
          </div>
          <span className="bora-depth__hint" role="status" key={value}>{depths[index]?.hint}</span>
        </fieldset>
      </form>
    </>
  );
}

const css = `
.bora-depth {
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
:where(.dark, [data-theme="dark"]) .bora-depth {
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
.bora-depth { --deep: 0; position: relative; isolation: isolate; box-sizing: border-box; width: 100%; overflow: hidden; border-radius: 30px 11px 30px 11px; color: #fff; box-shadow: var(--_shadow-float); font-size: 14px; line-height: 22px; }
.bora-depth::before { content: ""; position: absolute; inset: 40px 0 0; z-index: -1; background: #17324d; }
.bora-depth__paper { position: relative; z-index: 1; display: flex; align-items: end; gap: 6px; padding: 10px; border-radius: inherit; background: var(--_surface); color: var(--_ink); box-shadow: 0 10px 22px -12px rgb(0 0 0 / 0.5); }
.bora-depth__paper:has(textarea:focus-visible) { box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--_focus) 55%, transparent), 0 10px 22px -12px rgb(0 0 0 / 0.5); }
.bora-depth textarea { flex: 1; min-width: 0; min-height: 64px; max-height: 190px; box-sizing: border-box; margin: 0; padding: 8px 10px; border: 0; outline: 0; background: none; color: inherit; font: inherit; resize: none; field-sizing: content; }
.bora-depth textarea::placeholder { color: var(--_muted); opacity: 1; }
.bora-depth button { display: grid; flex: none; place-items: center; width: 38px; height: 38px; margin: 0; padding: 0; border: 0; border-radius: 17px 6px 17px 6px; background: var(--_primary); color: var(--_on-primary); cursor: pointer; transition: opacity 200ms, scale 300ms var(--_ease); }
.bora-depth button:disabled { opacity: 0.32; cursor: default; }
.bora-depth button:not(:disabled):active { scale: 0.92; }
.bora-depth button svg { width: 18px; }
.bora-depth button:focus-visible { outline: 2px solid var(--_focus); outline-offset: 2px; }
.bora-depth p { margin: 12px 20px 0; color: #ffb4a8; font-size: 13px; }
.bora-depth fieldset { position: relative; display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: end; gap: 14px; height: calc(52px + var(--deep) * 46px); box-sizing: border-box; min-width: 0; margin: 0; padding: 0 20px 14px; border: 0; transition: height 760ms var(--_ease); }
.bora-depth legend, .bora-depth input { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.bora-depth__water { position: absolute; right: 0; bottom: 0; left: 0; height: calc(var(--deep) * 100%); background: #0e2338; transition: height 900ms var(--_ease); }
.bora-depth__water svg { position: absolute; bottom: calc(100% - 1px); left: 0; width: calc(100% + 80px); height: 7px; fill: #0e2338; opacity: calc(var(--deep) * 4); animation: bora-depth-water 5s linear infinite; }
.bora-depth__line { position: absolute; top: 0; left: 27px; width: 1.5px; height: calc(20px + var(--deep) * 46px); background: #8fb4d6; transition: height 760ms cubic-bezier(0.3, 1.3, 0.4, 1); }
.bora-depth__line i { position: absolute; top: 100%; left: 50%; width: 13px; height: 13px; border-radius: 8px 3px 8px 3px; background: #f0b04f; translate: -50% -2px; transform-origin: 50% 0; animation: bora-depth-sway 3.600s ease-in-out infinite; }
.bora-depth__names { position: relative; display: flex; gap: 2px; margin-inline-start: 26px; }
.bora-depth label { position: relative; padding: 3px 10px; border-radius: 13px 5px 13px 5px; color: #c4d6e8; font-size: 13px; font-weight: 500; cursor: pointer; transition: background-color 260ms, color 260ms; }
.bora-depth label:has(:checked) { background: rgb(255 255 255 / 0.15); color: #fff; }
.bora-depth label:has(:focus-visible) { outline: 2px solid #fff; outline-offset: 1px; }
.bora-depth__hint { position: relative; grid-column: 2 / -1; padding-bottom: 3px; color: #c4d6e8; font-size: 12.5px; text-align: end; animation: bora-depth-hint 420ms var(--_ease); }
@media (hover: hover) { .bora-depth label:hover { color: #fff; } }
@media (max-width: 460px) { .bora-depth fieldset { grid-template-columns: minmax(0, 1fr); gap: 2px; height: calc(80px + var(--deep) * 40px); } .bora-depth__names { margin-inline-start: 18px; } .bora-depth__hint { grid-column: 1; margin-inline-start: 28px; text-align: start; } }
@media (pointer: coarse) { .bora-depth textarea { font-size: 16px; } .bora-depth button { width: 42px; height: 42px; } .bora-depth label { padding-block: 8px; } }
@keyframes bora-depth-water { to { transform: translateX(-80px); } }
@keyframes bora-depth-sway { 0%, 100% { transform: rotate(-9deg); } 50% { transform: rotate(9deg); } }
@keyframes bora-depth-hint { from { opacity: 0; transform: translateY(6px); } }
@media (prefers-reduced-motion: reduce) { .bora-depth * { animation: none !important; transition: none !important; } }
`;
