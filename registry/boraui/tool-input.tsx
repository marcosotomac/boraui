"use client";

import { useRef, useState, type ReactNode } from "react";
import { Menu } from "./menu";

export type ToolInputProps = {
  /** What the agent may use for this question. Each one is a switch. */
  tools: { id: string; label: string; icon: ReactNode }[];
  /** The tools that are on. */
  active: string[];
  onActiveChange: (active: string[]) => void;
  /** The model picker. Hidden without it. */
  models?: { options: { id: string; name: string; description?: string; logo?: ReactNode }[]; value: string; onChange: (id: string) => void };
  /** Return a promise: if it rejects, the text comes back. */
  onSend: (message: { text: string; tools: string[] }) => void | Promise<void>;
  /** The answer is on its way, so sending waits. */
  busy?: boolean;
  placeholder?: string;
  /** Accessible name of the field. */
  label?: string;
  className?: string;
};

/** A question, and the tools it may use, in plain sight. */
export function ToolInput({ tools, active, onActiveChange, models, onSend, busy = false, placeholder = "Ask anything", label = "Message", className }: ToolInputProps) {
  const [text, setText] = useState("");
  const [failed, setFailed] = useState(false);
  const field = useRef<HTMLTextAreaElement>(null);
  const model = models?.options.find((option) => option.id === models.value);

  async function send() {
    const draft = text.trim();
    if (!draft || busy) return;
    setText("");
    setFailed(false);
    field.current?.focus();
    try {
      await onSend({ text: draft, tools: active });
    } catch {
      setText((now) => now || draft);
      setFailed(true);
    }
  }

  return (
    <>
      <style href="bora-tool-input" precedence="default">
        {css}
      </style>
      <form className={className ? `bora-tools ${className}` : "bora-tools"} onSubmit={(event) => { event.preventDefault(); send(); }}>
        <div className="bora-tools__threads" aria-hidden="true">{tools.map((tool) => <i key={tool.id} data-on={active.includes(tool.id) || undefined} />)}</div>
        <textarea ref={field} rows={1} value={text} placeholder={placeholder} aria-label={label} onChange={(event) => setText(event.target.value)} onKeyDown={(event) => {
          if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
          event.preventDefault();
          send();
        }} />
        {failed && <p role="alert">It wasn’t sent. Your text is still here.</p>}
        <div className="bora-tools__bar">
          {tools.map((tool) => {
            const on = active.includes(tool.id);
            return (
              <button type="button" key={tool.id} className="bora-tools__tool" aria-label={tool.label} aria-pressed={on} title={tool.label} onClick={() => onActiveChange(on ? active.filter((id) => id !== tool.id) : [...active, tool.id])}>
                <span aria-hidden="true">{tool.icon}</span>
                <span className="bora-tools__name" aria-hidden="true"><span>{tool.label}</span></span>
              </button>
            );
          })}
          <span className="bora-tools__space" />
          {models && model && <Menu align="end" label={`Model: ${model.name}`} trigger={<>{model.logo}{model.name}</>} items={models.options.map((option) => ({ label: option.name, description: option.description, icon: option.logo, checked: option.id === models.value, onSelect: () => models.onChange(option.id) }))} />}
          <button type="submit" className="bora-tools__send" aria-label="Send" disabled={busy || !text.trim()}>
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.500" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 13.200C6.600 9.900 9.400 6.600 8 2.800M3.600 7.200C6.200 6.600 7.600 5.300 8 2.800c.4 2.500 1.800 3.800 4.400 4.400" /></svg>
          </button>
        </div>
      </form>
    </>
  );
}

const css = `
.bora-tools {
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
:where(.dark, [data-theme="dark"]) .bora-tools {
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
.bora-tools { position: relative; box-sizing: border-box; width: 100%; padding: 18px 10px 10px; border-radius: 28px 10px 28px 10px; background: var(--_surface); color: var(--_ink); box-shadow: var(--_shadow-float); font-size: 14px; line-height: 22px; }
.bora-tools__threads { position: absolute; inset: 0 34px auto 26px; display: flex; gap: 4px; height: 3px; }
.bora-tools__threads i { flex: 0 1 0; border-radius: 0 0 4px 2px; background: var(--_info); opacity: 0; transition: flex-grow 620ms var(--_ease), opacity 300ms; }
.bora-tools__threads i:nth-child(3n + 2) { background: var(--_success); }
.bora-tools__threads i:nth-child(3n) { background: #d98f24; }
.bora-tools__threads [data-on] { flex-grow: 1; opacity: 1; }
.bora-tools textarea { display: block; box-sizing: border-box; width: 100%; min-height: 50px; max-height: 190px; margin: 0; padding: 0 10px 14px; border: 0; outline: 0; background: none; color: inherit; font: inherit; resize: none; field-sizing: content; }
.bora-tools textarea::placeholder { color: var(--_muted); opacity: 1; }
.bora-tools:has(textarea:focus-visible) { outline: 2px solid color-mix(in srgb, var(--_focus) 55%, transparent); outline-offset: 2px; }
.bora-tools p { margin: 0 0 10px; padding-inline: 10px; color: var(--_danger); font-size: 13px; }
.bora-tools__bar { display: flex; align-items: center; gap: 4px; }
.bora-tools__space { flex: 1; }
.bora-tools__tool { display: inline-flex; align-items: center; justify-content: center; min-width: 36px; height: 36px; margin: 0; padding: 0 9px; border: 0; border-radius: 16px 6px 16px 6px; background: none; color: var(--_muted); font: inherit; font-size: 13px; font-weight: 500; cursor: pointer; transition: background-color 240ms, color 240ms; }
.bora-tools__tool > span:first-child { display: grid; transition: rotate 560ms var(--_ease), scale 360ms var(--_ease); }
.bora-tools__tool[aria-pressed="true"] { background: color-mix(in srgb, var(--_info) 13%, transparent); color: var(--_info); }
.bora-tools__tool[aria-pressed="true"]:nth-child(3n + 2) { background: color-mix(in srgb, var(--_success) 13%, transparent); color: var(--_success); }
.bora-tools__tool[aria-pressed="true"]:nth-child(3n) { background: color-mix(in srgb, #d98f24 17%, transparent); color: var(--_warning); }
.bora-tools__tool[aria-pressed="true"] > span:first-child { rotate: 360deg; }
.bora-tools__name { display: grid; grid-template-columns: 0fr; opacity: 0; transition: grid-template-columns 460ms var(--_ease), opacity 260ms; }
.bora-tools__name > span { min-width: 0; overflow: hidden; white-space: nowrap; }
[aria-pressed="true"] > .bora-tools__name { grid-template-columns: 1fr; opacity: 1; }
[aria-pressed="true"] > .bora-tools__name > span { padding-inline-start: 7px; }
.bora-tools__send { display: grid; flex: none; place-items: center; width: 38px; height: 38px; margin: 0; padding: 0; border: 0; border-radius: 17px 6px 17px 6px; background: var(--_primary); color: var(--_on-primary); cursor: pointer; transition: opacity 200ms, scale 300ms var(--_ease); }
.bora-tools__send:disabled { opacity: 0.32; cursor: default; }
.bora-tools__send:not(:disabled):active { scale: 0.92; }
.bora-tools__send svg { width: 18px; }
.bora-tools button:focus-visible { outline: 2px solid var(--_focus); outline-offset: 1px; }
@media (hover: hover) { .bora-tools__tool:not([aria-pressed="true"]):hover { background: var(--_subtle); color: var(--_ink); } }
@media (pointer: coarse) { .bora-tools textarea { font-size: 16px; } .bora-tools__tool, .bora-tools__send { min-width: 42px; height: 42px; } }
@media (max-width: 480px) { .bora-tools__name { display: none; } }
@media (prefers-reduced-motion: reduce) { .bora-tools * { transition: none !important; } }
`;
