"use client";

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { AgentIcon } from "./agent-icon";
import { AiLogo, type AiBrand } from "./ai-logo";
import { Badge } from "./badge";

export type ModelOption = {
  id: string;
  /** Display name of the model. */
  name: string;
  /** Official AI brand logo rendered next to the model name. */
  brand?: AiBrand;
  /** Provider or family, like "Anthropic" or "OpenAI". */
  provider?: string;
  /** One-line guidance on when to pick this model. */
  description?: string;
  /** Context window size in tokens. */
  contextWindow?: number;
  /** Short cost label, like "$3 / 1M". */
  cost?: string;
  /** Speed label: "fast", "balanced" or "deep". */
  speed?: "fast" | "balanced" | "deep";
  /** Capabilities such as "Reasoning", "Tools", "Vision". */
  capabilities?: string[];
  disabled?: boolean;
};

export type ModelPickerProps = {
  models: ModelOption[];
  /** Currently selected model id. */
  value: string;
  onChange: (id: string) => void;
  /** Accessible name of the picker. */
  label?: string;
  /** Alignment of the popover relative to the trigger. */
  align?: "start" | "end";
  disabled?: boolean;
  className?: string;
};

/** Compare and switch AI models with official brand marks, context windows, cost and capabilities. */
export function ModelPicker({
  models,
  value,
  onChange,
  label = "Model",
  align = "start",
  disabled = false,
  className,
}: ModelPickerProps) {
  const id = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [fallbackOpen, setFallbackOpen] = useState(false);

  const selected = models.find((model) => model.id === value) ?? models[0];
  const filtered = useMemo(() => {
    const terms = fold(query).split(/\s+/).filter(Boolean);
    if (terms.length === 0) return models;
    return models.filter((model) => {
      const hay = fold([model.name, model.brand, model.provider, model.description, model.speed, ...(model.capabilities ?? [])].filter(Boolean).join(" "));
      return terms.every((term) => hay.includes(term));
    });
  }, [models, query]);

  const safeIndex = Math.min(activeIndex, Math.max(0, filtered.length - 1));
  const activeOption = filtered[safeIndex];

  function place() {
    const el = panelRef.current;
    const anchor = triggerRef.current?.getBoundingClientRect();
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

  useEffect(() => {
    const el = panelRef.current;
    if (!el) return;
    const onResize = () => {
      if (el.matches(":popover-open")) place();
    };
    const onToggle = (event: Event) => {
      const open = (event as ToggleEvent).newState === "open";
      triggerRef.current?.setAttribute("aria-expanded", String(open));
      if (open) {
        addEventListener("resize", onResize);
      } else {
        removeEventListener("resize", onResize);
        setQuery("");
      }
    };
    el.addEventListener("toggle", onToggle);
    return () => {
      el.removeEventListener("toggle", onToggle);
      removeEventListener("resize", onResize);
    };
  }, [align]);

  function isPopoverOpen() {
    const el = panelRef.current;
    if (!el) return false;
    if (typeof el.showPopover === "function") {
      try {
        return el.matches(":popover-open");
      } catch {
        return fallbackOpen;
      }
    }
    return fallbackOpen;
  }

  function open() {
    const el = panelRef.current;
    if (disabled || !el) return;
    const initial = Math.max(0, models.findIndex((m) => m.id === value));
    setActiveIndex(initial);
    if (typeof el.showPopover === "function") {
      el.showPopover({ source: triggerRef.current ?? undefined });
    } else {
      setFallbackOpen(true);
      triggerRef.current?.setAttribute("aria-expanded", "true");
    }
    place();
    requestAnimationFrame(() => searchRef.current?.focus({ preventScroll: true }));
  }

  function close() {
    const el = panelRef.current;
    if (el && typeof el.hidePopover === "function") {
      el.hidePopover();
    } else {
      setFallbackOpen(false);
      setQuery("");
      triggerRef.current?.setAttribute("aria-expanded", "false");
    }
    triggerRef.current?.focus();
  }

  function pick(model: ModelOption) {
    if (model.disabled) return;
    onChange(model.id);
    close();
  }

  function onPanelKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }
    if (filtered.length === 0) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((i) => (i + 1) % filtered.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((i) => (i - 1 + filtered.length) % filtered.length);
    } else if (event.key === "Home" && document.activeElement !== searchRef.current) {
      event.preventDefault();
      setActiveIndex(0);
    } else if (event.key === "End" && document.activeElement !== searchRef.current) {
      event.preventDefault();
      setActiveIndex(filtered.length - 1);
    } else if (event.key === "Enter") {
      const target = filtered[safeIndex];
      if (target && !target.disabled) {
        event.preventDefault();
        pick(target);
      }
    }
  }

  return (
    <>
      <style href="bora-model-picker" precedence="default">
        {css}
      </style>
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        className={className ? `bora-model__trigger ${className}` : "bora-model__trigger"}
        popoverTarget={id}
        aria-haspopup="listbox"
        aria-expanded={false}
        onClick={(event) => {
          event.preventDefault();
          if (isPopoverOpen()) close();
          else open();
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            open();
          }
        }}
      >
        {selected?.brand ? (
          <AiLogo brand={selected.brand} size={16} label={null} />
        ) : (
          <SpeedGust speed={selected?.speed ?? "balanced"} />
        )}
        <span className="bora-model__sr">{label}: </span>
        <span className="bora-model__current">{selected?.name ?? "Choose model"}</span>
        {selected?.contextWindow && <span className="bora-model__ctx">{compact(selected.contextWindow)}</span>}
        <svg className="bora-model__chev" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4.2 6.4c1.3 1.4 2.6 2.5 3.8 3.2 1.2-.7 2.5-1.8 3.8-3.2" />
        </svg>
      </button>

      <div ref={panelRef} id={id} popover="auto" data-open={fallbackOpen || undefined} className="bora-model" onKeyDown={onPanelKeyDown}>
        <div className="bora-model__search">
          <AgentIcon name="retrieve" size={14} />
          <input
            ref={searchRef}
            type="search"
            role="combobox"
            aria-expanded={true}
            aria-autocomplete="list"
            aria-activedescendant={activeOption ? `${id}-opt-${activeOption.id}` : undefined}
            value={query}
            placeholder="Filter models or capabilities…"
            aria-label={`Search ${label}`}
            aria-controls={`${id}-list`}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
          />
        </div>
        <div id={`${id}-list`} role="listbox" aria-label={label} className="bora-model__list">
          {filtered.length === 0 ? (
            <p className="bora-model__empty" role="status">No models match “{query}”.</p>
          ) : (
            filtered.map((model, index) => {
              const checked = model.id === value;
              const active = index === safeIndex;
              return (
                <div
                  key={model.id}
                  id={`${id}-opt-${model.id}`}
                  role="option"
                  aria-selected={checked}
                  aria-disabled={model.disabled || undefined}
                  className="bora-model__option"
                  data-active={active || undefined}
                  data-checked={checked || undefined}
                  onPointerMove={() => setActiveIndex(index)}
                  onClick={() => pick(model)}
                >
                  <span className="bora-model__row">
                    {model.brand ? (
                      <AiLogo brand={model.brand} size={17} label={null} />
                    ) : (
                      <SpeedGust speed={model.speed ?? "balanced"} />
                    )}
                    <span className="bora-model__name">{model.name}</span>
                    {model.provider && <span className="bora-model__provider">{model.provider}</span>}
                    {checked && (
                      <svg className="bora-model__check" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M3 8.6c1.9.3 2.9 1.5 3.5 3.4C7.6 7.9 9.7 5.2 13 3.8" />
                      </svg>
                    )}
                  </span>
                  {model.description && <span className="bora-model__desc">{model.description}</span>}
                  <span className="bora-model__tags">
                    {model.speed && <Badge tone={model.speed === "deep" ? "info" : "neutral"}>{SPEED_LABEL[model.speed]}</Badge>}
                    {model.contextWindow && <span className="bora-model__stat">{compact(model.contextWindow)} ctx</span>}
                    {model.cost && <span className="bora-model__stat">{model.cost}</span>}
                    {model.capabilities?.map((cap) => (
                      <span key={cap} className="bora-model__cap">{cap}</span>
                    ))}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>
    </>
  );
}

/** Wind-gust cadence representing model speed when no brand mark is set. */
function SpeedGust({ speed }: { speed: "fast" | "balanced" | "deep" }) {
  const count = speed === "fast" ? 3 : speed === "balanced" ? 2 : 1;
  return (
    <svg className="bora-model__gust" viewBox="0 0 20 16" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => {
        const y = 8 + (i - (count - 1) / 2) * 4.2;
        return <path key={i} d={`M2 ${y}c3.5-2.2 6.5 2.2 10 0s4.5-1.5 6 0`} />;
      })}
    </svg>
  );
}

const SPEED_LABEL = { fast: "Fast", balanced: "Balanced", deep: "Deep" } as const;
const fold = (text: string) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
const compact = (value: number) => new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 0 }).format(value);

const css = `
.bora-model, .bora-model__trigger {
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
:where(.dark, [data-theme="dark"]) .bora-model, :where(.dark, [data-theme="dark"]) .bora-model__trigger {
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
.bora-model__trigger { display: inline-flex; align-items: center; gap: 7px; max-width: 100%; height: 34px; margin: 0; padding: 0 11px; border: 0; border-radius: var(--_radius); background: var(--_surface); color: var(--_ink); box-shadow: var(--_shadow); font-family: inherit; font-size: 13px; font-weight: 500; cursor: pointer; transition: background-color 200ms var(--_ease), box-shadow 260ms var(--_ease), transform 220ms var(--_ease); }
.bora-model__trigger:focus-visible { outline: 2px solid var(--_focus); outline-offset: 2px; }
.bora-model__trigger:disabled { opacity: 0.5; cursor: not-allowed; }
.bora-model__gust { flex: none; width: 18px; height: 14px; color: var(--_muted); }
.bora-model__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.bora-model__current { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bora-model__ctx { color: var(--_muted); font-size: 11px; font-variant-numeric: tabular-nums; }
.bora-model__chev { flex: none; width: 15px; height: 15px; color: var(--_muted); }
.bora-model { position: fixed; inset: auto; box-sizing: border-box; width: min(370px, 100vw - 16px); max-height: min(460px, 100dvh - 16px); margin: 0; padding: 0; overflow: hidden; border: 0; border-radius: 16px; background: var(--_surface); color: var(--_ink); box-shadow: var(--_shadow-float); font-size: 13px; line-height: 20px; }
.bora-model:popover-open, .bora-model[data-open] { display: grid; grid-template-rows: auto minmax(0, 1fr); animation: bora-model-in 220ms var(--_ease); }
.bora-model__search { display: flex; align-items: center; gap: 8px; padding: 10px 12px; border-bottom: 1px solid var(--_edge); color: var(--_muted); }
.bora-model__search input { flex: 1; min-width: 0; border: 0; outline: 0; background: none; color: var(--_ink); font: inherit; }
.bora-model__search input::placeholder { color: var(--_muted); }
.bora-model__list { display: grid; margin: 0; padding: 6px; overflow: auto; overscroll-behavior: contain; }
.bora-model__empty { margin: 0; padding: 18px 12px; color: var(--_muted); text-align: center; }
.bora-model__option { display: grid; gap: 4px; box-sizing: border-box; width: 100%; margin: 0; padding: 9px 10px; border-radius: 11px; color: inherit; font: inherit; text-align: start; cursor: pointer; transition: background-color 180ms var(--_ease); }
.bora-model__option[data-active] { background: var(--_subtle); }
.bora-model__option[aria-disabled="true"] { opacity: 0.5; cursor: not-allowed; }
.bora-model__row { display: flex; align-items: center; gap: 7px; }
.bora-model__name { font-weight: 550; }
.bora-model__provider { color: var(--_muted); font-size: 12px; }
.bora-model__check { flex: none; width: 15px; height: 15px; margin-inline-start: auto; color: var(--_ink); }
.bora-model__desc { color: var(--_muted); font-size: 12px; line-height: 17px; text-wrap: pretty; }
.bora-model__tags { display: flex; flex-wrap: wrap; align-items: center; gap: 5px 8px; margin-top: 2px; font-size: 11px; color: var(--_muted); font-variant-numeric: tabular-nums; }
.bora-model__stat { font-weight: 500; }
.bora-model__cap { padding: 1px 6px; border-radius: 6px; background: var(--_subtle); color: var(--_muted); }
@media (hover: hover) { .bora-model__trigger:hover:not(:disabled) { background: var(--_subtle); transform: translateY(-1px); box-shadow: var(--_shadow-float); } }
@media (pointer: coarse) { .bora-model__trigger { min-height: 44px; } }
@keyframes bora-model-in { from { opacity: 0; transform: scale(0.96) translateY(-4px); } }
@media (prefers-reduced-motion: reduce) {
  .bora-model__trigger, .bora-model__option { transition: none; transform: none; }
  .bora-model:popover-open, .bora-model[data-open] { animation: none; }
}
`;
