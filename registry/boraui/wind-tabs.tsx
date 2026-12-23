"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";

export type WindTab = {
  id: string;
  label: string;
  /** How many things wait inside. */
  count?: number;
  icon?: ReactNode;
  panel: ReactNode;
};

export type WindTabsProps = {
  /** What the tabs are about, for screen readers. */
  label: string;
  tabs: WindTab[];
  value: string;
  onChange: (id: string) => void;
  className?: string;
};

/** Tabs whose marker fills like a sail on its way, and panels that come in from the side you are heading to. */
export function WindTabs({ label, tabs, value, onChange, className }: WindTabsProps) {
  const id = useId();
  const list = useRef<HTMLDivElement>(null);
  const [sail, setSail] = useState<{ left: number; right: number }>();
  const index = Math.max(0, tabs.findIndex((tab) => tab.id === value));
  // Where it came from decides which edge leads
  const [trip, setTrip] = useState({ to: index, way: "none" });
  if (trip.to !== index) setTrip({ to: index, way: index > trip.to ? "next" : "back" });

  const measure = () => {
    const tab = list.current!.querySelectorAll<HTMLElement>('[role="tab"]')[index];
    if (tab?.offsetWidth) setSail({ left: tab.offsetLeft, right: list.current!.scrollWidth - tab.offsetLeft - tab.offsetWidth });
  };
  useLayoutEffect(measure, [index, tabs.length]);
  useEffect(() => {
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(list.current!);
    for (const tab of list.current!.querySelectorAll('[role="tab"]')) observer.observe(tab);
    return () => observer.disconnect();
  }, [index, tabs.length]);

  const go = (to: number) => {
    const next = tabs[(to + tabs.length) % tabs.length];
    onChange(next.id);
    const button = list.current!.querySelectorAll<HTMLElement>('[role="tab"]')[tabs.indexOf(next)];
    button.focus();
    button.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  };

  return (
    <>
      <style href="bora-wind-tabs" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-tabs ${className}` : "bora-tabs"} data-way={trip.way}>
        <div className="bora-tabs__bar">
          <div
            ref={list}
            role="tablist"
            aria-label={label}
            onKeyDown={(event) => {
              const to = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1 }[event.key];
              if (to === undefined) return;
              event.preventDefault();
              go(to);
            }}
          >
            {sail && <span key={trip.to} className="bora-tabs__gust" aria-hidden="true" style={sail} />}
            {sail && <span className="bora-tabs__sail" aria-hidden="true" style={sail} />}
            {tabs.map((tab, at) => (
              <button key={tab.id} type="button" role="tab" id={`${id}-${tab.id}`} aria-selected={at === index} aria-controls={`${id}-panel`} tabIndex={at === index ? 0 : -1} data-bare={!sail || undefined} onClick={() => onChange(tab.id)}>
                {tab.icon}{tab.label}{tab.count !== undefined && <small>{tab.count}</small>}
              </button>
            ))}
          </div>
        </div>
        <div key={tabs[index].id} role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-${tabs[index].id}`} tabIndex={0}>{tabs[index].panel}</div>
      </div>
    </>
  );
}

const css = `
.bora-tabs {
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
:where(.dark, [data-theme="dark"]) .bora-tabs {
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
.bora-tabs { width: 100%; min-width: 0; color: var(--_ink); font-size: 15px; line-height: 22px; text-align: start; }
.bora-tabs__bar { overflow: auto clip; padding: 4px; border-radius: 24px 10px 24px 10px; background: var(--_subtle); scrollbar-width: none; }
.bora-tabs__bar::-webkit-scrollbar { display: none; }
.bora-tabs [role="tablist"] { position: relative; display: flex; width: max-content; min-width: 100%; }
.bora-tabs [role="tab"] { position: relative; display: inline-flex; flex: 1; align-items: center; justify-content: center; gap: 8px; min-height: 40px; padding: 0 clamp(12px, 3vw, 18px); border: 0; border-radius: 20px 7px 20px 7px; background: none; color: var(--_muted); font: inherit; font-weight: 500; white-space: nowrap; cursor: pointer; transition: color 260ms; }
.bora-tabs [role="tab"][aria-selected="true"] { color: var(--_ink); }
.bora-tabs [role="tab"][data-bare][aria-selected="true"] { background: var(--_surface); }
.bora-tabs :is([role="tab"], [role="tabpanel"]):focus-visible { outline: 2px solid var(--_focus); outline-offset: -2px; }
.bora-tabs small { min-width: 10px; color: var(--_muted); font-size: 13px; font-weight: 400; font-variant-numeric: tabular-nums; }
.bora-tabs__sail { position: absolute; inset-block: 0; border-radius: 20px 7px 20px 7px; background: var(--_surface); box-shadow: var(--_shadow); }
/* The leading edge leaves first and the other one catches up */
.bora-tabs[data-way="next"] .bora-tabs__sail { transition: right 260ms cubic-bezier(0.3, 0.9, 0.4, 1), left 560ms cubic-bezier(0.3, 1.25, 0.5, 1); animation: bora-tabs-fill-next 560ms var(--_ease); }
.bora-tabs[data-way="back"] .bora-tabs__sail { transition: left 260ms cubic-bezier(0.3, 0.9, 0.4, 1), right 560ms cubic-bezier(0.3, 1.25, 0.5, 1); animation: bora-tabs-fill-back 560ms var(--_ease); }
.bora-tabs__gust { position: absolute; inset-block: 50% auto; height: 9px; margin-top: -4px; opacity: 0; background: no-repeat 50% / 100% 100% url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 12' fill='none' stroke='%2385858d' stroke-width='1.400' stroke-linecap='round'%3E%3Cpath d='M2 4c14-4 26 4 40 1s22-3 30 0M14 10c10-2 20 1 34-1'/%3E%3C/svg%3E"); }
.bora-tabs[data-way="next"] .bora-tabs__gust { animation: bora-tabs-gust-next 520ms ease-out; }
.bora-tabs[data-way="back"] .bora-tabs__gust { animation: bora-tabs-gust-back 520ms ease-out; }
.bora-tabs [role="tabpanel"] { min-width: 0; margin-top: 16px; border-radius: 10px; }
.bora-tabs[data-way="next"] [role="tabpanel"] { animation: bora-tabs-next 480ms var(--_ease); }
.bora-tabs[data-way="back"] [role="tabpanel"] { animation: bora-tabs-back 480ms var(--_ease); }
@keyframes bora-tabs-fill-next { 35% { border-radius: 7px 26px 26px 7px; } }
@keyframes bora-tabs-fill-back { 35% { border-radius: 26px 7px 7px 26px; } }
@keyframes bora-tabs-gust-next { 0% { opacity: 0; transform: translateX(-90%); } 40% { opacity: 0.7; } 100% { opacity: 0; transform: translateX(-20%); } }
@keyframes bora-tabs-gust-back { 0% { opacity: 0; transform: translateX(90%); } 40% { opacity: 0.7; } 100% { opacity: 0; transform: translateX(20%); } }
@keyframes bora-tabs-next { from { opacity: 0; transform: translateX(22px); } }
@keyframes bora-tabs-back { from { opacity: 0; transform: translateX(-22px); } }
@media (prefers-reduced-motion: reduce) { .bora-tabs * { animation: none !important; transition: none !important; } }
`;
