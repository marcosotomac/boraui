"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as Press, type ReactNode } from "react";
import { AppDock, type DockItem } from "./app-dock";
import { SilkGradient, type SilkLook } from "./silk-gradient";

export type MacWindow = {
  id: string;
  /** Name of the app, for the menu bar and the dock. */
  app: string;
  icon: ReactNode;
  /** The color of its tile in the dock. White if you leave it out. */
  tile?: string;
  /** What the title bar says. The name of the app if you leave it out. */
  title?: string;
  /** Turns the title bar into Safari's, with this address. */
  url?: string;
  /** Loads a page inside, in an iframe. Without it, the window shows its children. */
  src?: string;
  children?: ReactNode;
  /** Leaves the top to your app: its lights float over what you put inside, and any part with data-drag moves the window. */
  bare?: boolean;
  /** Darkens the title bar, for an app that is always dark. */
  tone?: "dark";
  width?: number;
  height?: number;
  /** Where it opens. Centered if you leave them out. */
  x?: number;
  y?: number;
  /** Starts closed, waiting in the dock. */
  closed?: boolean;
};

export type MacDesktopProps = {
  /** The last one opens in front. */
  windows: MacWindow[];
  /** More apps for the dock, after the ones that have a window. */
  dock?: DockItem[];
  /** Called with the apps of the dock that have no window. */
  onOpen?: (id: string) => void;
  /** Size of the screen, in its own pixels. All of it scales to fit its place. */
  width?: number;
  height?: number;
  /** Puts the screen in a laptop. */
  laptop?: boolean;
  /** The wallpaper, one of the looks of Silk Gradient. */
  look?: SilkLook;
  /** Any CSS background instead of a look. */
  wallpaper?: string;
  /** Fixes the clock, for pictures. It tells the real time if you leave it out. */
  time?: string;
  label?: string;
  className?: string;
};

type Place = { x?: number; y?: number; open: boolean; small?: boolean; full?: boolean };
type Entry = { label: string; run: () => void; on?: boolean; line?: boolean; off?: boolean };

const BAR = 32;
const DOCK = 82;
const BEZEL = 18;
const smooth = (v: number) => { const t = Math.min(1, Math.max(0, v)); return t * t * (3 - 2 * t); };

/** The way a window pours into the dock: first its foot narrows towards the app, then the rest follows it down. */
function pour(w: number, h: number, dx: number, dy: number, to: number): Keyframe[] {
  return Array.from({ length: 19 }, (_, i) => {
    const p = i / 18, foot = smooth(p / 0.5), fall = smooth((p - 0.2) / 0.8), pull = foot * (1 - fall * 0.8);
    const edge = (side: number) => Array.from({ length: 13 }, (_, k) => {
      const v = (side < 0 ? 12 - k : k) / 12, bend = smooth(v) * pull;
      const half = (w / 2) * (1 - bend * (1 - to / w)), middle = w / 2 + bend * Math.max(-w / 2 + half, Math.min(w / 2 - half, dx));
      return `${(middle + side * half).toFixed(1)}px ${(v * h).toFixed(1)}px`;
    });
    const scale = 1 - fall * (1 - to / w);
    return { offset: p, clipPath: p ? `polygon(${[...edge(1), ...edge(-1)].join(",")})` : "none", transform: `translate(${(dx * fall).toFixed(1)}px, ${(dy * fall).toFixed(1)}px) scale(${scale.toFixed(4)}, ${(1 - fall * (1 - to / h)).toFixed(4)})`, opacity: p > 0.86 ? (1 - p) / 0.14 : 1 };
  });
}

const line = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** A whole Mac on your page: windows that move, fill and pour into the dock, a menu bar that works, and Safari with real pages inside. */
export function MacDesktop({ windows, dock = [], onOpen, width = 1440, height = 900, laptop = false, look = "Dune", wallpaper, time, label = "Desktop", className }: MacDesktopProps) {
  const root = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState({ w: width, h: height, scale: 0 });
  const [places, setPlaces] = useState<Record<string, Place>>(() => Object.fromEntries(windows.map((win) => [win.id, { x: win.x, y: win.y, open: !win.closed }])));
  const [order, setOrder] = useState(() => windows.map((win) => win.id));
  const [moving, setMoving] = useState("");
  const [menu, setMenu] = useState(-1);
  const [pages, setPages] = useState<Record<string, number>>({});
  const [now, setNow] = useState(time ?? "");
  const entering = useRef<Record<string, "open" | "pour">>({});
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const edge = laptop ? BEZEL : 0;
  useLayoutEffect(() => {
    const box = root.current!;
    const measure = () => {
      const room = box.clientWidth;
      if (!room) return;
      const whole = document.fullscreenElement;
      // Full screen, it becomes a screen of that size instead of a bigger picture
      if (whole && whole.contains(box) && !laptop) setFit({ w: Math.max(innerWidth, 1100), h: innerHeight * Math.max(1, 1100 / innerWidth), scale: Math.min(1, innerWidth / 1100) });
      // On a phone the screen stands up, so what is inside can still be read
      else if (room < 560) setFit({ w: room / 0.62, h: (room / 0.62) * 1.5, scale: 0.62 * (room / (room + edge * 2 * 0.62)) });
      else setFit({ w: width, h: height, scale: room / (width + edge * 2) });
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(box);
    document.addEventListener("fullscreenchange", measure);
    return () => { watch.disconnect(); document.removeEventListener("fullscreenchange", measure); };
  }, [width, height, edge, laptop]);

  useEffect(() => {
    if (time) { setNow(time); return; }
    const tell = () => {
      const date = new Date();
      setNow(`${date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }).replaceAll(",", "")}  ${date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`);
    };
    tell();
    const every = setInterval(tell, 10_000);
    return () => clearInterval(every);
  }, [time]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  useEffect(() => {
    if (menu < 0) return;
    const away = (event: PointerEvent) => { if (!(event.target as Element).closest?.(".bora-macos__menus")) setMenu(-1); };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [menu]);

  const narrow = fit.w < 900;
  const change = (win: string, next: Partial<Place>) => setPlaces((all) => ({ ...all, [win]: { ...all[win], ...next } }));
  const raise = (win: string) => setOrder((all) => (all.at(-1) === win ? all : [...all.filter((one) => one !== win), win]));
  const shown = (win: string) => places[win]?.open && !places[win].small;
  const front = windows.find((win) => win.id === order.filter(shown).at(-1));
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const find = (win: string) => screen.current!.querySelector<HTMLElement>(`[data-window="${CSS.escape(win)}"]`)!;

  function box(win: MacWindow, i: number) {
    const place = places[win.id] ?? { open: false }, space = fit.h - BAR - DOCK;
    if (place.full || narrow) return { left: 0, top: BAR, width: fit.w, height: narrow ? space : fit.h - BAR };
    const w = Math.min(win.width ?? fit.w * 0.72, fit.w - 24), h = Math.min(win.height ?? space - 40, fit.h - BAR - 16);
    const step = (i - (windows.length - 1) / 2) * 26;
    const x = place.x ?? (fit.w - w) / 2 + (win.width && windows.length > 1 ? step : 0), y = place.y ?? BAR + Math.max(8, (space - h) / 2);
    return { left: Math.min(fit.w - 90, Math.max(90 - w, x)), top: Math.min(fit.h - 60, Math.max(BAR, y)), width: w, height: h };
  }

  /** From the window to its app in the dock. */
  function path(win: string) {
    const from = find(win), app = screen.current!.querySelectorAll(".bora-mac li")[windows.findIndex((one) => one.id === win)];
    const area = screen.current!.getBoundingClientRect(), to = app.getBoundingClientRect(), scale = area.width / fit.w;
    const w = from.offsetWidth, h = from.offsetHeight;
    return pour(w, h, (to.left + to.width / 2 - area.left) / scale - from.offsetLeft - w / 2, (to.top + to.height / 2 - area.top) / scale - from.offsetTop - h / 2, to.width / scale);
  }
  async function shrink(win: string) {
    const el = find(win);
    if (!calm()) await el.animate(path(win), { duration: 620, easing: "cubic-bezier(0.4, 0, 0.5, 1)" }).finished.catch(() => {});
    change(win, { small: true });
  }
  async function close(win: string) {
    if (!calm()) await find(win).animate([{}, { opacity: 0, transform: "scale(0.965)" }], { duration: 190, easing: "ease-in" }).finished.catch(() => {});
    change(win, { open: false, small: false, full: false });
  }
  function open(win: string) {
    const place = places[win];
    if (!place) { onOpen?.(win); return; }
    if (place.open && !place.small) { raise(win); return; }
    const show = () => { entering.current[win] = place.open ? "pour" : "open"; change(win, { open: true, small: false }); raise(win); };
    // A closed app hops once in the dock before its window appears
    if (place.open || calm()) show(); else timers.current.push(setTimeout(show, 640));
  }
  useLayoutEffect(() => {
    for (const [win, how] of Object.entries(entering.current)) {
      if (!shown(win)) continue;
      delete entering.current[win];
      if (calm()) continue;
      const el = find(win);
      if (how === "pour") el.animate(path(win), { duration: 560, direction: "reverse", easing: "cubic-bezier(0.5, 0, 0.6, 1)" });
      else el.animate([{ opacity: 0, transform: "scale(0.94)" }, { opacity: 1, transform: "none" }], { duration: 340, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
    }
  });

  function drag(event: Press<HTMLElement>, win: MacWindow, at: { left: number; top: number }) {
    if (event.button || narrow || places[win.id].full || (event.target as Element).closest("button, a, input")) return;
    const bar = event.currentTarget, scale = screen.current!.getBoundingClientRect().width / fit.w;
    const { clientX, clientY, pointerId } = event;
    bar.setPointerCapture(pointerId);
    const go = (next: PointerEvent) => { setMoving(win.id); change(win.id, { x: at.left + (next.clientX - clientX) / scale, y: Math.max(BAR, at.top + (next.clientY - clientY) / scale) }); };
    const end = () => { setMoving(""); bar.removeEventListener("pointermove", go); bar.removeEventListener("pointerup", end); bar.removeEventListener("pointercancel", end); };
    bar.addEventListener("pointermove", go);
    bar.addEventListener("pointerup", end);
    bar.addEventListener("pointercancel", end);
  }

  const reload = (win: string) => setPages((all) => ({ ...all, [win]: (all[win] ?? 0) + 1 }));
  const list: Entry[] = windows.map((win, i) => ({ label: win.title ?? win.app, run: () => open(win.id), on: win === front, line: !i && !!front }));
  const menus: { name: string; entries: Entry[] }[] = front ? [
    { name: front.app, entries: [{ label: `Hide ${front.app}`, run: () => void shrink(front.id) }, { label: `Quit ${front.app}`, run: () => void close(front.id), line: true }] },
    { name: "File", entries: [...(front.src ? [{ label: "Reload Page", run: () => reload(front.id) }] : []), { label: "Close Window", run: () => void close(front.id) }] },
    { name: "View", entries: [{ label: places[front.id].full ? "Back to Its Size" : "Fill the Screen", run: () => change(front.id, { full: !places[front.id].full }), off: narrow }] },
    { name: "Window", entries: [{ label: "Minimize", run: () => void shrink(front.id) }, { label: "Center", run: () => change(front.id, { x: undefined, y: undefined, full: false }), off: narrow }, ...list] },
  ] : [{ name: "Finder", entries: list }];

  function keys(event: KeyboardEvent<HTMLElement>) {
    const top = [...event.currentTarget.querySelectorAll<HTMLElement>("[aria-haspopup]")];
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    const at = menu < 0 ? top.indexOf(document.activeElement as HTMLElement) : menu;
    if (step) { event.preventDefault(); const next = (at + step + top.length) % top.length; if (menu >= 0) setMenu(next); top[next].focus(); return; }
    if (event.key === "Escape" && menu >= 0) { event.stopPropagation(); top[menu].focus(); setMenu(-1); return; }
    const down = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0;
    if (!down) return;
    event.preventDefault();
    if (menu < 0) { setMenu(at); return; }
    const items = [...event.currentTarget.querySelectorAll<HTMLElement>("[role=menuitem]:not(:disabled)")];
    items[(items.indexOf(document.activeElement as HTMLElement) + down + items.length + (down < 0 && !items.includes(document.activeElement as HTMLElement) ? 1 : 0)) % items.length]?.focus();
  }

  const full = front && (places[front.id].full || narrow);
  return (
    <>
      <style href="bora-mac-desktop" precedence="default">
        {css}
      </style>
      <div ref={root} role="group" aria-label={label} className={className ? `bora-macos ${className}` : "bora-macos"} data-laptop={laptop || undefined}
        style={{ "--w": fit.w, "--h": fit.h, "--edge": `${edge}px`, aspectRatio: `${fit.w + edge * 2} / ${fit.h + edge * 2 + (laptop ? 24 : 0)}` } as CSSProperties}>
        <div className="bora-macos__case" style={{ transform: `scale(${fit.scale})`, visibility: fit.scale ? undefined : "hidden" }}>
          <div ref={screen} className="bora-macos__glass" data-full={full || undefined}>
            {wallpaper ? <div className="bora-macos__paper" aria-hidden="true" style={{ background: wallpaper }} /> : <SilkGradient className="bora-macos__paper" look={look} speed={0} seed={3} />}

            {windows.map((win, i) => {
              const at = box(win, i), place = places[win.id], isFront = win === front;
              if (!place?.open) return null;
              const name = win.title ?? win.app;
              return (
                <section key={win.id} className="bora-macos__window" data-window={win.id} data-tone={win.tone} data-front={isFront || undefined} data-moving={moving === win.id || undefined} data-full={place.full || narrow || undefined} aria-label={name}
                  inert={place.small} style={{ ...at, zIndex: order.indexOf(win.id) + 1, visibility: place.small ? "hidden" : undefined }} onPointerDownCapture={() => raise(win.id)} onFocusCapture={() => raise(win.id)}>
                  <header data-web={!win.bare && (win.url || win.src) ? "" : undefined} data-bare={win.bare || undefined} onPointerDown={(event) => drag(event, win, at)} onDoubleClick={(event) => { if (!(event.target as Element).closest("button")) change(win.id, { full: !place.full }); }}>
                    <span className="bora-macos__lights">
                      <button type="button" aria-label={`Close ${name}`} onClick={() => void close(win.id)}><svg viewBox="0 0 12 12" aria-hidden="true"><path d="m3.6 3.6 4.8 4.8m0-4.8L3.6 8.4" /></svg></button>
                      <button type="button" aria-label={`Minimize ${name}`} onClick={() => void shrink(win.id)}><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.8 6h6.4" /></svg></button>
                      <button type="button" aria-label={`Fill the screen with ${name}`} aria-pressed={!!place.full} onClick={() => change(win.id, { full: !place.full })}><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3.4 7V3.4L8.6 8.6H5M8.6 5v3.6" data-solid="" /></svg></button>
                    </span>
                    {win.bare ? null : win.url || win.src ? <>
                      <svg className="bora-macos__tools" viewBox="0 0 92 20" width="92" height="20" aria-hidden="true" {...line}><rect x="1" y="3" width="18" height="14" rx="3.4" /><path d="M7.4 3v14M50 5l-5 5 5 5" /><path d="m73 5 5 5-5 5" opacity="0.4" /></svg>
                      <span className="bora-macos__address">
                        <svg viewBox="0 0 12 14" width="10" height="12" aria-hidden="true"><path d="M3 6V4a3 3 0 0 1 6 0v2" {...line} /><rect x="1.4" y="6" width="9.2" height="7" rx="1.8" fill="currentColor" /></svg>
                        <span>{(win.url ?? win.src!).replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}</span>
                        {win.src && <button type="button" aria-label="Reload the page" onClick={() => reload(win.id)}><svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true" {...line}><path d="M13 8a5 5 0 1 1-1.6-3.7L13 5.7M13 2.4v3.3H9.7" /></svg></button>}
                      </span>
                      <svg className="bora-macos__tools" viewBox="0 0 92 20" width="92" height="20" aria-hidden="true" {...line}><path d="M17 8.5h-2v9h12v-9h-2M21 12V2m-3.4 3.2L21 1.8l3.4 3.4M50 4v12M44 10h12" /><rect x="74" y="6" width="11" height="11" rx="2.6" /><path d="M78 3h7.4A2.6 2.6 0 0 1 88 5.6V13" /></svg>
                    </> : <strong>{name}</strong>}
                  </header>
                  <div className="bora-macos__body" onPointerDown={win.bare ? (event) => { if ((event.target as Element).closest("[data-drag]")) drag(event, win, at); } : undefined}>
                    {win.src ? <iframe key={pages[win.id] ?? 0} src={win.src} title={name} loading="lazy" style={{ pointerEvents: moving || !isFront ? "none" : undefined }} /> : win.children}
                  </div>
                </section>
              );
            })}

            <div className="bora-macos__bar">
              <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" /></svg>
              <div className="bora-macos__menus" role="menubar" aria-label="Menu bar" onKeyDown={keys}>
                {menus.map((one, i) => (
                  <div key={i} role="none" onPointerEnter={() => menu >= 0 && setMenu(i)}>
                    <button type="button" role="menuitem" aria-haspopup="menu" aria-expanded={menu === i} tabIndex={i === Math.max(0, menu) ? 0 : -1} onClick={() => setMenu(menu === i ? -1 : i)}>{one.name}</button>
                    {menu === i && (
                      <ul role="menu" aria-label={one.name}>
                        {one.entries.map((entry) => (
                          <li key={entry.label} role="none" data-line={entry.line || undefined}>
                            <button type="button" role="menuitem" tabIndex={-1} disabled={entry.off} onClick={() => { setMenu(-1); entry.run(); }}><span aria-hidden="true">{entry.on ? "✓" : ""}</span>{entry.label}</button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
              <span className="bora-macos__status">
                <svg viewBox="0 0 26 13" width="26" height="13" aria-hidden="true"><rect x="0.6" y="0.6" width="21.8" height="11.8" rx="3.6" fill="none" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.1" /><rect x="2.2" y="2.2" width="15" height="8.6" rx="2.2" fill="currentColor" /><path d="M24 4.4c1.3.3 1.3 3.9 0 4.2z" fill="currentColor" opacity="0.5" /></svg>
                <svg viewBox="0 0 18 13" width="17" height="13" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round"><path d="M1.3 4.5a11 11 0 0 1 15.4 0M4 7.5a7 7 0 0 1 10 0" /><path d="M7.2 10.3a2.7 2.7 0 0 1 3.6 0L9 12z" fill="currentColor" stroke="none" /></svg>
                <svg viewBox="0 0 16 14" width="16" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.3"><rect x="0.8" y="0.8" width="14.4" height="5.2" rx="2.6" /><rect x="0.8" y="8" width="14.4" height="5.2" rx="2.6" /><circle cx="3.5" cy="3.4" r="1.2" fill="currentColor" /><circle cx="12.5" cy="10.6" r="1.2" fill="currentColor" /></svg>
                <time suppressHydrationWarning>{now}</time>
              </span>
            </div>

            <AppDock className="bora-macos__dock" size={narrow ? 46 : 56} onOpen={open}
              items={[...windows.map((win) => ({ id: win.id, label: win.app, icon: win.icon, tile: win.tile, on: !!places[win.id]?.open })), ...dock]} />
            {laptop && <i className="bora-macos__notch" aria-hidden="true" />}
          </div>
          {laptop && <i className="bora-macos__base" aria-hidden="true" />}
        </div>
      </div>
    </>
  );
}

const css = `
.bora-macos {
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
:where(.dark, [data-theme="dark"]) .bora-macos {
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
.bora-macos { --_bar: #f6f5f3; --_glass: rgb(250 248 244 / 0.72); --_press: #1d5fae; position: relative; box-sizing: border-box; width: 100%; overflow: clip; border-radius: clamp(8px, 1.4cqw, 18px); font-size: 14px; line-height: 1.4; text-align: left; container-type: inline-size; user-select: none; }
.bora-macos[data-laptop] { overflow: visible; }
.bora-macos__case { position: absolute; top: 0; left: 0; box-sizing: border-box; width: calc(var(--w) * 1px + var(--edge) * 2); height: calc(var(--h) * 1px + var(--edge) * 2); padding: var(--edge); transform-origin: 0 0; }
.bora-macos[data-laptop] > .bora-macos__case { border-radius: 34px 34px 10px 10px; background: #0b0b0c; box-shadow: 0 0 0 2px #3c3c3f, 0 0 0 3px #131314, 0 60px 90px -50px rgb(0 0 0 / 0.55); }
.bora-macos__glass { position: relative; width: 100%; height: 100%; overflow: clip; isolation: isolate; background: #2b2723; color: var(--_ink); }
.bora-macos[data-laptop] .bora-macos__glass { border-radius: 17px 17px 3px 3px; }
.bora-macos__glass > .bora-macos__paper { position: absolute; inset: 0; z-index: -1; }
.bora-macos__window { position: absolute; box-sizing: border-box; overflow: clip; border-radius: 16px; background: var(--_surface); box-shadow: 0 0 0 0.5px rgb(0 0 0 / 0.28), 0 16px 34px -10px rgb(0 0 0 / 0.32); transform-origin: 50% 50%; transition: left 460ms var(--_ease), top 460ms var(--_ease), width 460ms var(--_ease), height 460ms var(--_ease), border-radius 300ms, box-shadow 300ms; }
.bora-macos__window[data-front] { box-shadow: 0 0 0 0.5px rgb(0 0 0 / 0.36), 0 38px 80px -18px rgb(0 0 0 / 0.56), 0 10px 26px -8px rgb(0 0 0 / 0.26); }
.bora-macos__window[data-tone="dark"] { --_bar: #171718; --_ink: #f1f1f3; --_muted: #9b9ba3; --_surface: #131314; --_edge: rgb(255 255 255 / 0.09); }
.bora-macos__window[data-moving] { transition: box-shadow 300ms; }
.bora-macos__window[data-full] { border-radius: 0; }
.bora-macos__window > header { position: absolute; inset: 0 0 auto; display: grid; grid-template-columns: 92px minmax(0, 1fr) 92px; align-items: center; height: 40px; padding: 0 16px; background: var(--_bar); box-shadow: inset 0 -1px 0 var(--_edge); color: var(--_muted); touch-action: none; }
.bora-macos__window > header[data-web] { grid-template-columns: 74px 92px minmax(0, 1fr) 92px; gap: 14px; height: 50px; }
.bora-macos__window > header > strong { overflow: hidden; color: var(--_ink); font-size: 13.5px; font-weight: 600; text-align: center; text-overflow: ellipsis; white-space: nowrap; }
.bora-macos__window:not([data-front]) > header > * { opacity: 0.6; }
.bora-macos__body { position: absolute; inset: 40px 0 0; overflow: auto; user-select: text; }
header[data-web] + .bora-macos__body { top: 50px; }
.bora-macos__window > header[data-bare] { z-index: 2; inset: 0 auto auto 0; display: flex; width: auto; height: 46px; padding: 0 0 0 18px; background: none; box-shadow: none; }
header[data-bare] + .bora-macos__body { top: 0; overflow: hidden; }
.bora-macos__body [data-drag] { touch-action: none; }
:is(.bora-macos__window:not([data-front]), [data-moving]) .bora-macos__body iframe { pointer-events: none; }
.bora-macos__body > iframe { display: block; width: 100%; height: 100%; border: 0; background: var(--_surface); }
.bora-macos__lights { display: flex; gap: 9px; }
.bora-macos__lights > button { position: relative; box-sizing: border-box; width: 13px; height: 13px; padding: 0; border: 0; border-radius: 50%; background: var(--_light, #ff5f57); box-shadow: inset 0 0 0 0.5px rgb(0 0 0 / 0.18); cursor: default; }
.bora-macos__lights > button::before { content: ""; position: absolute; inset: -11px -4.5px; }
.bora-macos__lights > button:nth-child(2) { --_light: #febc2e; }
.bora-macos__lights > button:nth-child(3) { --_light: #28c840; }
.bora-macos__lights svg { display: block; width: 100%; height: 100%; fill: none; stroke: rgb(0 0 0 / 0.62); stroke-width: 1.3; stroke-linecap: round; opacity: 0; }
.bora-macos__lights path[data-solid] { stroke-linejoin: round; stroke-width: 1.2; }
.bora-macos__lights:hover svg, .bora-macos__lights:focus-within svg { opacity: 1; }
.bora-macos__window:not([data-front]) .bora-macos__lights:not(:hover) > button { background: color-mix(in srgb, var(--_muted) 45%, transparent); }
.bora-macos__address { display: flex; align-items: center; justify-content: center; gap: 7px; justify-self: center; box-sizing: border-box; width: min(100%, 520px); height: 32px; padding: 0 12px; border-radius: 16px; background: var(--_subtle); color: var(--_ink); font-size: 13.5px; }
.bora-macos__address > svg { flex: none; opacity: 0.55; }
.bora-macos__address > span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bora-macos__address > button { display: grid; place-items: center; width: 26px; height: 26px; margin: 0 -6px 0 auto; padding: 0; border: 0; border-radius: 50%; background: none; color: var(--_muted); }
.bora-macos__address:has(> button) > svg { margin-left: auto; }
.bora-macos__address > button:hover { background: var(--_subtle); color: var(--_ink); }
.bora-macos__bar { position: absolute; inset: 0 0 auto; z-index: 900; display: flex; align-items: center; box-sizing: border-box; height: 32px; padding: 0 16px; color: #fff; font-size: 14px; text-shadow: 0 1px 4px rgb(0 0 0 / 0.4); transition: background-color 360ms; }
.bora-macos__bar > svg { flex: none; margin: -2px 8px 0 2px; filter: drop-shadow(0 1px 2px rgb(0 0 0 / 0.35)); }
.bora-macos__glass[data-full] > .bora-macos__bar { background: #1c1a18; }
.bora-macos__menus { display: flex; }
.bora-macos__menus > div { position: relative; }
.bora-macos__menus > div > button { height: 24px; padding: 0 11px; border: 0; border-radius: 7px; background: none; color: inherit; font: inherit; text-shadow: inherit; white-space: nowrap; }
.bora-macos__menus > div:first-child > button { font-weight: 650; }
.bora-macos__menus > div > button[aria-expanded="true"] { background: rgb(255 255 255 / 0.24); }
.bora-macos__menus ul { position: absolute; top: 28px; left: 0; min-width: 216px; margin: 0; padding: 6px; border-radius: 13px; background: var(--_glass); box-shadow: 0 0 0 0.5px rgb(0 0 0 / 0.24), inset 0 0 0 0.5px rgb(255 255 255 / 0.3), 0 18px 44px -8px rgb(0 0 0 / 0.42); -webkit-backdrop-filter: blur(30px) saturate(1.7); backdrop-filter: blur(30px) saturate(1.7); color: var(--_ink); list-style: none; text-shadow: none; animation: bora-macos-drop 160ms var(--_ease); }
.bora-macos__menus li[data-line] { margin-top: 6px; padding-top: 6px; border-top: 1px solid var(--_edge); }
.bora-macos__menus li > button { display: flex; align-items: center; width: 100%; height: 27px; padding: 0 12px 0 4px; border: 0; border-radius: 7px; background: none; color: inherit; font: inherit; white-space: nowrap; }
.bora-macos__menus li > button > span { width: 20px; font-size: 12px; text-align: center; }
.bora-macos__menus li > button:is(:hover, :focus-visible):not(:disabled) { outline: none; background: var(--_press); color: #fff; }
.bora-macos__menus li > button:disabled { opacity: 0.4; }
.bora-macos__status { display: flex; align-items: center; gap: 16px; margin-left: auto; }
.bora-macos__status > time { min-width: 148px; font-variant-numeric: tabular-nums; text-align: right; white-space: pre; }
.bora-macos__glass > .bora-macos__dock { position: absolute; inset: auto 24px 9px; z-index: 800; width: auto; transition: translate 460ms var(--_ease); }
.bora-macos__glass[data-full] > .bora-macos__dock { translate: 0 0; }
.bora-macos__notch { position: absolute; top: -1px; left: 50%; z-index: 901; width: 176px; height: 30px; margin-left: -88px; border-radius: 0 0 11px 11px; background: #0b0b0c; }
.bora-macos__base { position: absolute; top: 100%; left: -5.5%; width: 111%; height: 24px; border-radius: 3px 3px 26px 26px / 3px 3px 20px 20px; background: linear-gradient(#55565a 0 1px, #c9cacd 2px, #b4b5b9 46%, #77787c 78%, #4b4c4f); }
.bora-macos__base::before { content: ""; position: absolute; top: 0; left: 50%; width: 220px; height: 11px; margin-left: -110px; border-radius: 0 0 12px 12px; background: linear-gradient(90deg, #7e7f83, #aeafb3 12% 88%, #7e7f83); }
.bora-macos :is(header, .bora-macos__bar) button:focus-visible { outline: 2px solid var(--_focus); outline-offset: 2px; }
.bora-macos__bar button:focus-visible { outline-color: #fff; outline-offset: -2px; }
:where(.dark, [data-theme="dark"]) .bora-macos { --_bar: #29282a; --_glass: rgb(38 36 35 / 0.72); }
:where(.dark, [data-theme="dark"]) .bora-macos__window { box-shadow: 0 0 0 0.5px #000, inset 0 0 0 1px rgb(255 255 255 / 0.1), 0 16px 34px -10px rgb(0 0 0 / 0.6); }
:where(.dark, [data-theme="dark"]) .bora-macos__window[data-front] { box-shadow: 0 0 0 0.5px #000, 0 0 0 1.5px rgb(255 255 255 / 0.14), 0 38px 80px -18px rgb(0 0 0 / 0.85); }
@keyframes bora-macos-drop { from { opacity: 0; transform: translateY(-4px); } }
@media (prefers-reduced-motion: reduce) { .bora-macos__window, .bora-macos__glass > .bora-macos__dock { transition: none; } .bora-macos__menus ul { animation: none; } }
`;
