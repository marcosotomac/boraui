"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

export type ToastOptions = {
  title: string;
  description?: string;
  tone?: "neutral" | "success" | "danger";
  /** For example Undo. The toast closes after it runs. */
  action?: { label: string; onClick: () => void };
  /** Milliseconds. Errors and toasts with an action stay longer by default. */
  duration?: number;
};

type Item = ToastOptions & { id: number };
let items: Item[] = [];
let nextId = 1;
const listeners = new Set<() => void>();
const none: Item[] = [];
const update = (next: Item[]) => {
  items = next;
  listeners.forEach((listener) => listener());
};

/** Shows a toast from anywhere, and returns a function that closes it. */
export function toast(options: ToastOptions) {
  const id = nextId++;
  update([...items, { ...options, id }]);
  return () => update(items.filter((item) => item.id !== id));
}

export type ToasterProps = {
  /** Most toasts on screen at once. The rest wait their turn. */
  limit?: number;
};

/** Render it once, near the root of the app. */
export function Toaster({ limit = 3 }: ToasterProps) {
  const all = useSyncExternalStore((listener) => { listeners.add(listener); return () => listeners.delete(listener); }, () => items, () => none);
  const [paused, setPaused] = useState(false);
  const region = useRef<HTMLElement>(null);
  // A toast can leave from under the pointer or the focus, without any event
  useEffect(() => {
    const el = region.current;
    setPaused(Boolean(el && (el.matches(":hover") || el.contains(document.activeElement))));
  }, [all]);
  return (
    <>
      <style href="bora-toast" precedence="default">
        {css}
      </style>
      <section
        ref={region}
        className="bora-toasts"
        aria-label="Notifications"
        aria-live="polite"
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={(event) => !region.current?.contains(event.relatedTarget) && setPaused(false)}
      >
        {all.slice(0, limit).map((item) => (
          <Toast key={item.id} item={item} paused={paused} onDone={() => update(items.filter((other) => other.id !== item.id))} />
        ))}
      </section>
    </>
  );
}

function Toast({ item, paused, onDone }: { item: Item; paused: boolean; onDone: () => void }) {
  const [leaving, setLeaving] = useState(false);
  const left = useRef(item.duration ?? (item.action || item.tone === "danger" ? 8000 : 4000));
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    if (paused || leaving) return;
    const started = Date.now();
    const timer = setTimeout(() => setLeaving(true), left.current);
    return () => {
      clearTimeout(timer);
      left.current -= Date.now() - started; // hovering stops the clock, it doesn't restart it
    };
  }, [paused, leaving]);
  useEffect(() => {
    if (!leaving) return;
    const timer = setTimeout(() => done.current(), 160);
    return () => clearTimeout(timer);
  }, [leaving]);

  return (
    <div className="bora-toast" data-tone={item.tone} data-leaving={leaving || undefined}>
      {item.tone && item.tone !== "neutral" && (
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d={item.tone === "success" ? "M3 8.6c1.9.3 2.9 1.5 3.5 3.4C7.6 7.9 9.7 5.2 13 3.8" : "M7.5 2H13a1 1 0 0 1 1 1v5.5A5.5 5.5 0 0 1 8.5 14H3a1 1 0 0 1-1-1V7.5A5.5 5.5 0 0 1 7.5 2ZM8 5v3.4M8 11h.01"} />
        </svg>
      )}
      <div className="bora-toast__text">
        <strong>{item.title}</strong>
        {item.description && <span>{item.description}</span>}
      </div>
      {item.action && <button type="button" onClick={() => { item.action!.onClick(); setLeaving(true); }}>{item.action.label}</button>}
      <button type="button" className="bora-toast__close" aria-label="Dismiss" onClick={() => setLeaving(true)}>
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="M4.4 3.8c.3 3.7 3.9 4.7 7.2 8.4M11.6 3.8c-.6 1.7-1.5 2.7-2.6 3.5M4.4 12.2c.4-1.3 1.1-2.2 2-2.9" /></svg>
      </button>
    </div>
  );
}

const css = `
.bora-toasts {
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
:where(.dark, [data-theme="dark"]) .bora-toasts {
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
.bora-toasts { position: fixed; right: max(16px, env(safe-area-inset-right)); bottom: max(16px, env(safe-area-inset-bottom)); z-index: 1000; display: flex; flex-direction: column; gap: 8px; width: min(360px, 100vw - 32px); pointer-events: none; }
.bora-toast { display: flex; align-items: flex-start; gap: 8px; padding: 10px 8px 10px 14px; border-radius: var(--_radius-card); background: var(--_surface); color: var(--_ink); box-shadow: var(--_shadow-float); font-size: 13px; line-height: 20px; pointer-events: auto; transition: opacity 160ms, transform 240ms var(--_ease); }
@starting-style { .bora-toast { opacity: 0; transform: translateY(12px); } }
.bora-toast[data-leaving] { opacity: 0; transform: translateY(4px); }
.bora-toast > svg { flex: none; width: 16px; height: 16px; margin-top: 4px; color: var(--_success); }
.bora-toast[data-tone="danger"] > svg { color: var(--_danger); }
.bora-toast__text { flex: 1; min-width: 0; padding-block: 2px; overflow-wrap: anywhere; }
.bora-toast__text strong { display: block; font-weight: 500; }
.bora-toast__text span { color: var(--_muted); }
.bora-toast button { display: grid; flex: none; place-items: center; min-width: 24px; height: 24px; margin: 0; padding: 0 8px; border: 0; border-radius: 6px; background: var(--_subtle); color: var(--_ink); font: inherit; font-weight: 500; cursor: pointer; }
.bora-toast .bora-toast__close { padding: 0; background: none; color: var(--_muted); }
.bora-toast__close svg { width: 16px; height: 16px; }
.bora-toast button:focus-visible { outline: 2px solid var(--_focus); }
@media (hover: hover) { .bora-toast .bora-toast__close:hover { background: var(--_subtle); color: var(--_ink); } }
@media (pointer: coarse) { .bora-toast button { min-width: 44px; height: 44px; margin-block: -10px; } }
@media (prefers-reduced-motion: reduce) { .bora-toast { transform: none !important; } }
`;
