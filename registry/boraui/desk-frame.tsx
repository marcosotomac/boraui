"use client";

import { useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { PersonMark } from "./person-mark";

const glyphs = {
  home: <><path d="M3.5 8.7 10 3.5l6.5 5.2V15a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 15Z" /><path d="M8 16.5v-4.5h4v4.5" /></>,
  inbox: <><path d="M3 11.5 5.2 4.5h9.6L17 11.5V15a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Z" /><path d="M3 11.5h4c.3 1.7 1.4 2.5 3 2.5s2.7-.8 3-2.5h4" /></>,
  money: <><rect x="2.5" y="5" width="15" height="10.5" rx="2" /><circle cx="10" cy="10.25" r="2.3" /><path d="M5.3 7.8v0M14.7 12.7v0" /></>,
  people: <><circle cx="7.5" cy="7" r="2.8" /><path d="M2.5 16c.3-3 2.2-4.6 5-4.6s4.7 1.6 5 4.6" /><path d="M12.7 4.5a2.7 2.7 0 0 1 0 5M14.5 11.9c1.8.5 2.8 1.9 3 4.1" /></>,
  person: <><circle cx="10" cy="6.8" r="3.2" /><path d="M4 16.5c.4-3.3 2.6-5.1 6-5.1s5.6 1.8 6 5.1" /></>,
  send: <><path d="M16.8 3.2 8.7 11.3" /><path d="M16.8 3.2 11.7 16.8l-3-5.5-5.5-3Z" /></>,
  calendar: <><rect x="3" y="4.5" width="14" height="12.5" rx="2.2" /><path d="M3 8.5h14M6.8 2.8v3M13.2 2.8v3" /></>,
  clock: <><circle cx="10" cy="10" r="7" /><path d="M10 6v4.2l2.8 1.7" /></>,
  link: <><path d="M8.3 11.7a3 3 0 0 0 4.3 0l2.8-2.8a3 3 0 0 0-4.3-4.3l-1 1" /><path d="M11.7 8.3a3 3 0 0 0-4.3 0l-2.8 2.8a3 3 0 0 0 4.3 4.3l1-1" /></>,
  target: <><circle cx="10" cy="10" r="7" /><circle cx="10" cy="10" r="3.5" /><path d="M10 10v0" /></>,
  layers: <><path d="m10 3 7 3.7-7 3.7-7-3.7Z" /><path d="m3.5 10.2 6.5 3.4 6.5-3.4M3.5 13.6 10 17l6.5-3.4" /></>,
  bug: <><path d="M6 8.5h8V12a4 4 0 0 1-8 0ZM7.2 8.5a2.8 2.8 0 0 1 5.6 0" /><path d="M6 11H3M17 11h-3M6.3 14 4 16M13.7 14l2.3 2M6 8.5 4 6.5M14 8.5l2-2M10 8.5V16" /></>,
  flag: <path d="M4.5 17.5V3.5c3.5-1.5 6 1.7 11 0v8c-5 1.7-7.5-1.5-11 0" />,
  chart: <><path d="M3 3.5V15a1.5 1.5 0 0 0 1.5 1.5H17" /><path d="m6 12 3.3-4 2.7 2.3 4.5-5.3" /></>,
  shield: <path d="M10 2.8 16.3 5v4.7c0 3.6-2.4 6.2-6.3 7.5-3.9-1.3-6.3-3.9-6.3-7.5V5Z" />,
  key: <><circle cx="7" cy="13" r="3.5" /><path d="m9.6 10.4 6.7-6.7M13.3 6.7l2.5 2.5" /></>,
  bell: <><path d="M5 14V9a5 5 0 0 1 10 0v5l1.2 1.5H3.8Z" /><path d="M8.3 17.5h3.4" /></>,
  book: <><path d="M10 5.5C8.5 4.2 6 3.8 3 4v11.5c3-.2 5.5.2 7 1.5 1.5-1.3 4-1.7 7-1.5V4c-3-.2-5.5.2-7 1.5Z" /><path d="M10 5.5V17" /></>,
  ticket: <><path d="M3 5.5h14V8a2 2 0 0 0 0 4v2.5H3V12a2 2 0 0 0 0-4Z" /><path d="M11.8 5.5v1.5M11.8 9.3v1.5M11.8 13v1.5" /></>,
  phone: <path d="M6.7 3 8.5 7 6.8 8.5c.9 2 2.6 3.8 4.7 4.7L13 11.5l4 1.8c.2 2-1 3.7-3 3.7C8.3 17 3 11.7 3 6c0-2 1.7-3.2 3.7-3Z" />,
  bot: <><rect x="3.5" y="6.5" width="13" height="9.5" rx="3" /><path d="M10 6.5V3.5M7.7 10.5v1.5M12.3 10.5v1.5M1.5 10.5v2M18.5 10.5v2" /></>,
  pulse: <path d="M2 10.5h3.5L8 4l4 12.5 2.3-6H18" />,
  route: <><circle cx="5" cy="4.8" r="2" /><circle cx="15" cy="15.2" r="2" /><path d="M7 4.8h5.5a2.6 2.6 0 0 1 0 5.2h-5a2.6 2.6 0 0 0 0 5.2H13" /></>,
  scale: <><path d="M10 3.5v13M6 16.5h8M4 5.5h12" /><path d="M4 5.5 1.8 11h4.4ZM16 5.5 13.8 11h4.4Z" /></>,
  alarm: <><path d="M5.5 15v-4.5a4.5 4.5 0 0 1 9 0V15M3.5 15h13v2h-13Z" /><path d="M10 3.5V2M3.8 5.5 2.7 4.5M16.2 5.5l1.1-1" /></>,
  sliders: <><path d="M3 6h7M14.5 6H17M3 14h2.5M10 14h7" /><circle cx="12.3" cy="6" r="2.2" /><circle cx="7.7" cy="14" r="2.2" /></>,
  building: <><path d="M4 17V4.5A1.5 1.5 0 0 1 5.5 3h5A1.5 1.5 0 0 1 12 4.5V17M12 8h3a1.5 1.5 0 0 1 1.5 1.5V17M2.5 17h15" /><path d="M7 6.5h2M7 9.8h2M7 13h2" /></>,
  warning: <><path d="m10 3.2 7.5 13h-15Z" /><path d="M10 8.2v3.6M10 14v0" /></>,
  search: <><circle cx="9" cy="9" r="5.5" /><path d="m13.2 13.2 3.6 3.6" /></>,
  plus: <path d="M10 4v12M4 10h12" />,
  chat: <path d="M4.5 4h11A1.5 1.5 0 0 1 17 5.5v7a1.5 1.5 0 0 1-1.5 1.5H9.5L6 17v-3H4.5A1.5 1.5 0 0 1 3 12.5v-7A1.5 1.5 0 0 1 4.5 4Z" />,
  folder: <path d="M3 6a1.5 1.5 0 0 1 1.5-1.5h3.3L9.5 6.5h6A1.5 1.5 0 0 1 17 8v6.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 3 14.5Z" />,
  down: <path d="m6 8 4 4 4-4" />,
  check: <path d="m4.5 10.5 3.8 3.8 7.2-8" />,
  back: <path d="M7.5 5 4 8.5 7.5 12M4 8.5h7.5a4 4 0 0 1 0 8H8" />,
  lock: <><rect x="4" y="9" width="12" height="8" rx="2" /><path d="M6.8 9V6.5a3.2 3.2 0 0 1 6.4 0V9" /></>,
};
export type DeskIconName = keyof typeof glyphs;
/** The line icons of the frame, 20 by 20. */
export const DeskIcon = ({ name, size = 18 }: { name: DeskIconName; size?: number }) => <svg className="bora-desk__glyph" viewBox="0 0 20 20" width={size} height={size} aria-hidden="true">{glyphs[name]}</svg>;

export type DeskPlace = { id: string; label: string; icon?: DeskIconName | ReactNode; count?: number; /** A dot instead of an icon. */ dot?: string; note?: string };
export type DeskFrameProps = {
  brand: { name: string; logo: ReactNode };
  /** The company or team that is open. */
  team?: { name: string; note?: string };
  nav: DeskPlace[];
  groups?: { label: string; items: DeskPlace[] }[];
  current: string;
  onNavigate?: (id: string) => void;
  /** Something that fills up, at the bottom. */
  meter?: { label: string; value: string; of?: string; part: number };
  person: { name: string; role: string };
  /** What the page is called, or the way to it. */
  title: ReactNode;
  /** A few quiet words beside the title. */
  note?: ReactNode;
  tools?: ReactNode;
  /** The one color of the app. */
  accent?: string;
  /** Follows the page if you leave it out. */
  tone?: "light" | "dark";
  children: ReactNode;
  className?: string;
};

/** The frame of a dense app: places on the left, one clear sheet for the work, and a single color for everything that matters. */
export function DeskFrame({ brand, team, nav, groups = [], current, onNavigate, meter, person, title, note, tools, accent = "#b5452b", tone, children, className }: DeskFrameProps) {
  const id = useId(), side = useRef<HTMLElement>(null), [mark, setMark] = useState<{ x: number; y: number; w: number; h: number }>();
  useLayoutEffect(() => {
    const place = () => { const el = side.current?.querySelector<HTMLElement>("[aria-current]"); setMark(el ? { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight } : undefined); };
    place();
    const watch = new ResizeObserver(place);
    watch.observe(side.current!);
    return () => watch.disconnect();
  }, [current, nav.length]);
  const place = (one: DeskPlace) => <li key={one.id}><button type="button" aria-current={one.id === current ? "page" : undefined} onClick={() => onNavigate?.(one.id)}>{one.dot ? <i className="bora-desk__dot" style={{ background: one.dot }} /> : one.icon && <span className="bora-desk__icon">{typeof one.icon === "string" && one.icon in glyphs ? <DeskIcon name={one.icon as DeskIconName} /> : one.icon}</span>}<span>{one.label}</span>{(one.count !== undefined || one.note) && <small>{one.count ?? one.note}</small>}</button></li>;
  return (
    <div data-theme={tone} className="bora-desk__tone">
      <style href="bora-desk-frame" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-desk ${className}` : "bora-desk"} data-tone={tone} style={{ "--_accent": accent } as CSSProperties}>
        <aside ref={side} className="bora-desk__side">
          <div className="bora-desk__brand"><span aria-hidden="true">{brand.logo}</span><strong>{brand.name}</strong></div>
          {team && <div className="bora-desk__team"><p><strong>{team.name}</strong>{team.note && <span>{team.note}</span>}</p><svg viewBox="0 0 12 18" width="10" height="15" aria-hidden="true"><path d="m2.5 6.5 3.5-3.5 3.5 3.5M2.5 11.5 6 15l3.5-3.5" /></svg></div>}
          <nav aria-label={brand.name}>
            {mark && <i className="bora-desk__mark" style={{ width: mark.w, height: mark.h, transform: `translate(${mark.x}px, ${mark.y}px)` }} />}
            <ul>{nav.map(place)}</ul>
            {groups.map((group) => <div key={group.label}><p id={`${id}${group.label}`}>{group.label}</p><ul aria-labelledby={`${id}${group.label}`}>{group.items.map(place)}</ul></div>)}
          </nav>
          <div className="bora-desk__end">
            {meter && <div className="bora-desk__meter"><p><span>{meter.label}</span><span>{Math.round(meter.part * 100)}%</span></p><strong>{meter.value}{meter.of && <small> / {meter.of}</small>}</strong><i><b style={{ width: `${meter.part * 100}%` }} /></i></div>}
            <div className="bora-desk__person"><PersonMark name={person.name} size={34} label={null} /><p><strong>{person.name}</strong><span>{person.role}</span></p></div>
          </div>
        </aside>
        <section className="bora-desk__sheet" aria-labelledby={`${id}t`}>
          <header><h2 id={`${id}t`}>{title}</h2>{note && <span>{note}</span>}{tools && <div>{tools}</div>}</header>
          <div className="bora-desk__body">{children}</div>
        </section>
      </div>
    </div>
  );
}

const css = `
.bora-desk {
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
:where(.dark, [data-theme="dark"]) .bora-desk {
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
.bora-desk__tone { width: 100%; height: 100%; min-width: 0; container-type: inline-size; }
.bora-desk { --_raise: color-mix(in srgb, var(--_accent) 14%, transparent); --_hair: color-mix(in srgb, var(--_ink) 9%, transparent); box-sizing: border-box; display: grid; grid-template-columns: 224px minmax(0, 1fr); width: 100%; height: 100%; min-height: 760px; padding: 7px; background: color-mix(in srgb, var(--_accent) 6%, #f3f2ef); color: var(--_ink); font-size: 13.5px; line-height: 19px; letter-spacing: -0.006em; font-variant-numeric: tabular-nums; -webkit-font-smoothing: antialiased; }
:where(.dark, [data-theme="dark"]) .bora-desk { background: #0c0c0d; }
.bora-desk[data-tone="light"], .bora-desk[data-tone="light"] [class^="bora-"] { --_ink: #18181b; --_muted: #64646b; --_surface: #fff; --_subtle: rgb(24 24 27 / 0.05); --_edge: rgb(0 0 0 / 0.08); --_line: #8c8c94; --_primary: #18181b; --_on-primary: #fafafa; --_danger: #b42318; --_success: #18794e; --_warning: #8a5a00; }
.bora-desk[data-tone="light"] { background: color-mix(in srgb, var(--_accent) 6%, #f3f2ef); color-scheme: light; }
.bora-desk[data-tone="dark"] { --_ink: #f1f1f3; --_muted: #9b9ba3; --_surface: #131314; --_subtle: rgb(255 255 255 / 0.065); --_edge: rgb(255 255 255 / 0.09); --_primary: #f1f1f3; --_on-primary: #18181b; }
.bora-desk :is(p, h2, h3, ul, ol, dl, dd) { margin: 0; padding: 0; list-style: none; }
.bora-desk button { margin: 0; padding: 0; border: 0; background: none; color: inherit; font: inherit; letter-spacing: inherit; text-align: inherit; cursor: pointer; }
.bora-desk :is(button, [tabindex], input, textarea):focus-visible { outline: 2px solid var(--_focus); outline-offset: 2px; }
.bora-desk__glyph { display: block; flex: none; fill: none; stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; }
.bora-desk__side { position: relative; display: flex; flex-direction: column; min-width: 0; padding: 12px 13px 9px 7px; }
.bora-desk__brand { display: flex; align-items: center; gap: 10px; min-height: 34px; padding: 0 9px 10px; font-size: 16px; }
.bora-desk__brand > span { display: grid; color: var(--_accent); }
.bora-desk strong { font-weight: 560; }
.bora-desk__team { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; padding: 9px 12px; border-radius: 13px; background: color-mix(in srgb, var(--_surface) 66%, transparent); box-shadow: 0 0 0 1px var(--_edge); }
.bora-desk__team p, .bora-desk__person p { display: grid; min-width: 0; line-height: 17px; }
.bora-desk__team span, .bora-desk__person p span { color: var(--_muted); font-size: 12px; }
.bora-desk__team svg { fill: none; stroke: var(--_muted); stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; }
.bora-desk__side nav ul { display: grid; gap: 1px; }
.bora-desk__side nav div > p { padding: 19px 10px 6px; color: var(--_muted); font-size: 12px; }
.bora-desk__side nav button { position: relative; display: flex; align-items: center; gap: 10px; width: 100%; height: 34px; padding: 0 10px; border-radius: 10px; transition: background-color 200ms; }
.bora-desk__side nav button:hover:not([aria-current]) { background: var(--_subtle); }
.bora-desk__side nav button > span:not(.bora-desk__icon) { overflow: hidden; flex: 1; text-overflow: ellipsis; white-space: nowrap; }
.bora-desk__icon { color: var(--_muted); transition: color 240ms; }
.bora-desk__side [aria-current] { font-weight: 540; }
.bora-desk__side [aria-current] .bora-desk__icon { color: var(--_accent); }
.bora-desk__side small { color: var(--_muted); font-size: 12px; font-weight: 450; }
.bora-desk__mark { position: absolute; top: 0; left: 0; border-radius: 10px; background: var(--_surface); box-shadow: 0 0 0 1px var(--_edge), 0 2px 5px -2px rgb(0 0 0 / 0.12); transition: transform 480ms var(--_ease), width 480ms var(--_ease); }
[data-tone="dark"] .bora-desk__mark { background: rgb(255 255 255 / 0.085); box-shadow: none; }
.bora-desk__dot { flex: none; width: 7px; height: 7px; margin: 0 5px; border-radius: 50%; }
.bora-desk__end { display: grid; gap: 11px; margin-top: auto; padding-top: 14px; }
.bora-desk__meter { padding: 11px 12px 13px; border-radius: 14px; background: color-mix(in srgb, var(--_surface) 66%, transparent); box-shadow: 0 0 0 1px var(--_edge); }
.bora-desk__meter p { display: flex; justify-content: space-between; color: var(--_muted); font-size: 12px; }
.bora-desk__meter > strong { display: block; margin: 3px 0 8px; font-size: 14.5px; }
.bora-desk__meter small { color: var(--_muted); font-size: inherit; font-weight: 420; }
.bora-desk__meter > i { display: block; height: 4px; overflow: hidden; border-radius: 2px; background: var(--_hair); }
.bora-desk__meter b { display: block; height: 100%; border-radius: 2px; background: var(--_accent); transition: width 700ms var(--_ease); }
.bora-desk__person { display: flex; align-items: center; gap: 10px; padding: 0 6px; }
.bora-desk__sheet { display: flex; flex-direction: column; min-width: 0; overflow: hidden; border-radius: 18px; background: var(--_surface); box-shadow: 0 0 0 1px var(--_edge), 0 1px 3px rgb(0 0 0 / 0.04), 0 14px 32px -22px rgb(0 0 0 / 0.24); }
.bora-desk__sheet > header { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 11px; min-height: 40px; padding: 15px 22px 13px; }
.bora-desk__sheet > header h2 { font-size: 21px; font-weight: 560; letter-spacing: -0.03em; line-height: 28px; }
.bora-desk__sheet > header > span { padding-top: 3px; color: var(--_muted); }
.bora-desk__sheet > header > div { display: flex; flex-wrap: wrap; align-items: center; gap: 7px; margin-left: auto; }
.bora-desk__body { flex: 1; min-height: 0; overflow: auto; }
.bora-desk .bora-desk__btn { display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 34px; padding: 0 13px; border-radius: 17px; background: var(--_surface); box-shadow: 0 0 0 1px var(--_edge), 0 1px 2px rgb(0 0 0 / 0.05); font-weight: 520; white-space: nowrap; transition: scale 260ms var(--_ease), background-color 200ms, opacity 240ms; }
.bora-desk .bora-desk__btn:hover { background: color-mix(in srgb, var(--_ink) 4%, var(--_surface)); }
.bora-desk .bora-desk__btn:active { scale: 0.96; }
.bora-desk .bora-desk__btn[data-main] { background: var(--_primary); color: var(--_on-primary); box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.18), 0 6px 12px -6px rgb(0 0 0 / 0.4); }
.bora-desk .bora-desk__btn[data-main]:hover { background: color-mix(in srgb, var(--_primary) 88%, var(--_surface)); }
.bora-desk .bora-desk__btn:disabled { opacity: 0.5; cursor: default; }
.bora-desk__card { min-width: 0; padding: 15px 18px 17px; border-radius: 19px; box-shadow: 0 0 0 1px var(--_edge); }
.bora-desk__card > header { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 9px; min-height: 28px; margin-bottom: 10px; }
.bora-desk h3 { font-size: 15px; font-weight: 560; letter-spacing: -0.015em; }
.bora-desk__card > header > span { color: var(--_muted); }
.bora-desk__card > header > :nth-child(2):is(span) { flex: 1; }
.bora-desk__state { display: inline-flex; align-items: center; gap: 7px; white-space: nowrap; }
.bora-desk__state::before { content: ""; flex: none; width: 7px; height: 7px; border-radius: 50%; background: var(--_tone, var(--_line)); }
.bora-desk [data-tone="good"] { --_tone: var(--_success); } .bora-desk [data-tone="bad"] { --_tone: var(--_danger); } .bora-desk [data-tone="wait"] { --_tone: #dd9a35; } .bora-desk [data-tone="main"] { --_tone: var(--_accent); }
@container (max-width: 860px) {
  .bora-desk { grid-template-columns: minmax(0, 1fr); grid-template-rows: auto 1fr; height: auto; }
  .bora-desk__side { padding: 6px 6px 9px; }
  .bora-desk__brand { padding: 0 6px 6px; }
  .bora-desk__side :is(.bora-desk__team, .bora-desk__end, nav > div) { display: none; }
  .bora-desk__side nav { overflow: auto hidden; scrollbar-width: none; margin: 0 -6px; padding: 2px 6px; }
  .bora-desk__side nav ul { display: flex; width: max-content; }
  .bora-desk__side nav button { height: 40px; }
  .bora-desk__side nav { position: relative; }
  .bora-desk__sheet > header { padding: 14px 16px 10px; }
  .bora-desk__sheet > header > div { max-width: 100%; }
  .bora-desk__sheet > header > h2 { flex: 1; }
  .bora-desk__sheet > header > span { order: 3; width: 100%; margin-top: -7px; padding: 0; }
  .bora-desk__card { padding: 14px 15px 15px; }
  .bora-desk__body { overflow: visible; }
}
@container (max-width: 560px) {
  .bora-desk__card > header > :nth-child(2):is(span):not(:last-child) { order: 3; flex: 1 0 100%; }
  .bora-desk__card > header > h3 { flex: 1; }
  .bora-desk__card > header > span:last-child { flex: 0 1 auto; text-align: right; }
}
@media (prefers-reduced-motion: reduce) { .bora-desk, .bora-desk *, .bora-desk__meter b { transition: none !important; } }
`;
