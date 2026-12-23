"use client";

import { useEffect, useId, useRef, type KeyboardEvent, type ReactNode } from "react";

export type MenuItem =
  | "separator"
  | {
      label: string;
      description?: string;
      icon?: ReactNode;
      /** Shown on the right. The menu doesn't listen for it. */
      shortcut?: string;
      /** Set it on every item of a single choice, such as a model picker. */
      checked?: boolean;
      danger?: boolean;
      disabled?: boolean;
      onSelect: () => void;
    };

export type MenuProps = {
  /** What the button shows. */
  trigger: ReactNode;
  /** Accessible name. Needed when the trigger is only an icon. */
  label?: string;
  items: MenuItem[];
  /** Edge of the button the menu lines up with. */
  align?: "start" | "end";
  /** Hides the small arrow of the button. */
  hideArrow?: boolean;
  className?: string;
};

export function Menu({ trigger, label, items, align = "start", hideArrow = false, className }: MenuProps) {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const typed = useRef({ text: "", at: 0 });

  const entries = () => [...(menu.current?.querySelectorAll<HTMLButtonElement>("button:not([aria-disabled])") ?? [])];

  function place() {
    const el = menu.current;
    const anchor = button.current?.getBoundingClientRect();
    if (!el || !anchor) return;
    const width = el.offsetWidth;
    const height = el.offsetHeight;
    const left = align === "end" ? anchor.right - width : anchor.left;
    const below = anchor.bottom + 6;
    const up = below + height > innerHeight - 8 && anchor.top - height - 6 > 8;
    el.style.left = `${Math.max(8, Math.min(left, innerWidth - width - 8))}px`;
    el.style.top = `${up ? anchor.top - height - 6 : below}px`;
    el.style.transformOrigin = `${align === "end" ? "right" : "left"} ${up ? "bottom" : "top"}`;
  }

  // The popover API gives the top layer, Escape and closing on an outside click
  useEffect(() => {
    const el = menu.current;
    if (!el) return;
    const close = (event: Event) => {
      if (!(event.target instanceof Node && el.contains(event.target))) el.hidePopover();
    };
    const onToggle = (event: Event) => {
      const open = (event as ToggleEvent).newState === "open";
      button.current?.setAttribute("aria-expanded", String(open));
      if (open) {
        addEventListener("scroll", close, true);
        addEventListener("resize", close);
      } else {
        removeEventListener("scroll", close, true);
        removeEventListener("resize", close);
      }
    };
    el.addEventListener("toggle", onToggle);
    return () => {
      el.removeEventListener("toggle", onToggle);
      removeEventListener("scroll", close, true);
      removeEventListener("resize", close);
    };
  }, []);

  function open(last = false) {
    menu.current?.showPopover({ source: button.current ?? undefined });
    place();
    const all = entries();
    (all.find((item) => item.getAttribute("aria-checked") === "true") ?? (last ? all.at(-1) : all[0]))?.focus({ preventScroll: true });
  }
  function close() {
    menu.current?.hidePopover();
    button.current?.focus();
  }

  function onKeyDown(event: KeyboardEvent) {
    const all = entries();
    const index = all.indexOf(document.activeElement as HTMLButtonElement);
    const go = (next: number) => {
      event.preventDefault();
      all[(next + all.length) % all.length]?.focus();
    };
    if (event.key === "ArrowDown") go(index + 1);
    else if (event.key === "ArrowUp") go(index < 0 ? -1 : index - 1);
    else if (event.key === "Home") go(0);
    else if (event.key === "End") go(-1);
    else if (event.key === "Tab") close();
    else if (event.key.length === 1 && event.key !== " " && !event.metaKey && !event.ctrlKey && !event.altKey) {
      // Typing jumps to the next item that starts with those letters
      const fresh = Date.now() - typed.current.at > 600;
      typed.current = { text: (fresh ? "" : typed.current.text) + event.key.toLowerCase(), at: Date.now() };
      const from = typed.current.text.length === 1 ? index + 1 : Math.max(index, 0);
      [...all.slice(from), ...all.slice(0, from)].find((item) => item.dataset.label?.toLowerCase().startsWith(typed.current.text))?.focus();
    }
  }

  return (
    <>
      <style href="bora-menu" precedence="default">
        {css}
      </style>
      <button
        ref={button}
        type="button"
        className={className ? `bora-menu__trigger ${className}` : "bora-menu__trigger"}
        popoverTarget={id}
        aria-haspopup="menu"
        aria-expanded={false}
        aria-label={label}
        onClick={(event) => {
          event.preventDefault(); // open() also places the menu and moves focus
          if (menu.current?.matches(":popover-open")) close();
          else open();
        }}
        onKeyDown={(event) => {
          if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
          event.preventDefault();
          open(event.key === "ArrowUp");
        }}
      >
        <span className="bora-menu__value">{trigger}</span>
        {!hideArrow && <svg viewBox="0 0 16 16" {...line}><path d="M3.6 5.8c2.4.3 3.6 1.8 4.4 4.6.8-2.8 2-4.3 4.4-4.6" /></svg>}
      </button>
      <div ref={menu} id={id} popover="auto" role="menu" aria-label={label ?? (typeof trigger === "string" ? trigger : "Options")} className="bora-menu" onKeyDown={onKeyDown}>
        {items.map((item, index) =>
          item === "separator" ? (
            <div key={index} role="separator" />
          ) : (
            <button
              key={index}
              type="button"
              role={item.checked === undefined ? "menuitem" : "menuitemradio"}
              aria-checked={item.checked}
              aria-disabled={item.disabled || undefined}
              tabIndex={-1}
              data-label={item.label}
              data-danger={item.danger || undefined}
              onPointerMove={(event) => !item.disabled && event.currentTarget !== document.activeElement && event.currentTarget.focus({ preventScroll: true })}
              onClick={() => {
                if (item.disabled) return;
                close();
                item.onSelect();
              }}
            >
              {item.icon && <span className="bora-menu__icon" aria-hidden="true">{item.icon}</span>}
              <span className="bora-menu__text">
                {item.label}
                {item.description && <small>{item.description}</small>}
              </span>
              {item.shortcut && <kbd>{item.shortcut}</kbd>}
              {item.checked !== undefined && <svg className="bora-menu__check" viewBox="0 0 16 16" {...line}>{item.checked && <path d="M3 8.6c1.9.3 2.9 1.5 3.5 3.4C7.6 7.9 9.7 5.2 13 3.8" />}</svg>}
            </button>
          ),
        )}
      </div>
    </>
  );
}

const line = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

const css = `
.bora-menu, .bora-menu__trigger {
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
:where(.dark, [data-theme="dark"]) .bora-menu, :where(.dark, [data-theme="dark"]) .bora-menu__trigger {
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
.bora-menu__trigger { position: relative; display: inline-flex; align-items: center; gap: 4px; min-width: 0; height: 32px; margin: 0; padding: 0 10px; border: 0; border-radius: var(--_radius); background: none; color: var(--_ink); font-family: inherit; font-size: 13px; font-weight: 500; cursor: pointer; transition: background-color 150ms; }
.bora-menu__trigger[aria-expanded="true"] { background: var(--_subtle); }
.bora-menu__trigger:focus-visible { outline: 2px solid var(--_focus); }
.bora-menu__trigger svg { flex: none; width: 16px; height: 16px; }
.bora-menu__trigger > svg { color: var(--_muted); }
.bora-menu__value { display: inline-flex; align-items: center; gap: 6px; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bora-menu { position: fixed; inset: auto; box-sizing: border-box; min-width: 180px; max-width: min(320px, 100vw - 16px); max-height: min(420px, 100dvh - 16px); margin: 0; padding: 5px; overflow: auto; border: 0; border-radius: 15px; background: var(--_surface); color: var(--_ink); box-shadow: var(--_shadow-float); font-size: 13px; line-height: 20px; overscroll-behavior: contain; }
.bora-menu:popover-open { animation: bora-menu-in 140ms var(--_ease); }
.bora-menu [role="separator"] { height: 1px; margin: 4px 8px; background: var(--_edge); }
.bora-menu button { display: flex; align-items: center; gap: 8px; width: 100%; min-height: 32px; margin: 0; padding: 6px 8px; border: 0; border-radius: 8px; outline: 0; background: none; color: inherit; font: inherit; text-align: start; cursor: pointer; }
.bora-menu button:focus { background: var(--_subtle); }
.bora-menu button:focus-visible { box-shadow: inset 0 0 0 1.5px var(--_focus); }
.bora-menu button[data-danger] { color: var(--_danger); }
.bora-menu button[aria-disabled] { color: var(--_muted); opacity: 0.6; cursor: not-allowed; }
.bora-menu__text { flex: 1; min-width: 0; }
.bora-menu small { display: block; color: var(--_muted); font-size: 12px; line-height: 16px; }
.bora-menu kbd { color: var(--_muted); font: inherit; font-size: 12px; }
.bora-menu__icon { display: inline-flex; }
.bora-menu svg { flex: none; width: 16px; height: 16px; }
@media (hover: hover) { .bora-menu__trigger:hover { background: var(--_subtle); } }
@media (pointer: coarse) { .bora-menu__trigger, .bora-menu button { min-height: 44px; } }
@media (forced-colors: active) { .bora-menu { border: 1px solid; } }
@keyframes bora-menu-in { from { opacity: 0; transform: scale(0.97); } }
@media (prefers-reduced-motion: reduce) { .bora-menu:popover-open { animation: none; } }
`;
