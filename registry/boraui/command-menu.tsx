"use client";

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";

export type Command = {
  id: string;
  label: string;
  /** Commands with the same group are shown together. */
  group?: string;
  /** Other words people may type. */
  keywords?: string;
  icon?: ReactNode;
  /** Shown on the right. The menu doesn't listen for it. */
  shortcut?: string;
  onSelect: () => void;
};

export type CommandMenuProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  commands: Command[];
  placeholder?: string;
  /** Opens and closes with Command K or Control K. */
  hotkey?: boolean;
};

export function CommandMenu({ open, onOpenChange, commands, placeholder = "Search commands", hotkey = true }: CommandMenuProps) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const pressedOutside = useRef(false);
  const id = useId();
  const latest = useRef({ open, onOpenChange });
  latest.current = { open, onOpenChange };

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open && !el.open) {
      setQuery("");
      setActive(0);
      el.showModal();
    }
    if (!open && el.open) {
      el.close();
      setQuery(""); // so it never opens on the last search
    }
  }, [open]);

  useEffect(() => {
    if (!hotkey) return;
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key.toLowerCase() !== "k" || !(event.metaKey || event.ctrlKey) || event.shiftKey || event.altKey) return;
      event.preventDefault();
      latest.current.onOpenChange(!latest.current.open);
    };
    addEventListener("keydown", onKeyDown);
    return () => removeEventListener("keydown", onKeyDown);
  }, [hotkey]);

  const groups = useMemo(() => {
    const found = search(commands, query);
    const map = new Map<string, Command[]>();
    for (const command of found) map.set(command.group ?? "", [...(map.get(command.group ?? "") ?? []), command]);
    return [...map];
  }, [commands, query]);
  const flat = groups.flatMap(([, items]) => items);
  const current = flat[Math.min(active, flat.length - 1)];

  useEffect(() => {
    list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
  }, [current?.id]);

  function run(command?: Command) {
    if (!command) return;
    onOpenChange(false);
    command.onSelect();
  }

  return (
    <>
      <style href="bora-command-menu" precedence="default">
        {css}
      </style>
      <dialog
        ref={dialog}
        className="bora-command"
        aria-label="Commands"
        onCancel={(event) => {
          event.preventDefault();
          onOpenChange(false);
        }}
        onClose={(event) => open && !event.currentTarget.open && onOpenChange(false)} // it may be open again by now
        onPointerDown={(event) => { pressedOutside.current = event.target === event.currentTarget; }}
        onClick={(event) => pressedOutside.current && event.target === event.currentTarget && onOpenChange(false)}
      >
        <div className="bora-command__panel">
          <input
            role="combobox"
            aria-expanded="true"
            aria-controls={`${id}-list`}
            aria-activedescendant={current ? `${id}-${current.id}` : undefined}
            aria-autocomplete="list"
            aria-label={placeholder}
            placeholder={placeholder}
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            onKeyDown={(event) => {
              if (event.nativeEvent.isComposing) return;
              const index = Math.min(active, flat.length - 1);
              if (event.key === "ArrowDown") setActive((index + 1) % Math.max(1, flat.length));
              else if (event.key === "ArrowUp") setActive((index - 1 + flat.length) % Math.max(1, flat.length));
              else if (event.key === "Enter") run(current);
              else return;
              event.preventDefault();
            }}
          />
          <div ref={list} id={`${id}-list`} role="listbox" aria-label="Results" className="bora-command__list">
            {groups.map(([group, items]) => (
              <div key={group} role="group" aria-label={group || "Commands"}>
                {group && <div className="bora-command__group" aria-hidden="true">{group}</div>}
                {items.map((command) => (
                  <div
                    key={command.id}
                    id={`${id}-${command.id}`}
                    role="option"
                    aria-selected={command === current}
                    onPointerMove={() => command !== current && setActive(flat.indexOf(command))}
                    onClick={() => run(command)}
                  >
                    {command.icon && <span className="bora-command__icon" aria-hidden="true">{command.icon}</span>}
                    <span className="bora-command__label">{command.label}</span>
                    {command.shortcut && <kbd>{command.shortcut}</kbd>}
                  </div>
                ))}
              </div>
            ))}
          </div>
          <p className="bora-command__empty" role="status">{open && flat.length === 0 ? `Nothing matches “${query}”.` : ""}</p>
        </div>
      </dialog>
    </>
  );
}

/** Every typed word has to match. Labels that start with the query come first. */
function search(commands: Command[], query: string) {
  const plain = (text: string) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
  const words = plain(query).split(/\s+/).filter(Boolean);
  if (!words.length) return commands;
  const score = (command: Command) => {
    const label = plain(command.label);
    const all = `${label} ${plain(command.keywords ?? "")} ${plain(command.group ?? "")}`;
    if (!words.every((word) => all.includes(word))) return -1;
    return label.startsWith(words[0]) ? 2 : label.includes(words[0]) ? 1 : 0;
  };
  return commands.map((command) => ({ command, score: score(command) })).filter((item) => item.score >= 0).sort((a, b) => b.score - a.score).map((item) => item.command);
}

const css = `
.bora-command {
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
:where(.dark, [data-theme="dark"]) .bora-command {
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
/* Opened many times a day, so it appears at once */
.bora-command { width: min(560px, 100vw - 24px); max-width: none; max-height: none; margin: min(16vh, 140px) auto auto; padding: 0; overflow: hidden; border: 0; border-radius: 16px; background: var(--_surface); color: var(--_ink); box-shadow: var(--_shadow-float); font-size: 14px; line-height: 20px; }
.bora-command::backdrop { background: rgb(0 0 0 / 0.3); }
html:has(.bora-command[open]) { overflow: hidden; }
.bora-command input { box-sizing: border-box; display: block; width: 100%; height: 52px; margin: 0; padding: 0 18px; border: 0; border-bottom: 1px solid var(--_edge); outline: 0; border-radius: 0; background: none; color: inherit; font: inherit; font-size: 16px; }
.bora-command input::placeholder { color: var(--_muted); opacity: 1; }
.bora-command__list { max-height: min(360px, 60dvh); overflow: auto; overscroll-behavior: contain; scroll-padding: 8px; }
.bora-command__list:not(:empty) { padding: 6px; }
.bora-command__group { padding: 10px 12px 4px; color: var(--_muted); font-size: 12px; }
.bora-command [role="option"] { display: flex; align-items: center; gap: 10px; min-height: 40px; padding: 0 12px; border-radius: 10px; cursor: pointer; }
.bora-command [aria-selected="true"] { background: var(--_subtle); }
.bora-command__label { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bora-command__icon { display: inline-flex; color: var(--_muted); }
.bora-command__icon svg { width: 16px; height: 16px; }
.bora-command kbd { color: var(--_muted); font: inherit; font-size: 12px; }
.bora-command__empty { margin: 0; color: var(--_muted); text-align: center; overflow-wrap: anywhere; }
.bora-command__empty:not(:empty) { padding: 32px 16px; }
@media (pointer: coarse) { .bora-command [role="option"] { min-height: 44px; } }
@media (forced-colors: active) { .bora-command [aria-selected="true"] { outline: 2px solid Highlight; outline-offset: -2px; } }
`;
