"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

export type Mention = { id: string; name: string; description?: string; logo: ReactNode };

export type MentionInputProps = {
  /** The apps, files or agents that @ can call. */
  options: Mention[];
  /** Return a promise: if it rejects, everything comes back. */
  onSend: (message: { text: string; mentions: string[] }) => void | Promise<void>;
  /** The answer is on its way, so sending waits. */
  busy?: boolean;
  placeholder?: string;
  /** Accessible name of the field. */
  label?: string;
  className?: string;
};

/** Write @ and call an app by its name. It drops into the tray and goes with the message. */
export function MentionInput({ options, onSend, busy = false, placeholder = "Write @ to bring an app", label = "Message", className }: MentionInputProps) {
  const id = useId();
  const [text, setText] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [asked, setAsked] = useState<{ word: string; from: number }>();
  const [index, setIndex] = useState(0);
  const [failed, setFailed] = useState(false);
  const field = useRef<HTMLTextAreaElement>(null);
  const found = asked ? options.filter((option) => !picked.includes(option.id) && option.name.toLowerCase().includes(asked.word.toLowerCase())).slice(0, 5) : [];
  const open = found.length > 0;

  /** Looks for an @ right before the caret. */
  function read(value: string, caret: number) {
    const match = /(?:^|\s)@([\p{L}\p{N}-]*)$/u.exec(value.slice(0, caret));
    setAsked(match ? { word: match[1], from: caret - match[1].length - 1 } : undefined);
    setIndex(0);
  }
  function pick(option: Mention) {
    if (!asked) return;
    const rest = text.slice(asked.from + asked.word.length + 1);
    const next = `${text.slice(0, asked.from)}@${option.name}${/^\s/.test(rest) ? "" : " "}${rest}`;
    const caret = asked.from + option.name.length + 2;
    setText(next);
    setPicked([...picked, option.id]);
    setAsked(undefined);
    requestAnimationFrame(() => { field.current?.focus(); field.current?.setSelectionRange(caret, caret); });
  }
  function change(value: string, caret: number) {
    setText(value);
    // Erasing the name takes the app out of the tray
    setPicked(picked.filter((one) => value.includes(`@${options.find((option) => option.id === one)?.name}`)));
    read(value, caret);
  }
  function drop(option: Mention) {
    setText(text.replaceAll(`@${option.name}`, option.name));
    setPicked(picked.filter((one) => one !== option.id));
    field.current?.focus();
  }
  async function send() {
    const draft = text.trim();
    if (!draft || busy) return;
    const mentions = picked;
    setText("");
    setPicked([]);
    setAsked(undefined);
    setFailed(false);
    field.current?.focus();
    try {
      await onSend({ text: draft, mentions });
    } catch {
      setText((now) => now || draft);
      setPicked((now) => (now.length ? now : mentions));
      setFailed(true);
    }
  }
  function onKeyDown(event: KeyboardEvent) {
    if (event.nativeEvent.isComposing) return;
    if (open && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
      event.preventDefault();
      setIndex((index + (event.key === "ArrowDown" ? 1 : found.length - 1)) % found.length);
    } else if (open && (event.key === "Enter" || event.key === "Tab")) {
      event.preventDefault();
      pick(found[index]);
    } else if (open && event.key === "Escape") {
      event.stopPropagation();
      setAsked(undefined);
    } else if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      send();
    }
  }

  return (
    <>
      <style href="bora-mention-input" precedence="default">
        {css}
      </style>
      <form className={className ? `bora-mention ${className}` : "bora-mention"} onSubmit={(event) => { event.preventDefault(); send(); }}>
        {open && (
          <ul id={`${id}-list`} role="listbox" aria-label="Bring an app">
            {found.map((option, at) => (
              <li key={option.id} id={`${id}-${at}`} role="option" aria-selected={at === index} onPointerMove={() => setIndex(at)} onPointerDown={(event) => { event.preventDefault(); pick(option); }}>
                <span aria-hidden="true">{option.logo}</span>
                <span><strong>{option.name}</strong>{option.description && <small>{option.description}</small>}</span>
              </li>
            ))}
          </ul>
        )}
        <textarea ref={field} rows={1} value={text} placeholder={placeholder} aria-label={label} aria-haspopup="listbox" aria-autocomplete="list" aria-controls={open ? `${id}-list` : undefined} aria-activedescendant={open ? `${id}-${index}` : undefined}
          onChange={(event) => change(event.target.value, event.target.selectionStart)} onClick={(event) => read(text, event.currentTarget.selectionStart)} onBlur={() => setAsked(undefined)} onKeyDown={onKeyDown} />
        {failed && <p role="alert">It wasn’t sent. Your text is still here.</p>}
        <div className="bora-mention__bar">
          <div className="bora-mention__tray">
            {picked.map((one) => options.find((option) => option.id === one)!).map((option) => (
              <button type="button" key={option.id} aria-label={`Leave ${option.name} out`} onClick={() => drop(option)}>
                <span aria-hidden="true">{option.logo}</span>{option.name}
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.500" strokeLinecap="round" aria-hidden="true"><path d="M4.4 3.800c.3 3.700 3.900 4.700 7.200 8.400M11.600 3.800c-.6 1.700-1.500 2.700-2.600 3.500M4.400 12.200c.4-1.300 1.100-2.200 2-2.900" /></svg>
              </button>
            ))}
            {!picked.length && <button type="button" className="bora-mention__at" onClick={() => { const next = text && !/\s$/.test(text) ? `${text} @` : `${text}@`; setText(next); read(next, next.length); field.current?.focus(); }}><span aria-hidden="true">@</span>Bring an app</button>}
          </div>
          <button type="submit" className="bora-mention__send" aria-label="Send" disabled={busy || !text.trim()}>
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.500" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 13.200C6.600 9.900 9.400 6.600 8 2.800M3.600 7.200C6.200 6.600 7.600 5.300 8 2.800c.4 2.500 1.800 3.800 4.400 4.400" /></svg>
          </button>
        </div>
      </form>
    </>
  );
}

const css = `
.bora-mention {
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
:where(.dark, [data-theme="dark"]) .bora-mention {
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
.bora-mention { position: relative; box-sizing: border-box; width: 100%; padding: 16px 10px 10px; border-radius: 28px 10px 28px 10px; background: var(--_surface); color: var(--_ink); box-shadow: var(--_shadow-float); font-size: 14px; line-height: 22px; }
.bora-mention textarea { display: block; box-sizing: border-box; width: 100%; min-height: 46px; max-height: 190px; margin: 0; padding: 0 10px 10px; border: 0; outline: 0; background: none; color: inherit; font: inherit; resize: none; field-sizing: content; }
.bora-mention textarea::placeholder { color: var(--_muted); opacity: 1; }
.bora-mention:has(textarea:focus-visible) { outline: 2px solid color-mix(in srgb, var(--_focus) 55%, transparent); outline-offset: 2px; }
.bora-mention p { margin: 0 0 10px; padding-inline: 10px; color: var(--_danger); font-size: 13px; }
.bora-mention ul { position: absolute; bottom: calc(100% + 8px); left: 0; z-index: 3; box-sizing: border-box; width: min(310px, 100%); margin: 0; padding: 6px; border-radius: 24px 9px 24px 9px; background: var(--_surface); box-shadow: var(--_shadow-float); list-style: none; transform-origin: 20px 100%; animation: bora-mention-open 320ms var(--_ease); }
.bora-mention li { display: flex; align-items: center; gap: 12px; padding: 8px 12px; border-radius: 18px 6px 18px 6px; line-height: 18px; cursor: pointer; }
.bora-mention li[aria-selected="true"] { background: var(--_subtle); }
.bora-mention li > span:first-child { display: grid; flex: none; place-items: center; width: 24px; transition: scale 320ms var(--_ease), rotate 420ms var(--_ease); }
.bora-mention li[aria-selected="true"] > span:first-child { scale: 1.16; rotate: -6deg; }
.bora-mention li strong { display: block; font-size: 13.5px; font-weight: 500; }
.bora-mention li small { display: block; color: var(--_muted); font-size: 12px; }
.bora-mention__bar { display: flex; align-items: end; justify-content: space-between; gap: 8px; }
.bora-mention__tray { display: flex; flex-wrap: wrap; gap: 6px; }
.bora-mention__tray button { display: inline-flex; align-items: center; gap: 8px; min-height: 36px; margin: 0; padding: 0 12px; border: 0; border-radius: 16px 6px 16px 6px; background: var(--_subtle); color: var(--_ink); font: inherit; font-size: 13px; font-weight: 500; cursor: pointer; animation: bora-mention-drop 620ms cubic-bezier(0.3, 1.4, 0.4, 1) backwards; transition: background-color 180ms; }
.bora-mention__tray button > span { display: grid; }
.bora-mention__tray svg { width: 12px; color: var(--_muted); }
.bora-mention__tray .bora-mention__at { background: none; color: var(--_muted); animation: none; }
.bora-mention__at > span { font-size: 15px; }
.bora-mention__send { display: grid; flex: none; place-items: center; width: 38px; height: 38px; margin: 0; padding: 0; border: 0; border-radius: 17px 6px 17px 6px; background: var(--_primary); color: var(--_on-primary); cursor: pointer; transition: opacity 200ms, scale 300ms var(--_ease); }
.bora-mention__send:disabled { opacity: 0.32; cursor: default; }
.bora-mention__send:not(:disabled):active { scale: 0.92; }
.bora-mention__send svg { width: 18px; }
.bora-mention button:focus-visible { outline: 2px solid var(--_focus); outline-offset: 1px; }
@media (hover: hover) { .bora-mention__tray button:hover { background: color-mix(in srgb, var(--_ink) 10%, transparent); } }
@media (pointer: coarse) { .bora-mention textarea { font-size: 16px; } .bora-mention__tray button, .bora-mention__send { min-height: 42px; } .bora-mention__send { width: 42px; } }
@keyframes bora-mention-open { from { opacity: 0; transform: translateY(8px) scale(0.96); } }
@keyframes bora-mention-drop { from { opacity: 0; transform: translateY(-26px) rotate(-12deg); } }
@media (prefers-reduced-motion: reduce) { .bora-mention * { animation: none !important; transition: none !important; } }
`;
