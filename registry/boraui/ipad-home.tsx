"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as Press, type ReactNode } from "react";
import { SilkGradient, type SilkLook } from "./silk-gradient";
import { feel } from "./touch-feel";
import { playSound } from "./ui-sound";

export type IpadApp = {
  id: string;
  name: string;
  icon: ReactNode;
  /** The color of its tile. White if you leave it out, "none" for icons that fill it. */
  tile?: string;
  /** Keeps it in the dock instead of on the home screen. */
  dock?: boolean;
  /** Puts the bar of Safari on top, with this address. */
  url?: string;
  /** Loads a page inside, in an iframe. Without it, the app shows its children. */
  src?: string;
  /** Without children or src, pressing it only calls onOpen. */
  children?: ReactNode;
  /** The color behind the time, on top of the app. */
  bar?: string;
  /** Turns the time white, for apps that are dark on top. */
  dark?: boolean;
  /** How many things wait inside, in a red badge. */
  badge?: number;
};

export type IpadNote = { id: string; icon: ReactNode; title: string; text: string; when?: string; app?: string };

export type IpadHomeProps = {
  apps: IpadApp[];
  /** The app that starts open. */
  defaultOpen?: string;
  /** What sits over the icons. Put a few squares in, the grid gives them their place. */
  widgets?: ReactNode;
  /** What waits on the lock screen. Pressing one opens its app. */
  notes?: IpadNote[];
  /** Starts on the lock screen. */
  locked?: boolean;
  /** Called with the apps that have nothing inside. */
  onOpen?: (id: string) => void;
  /** The wallpaper, one of the looks of Silk Gradient. */
  look?: SilkLook;
  /** Any CSS background instead of a look. */
  wallpaper?: string;
  /** The metal around it. */
  finish?: "black" | "silver";
  /** Fixes the clock, as in "9:41". It tells the real time if you leave it out. */
  time?: string;
  /** The sound of the lock. */
  sound?: boolean;
  label?: string;
  className?: string;
};

type View = "home" | "app" | "cards";
type Switches = { plane: boolean; wifi: boolean; blue: boolean; moon: boolean };

const LONG = 1376;
const SHORT = 1032;
const EDGE = 40;
const ICON = 88;
const settle = "cubic-bezier(0.22, 1, 0.36, 1)";
const line = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const clamp = (v: number, from = 0, to = 1) => Math.min(to, Math.max(from, v));

const Tile = ({ app }: { app: IpadApp }) => <span className="bora-pad__tile" style={{ background: app.tile }} aria-hidden="true">{app.icon}</span>;
const Wifi = () => <svg viewBox="0 0 18 13" width="19" height="14" aria-hidden="true" {...line} strokeWidth="1.9"><path d="M1.3 4.5a11 11 0 0 1 15.4 0M4 7.5a7 7 0 0 1 10 0" /><path d="M7.2 10.3a2.7 2.7 0 0 1 3.6 0L9 12z" fill="currentColor" stroke="none" /></svg>;
const Plane = ({ size = 17 }: { size?: number }) => <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true"><path d="M22 12c0 .9-1.2 1.6-2.7 1.6h-4.7L9.7 21.6H7.6l2.3-8H5.6l-1.7 2.3H2.2L3.3 12 2.2 8.1h1.7l1.7 2.3h4.3l-2.3-8h2.1l4.9 8h4.7c1.5 0 2.7.7 2.7 1.6Z" /></svg>;
const Moon = ({ size = 15 }: { size?: number }) => <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true"><path d="M20.6 14.9A9 9 0 0 1 9.1 3.4a9.2 9.2 0 1 0 11.5 11.5Z" /></svg>;

/** A whole iPad on your page: apps grow out of their icons and go back with a push, two of them share the screen, and it turns on its side. */
export function IpadHome({ apps, defaultOpen, widgets, notes = [], locked = false, onOpen, look = "Fjord", wallpaper, finish = "black", time, sound = true, label = "iPad", className }: IpadHomeProps) {
  const root = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const glass = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState(0);
  const [turned, setTurned] = useState(false);
  const [view, setView] = useState<View>(defaultOpen ? "app" : "home");
  const [front, setFront] = useState(defaultOpen ?? "");
  const [beside, setBeside] = useState("");
  const [part, setPart] = useState(0.5);
  const [recent, setRecent] = useState<string[]>(defaultOpen ? [defaultOpen] : []);
  const [leaving, setLeaving] = useState("");
  const [panel, setPanel] = useState<"" | "control" | "more">("");
  const [lock, setLock] = useState<"open" | "locked" | "off">(locked ? "locked" : "open");
  const [switches, setSwitches] = useState<Switches>({ plane: false, wifi: true, blue: true, moon: false });
  const [light, setLight] = useState(1);
  const [volume, setVolume] = useState(0.6);
  const [pages, setPages] = useState<Record<string, number>>({});
  const [clock, setClock] = useState({ time: time ?? "", day: "" });
  const [held, setHeld] = useState(false);
  const launching = useRef<{ id: string; from: DOMRect } | undefined>(undefined);
  const spin = useRef(0);
  const moved = useRef(false);

  // On a phone it stands up, so what is inside can still be read
  const small = room > 0 && room < 560;
  const tall = small !== turned;
  const w = tall ? (small ? 834 : SHORT) : LONG, h = tall ? (small ? 1194 : LONG) : small ? 834 : SHORT;
  const base = small ? { w: 834, h: 1194 } : { w: LONG, h: SHORT };
  const place = { w: room, h: (room * (base.h + EDGE * 2)) / (base.w + EDGE * 2) };
  const scale = Math.min(place.w / (w + EDGE * 2), place.h / (h + EDGE * 2));

  useLayoutEffect(() => {
    const box = root.current!, measure = () => setRoom(box.clientWidth);
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(box);
    return () => watch.disconnect();
  }, []);
  useEffect(() => {
    const tell = () => {
      const now = new Date();
      setClock({ time: time ?? now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }).replace(/\s.*/, ""), day: now.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }).replaceAll(",", "") });
    };
    tell();
    const every = setInterval(tell, 10_000);
    return () => clearInterval(every);
  }, [time]);
  useEffect(() => {
    if (!panel) return;
    const away = (event: PointerEvent) => { if (!(event.target as Element).closest?.("[data-keep]")) setPanel(""); };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [panel]);

  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const find = (id: string) => glass.current!.querySelector<HTMLElement>(`[data-screen="${CSS.escape(id)}"]`);
  const byId = (id: string) => apps.find((app) => app.id === id);
  const ratio = () => glass.current!.getBoundingClientRect().width / w;
  const iconOf = (id: string) => glass.current!.querySelector<HTMLElement>(`[data-app="${CSS.escape(id)}"] .bora-pad__tile`)?.getBoundingClientRect();

  /** The app cut to a square and as small as its icon, right over it. */
  function asIcon(el: HTMLElement, to: DOMRect) {
    const area = glass.current!.getBoundingClientRect(), k = ratio(), wide = el.offsetWidth, high = el.offsetHeight, side = Math.min(wide, high);
    const x = (to.left + to.width / 2 - area.left) / k - el.offsetLeft - wide / 2, y = (to.top + to.height / 2 - area.top) / k - el.offsetTop - high / 2;
    return { transform: `translate(${x}px, ${y}px) scale(${to.width / k / side})`, clipPath: `inset(${(high - side) / 2}px ${(wide - side) / 2}px round ${side * 0.235}px)` };
  }

  function open(id: string, pair = false) {
    const app = byId(id);
    if (!app) return;
    setPanel("");
    if (!app.src && !app.children) { onOpen?.(id); return; }
    const from = iconOf(id);
    feel("tap");
    if (pair) { if (id !== front) { setBeside(id); setPart(0.5); } }
    else {
      if (view === "home" && from) launching.current = { id, from };
      setFront(id);
      if (view !== "app" || id === beside) setBeside("");
    }
    setLeaving("");
    setView("app");
    setRecent((all) => [...all.filter((one) => one !== id), id]);
  }
  useLayoutEffect(() => {
    const go = launching.current;
    if (!go) return;
    launching.current = undefined;
    const el = find(go.id);
    if (!el || calm()) return;
    el.animate([asIcon(el, go.from), { transform: "none", clipPath: "inset(0px 0px round 26px)" }], { duration: 620, easing: settle });
    el.querySelector(".bora-pad__cover")!.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: "ease-out" });
  });

  async function home() {
    setPanel("");
    setView("home");
    const el = view === "app" && find(front), to = iconOf(front);
    if (!el || !to || calm()) { if (el) el.style.transform = ""; return; }
    const now = getComputedStyle(el), from = { transform: now.transform, clipPath: now.clipPath };
    setLeaving(front);
    const trip = el.animate([from, asIcon(el, to)], { duration: 520, easing: "cubic-bezier(0.3, 0.9, 0.3, 1)", fill: "forwards" });
    el.querySelector(".bora-pad__cover")!.animate([{ opacity: 0 }, { opacity: 1, offset: 0.55 }, { opacity: 1 }], { duration: 520 });
    el.style.transform = "";
    await trip.finished.catch(() => {});
    setLeaving((id) => (id === front ? "" : id));
    requestAnimationFrame(() => requestAnimationFrame(() => trip.cancel()));
  }
  function cards() {
    if (!recent.length) return;
    feel("tick");
    setPanel("");
    setBeside("");
    setView("cards");
  }
  function drop(id: string) {
    const rest = recent.filter((one) => one !== id);
    setRecent(rest);
    if (front === id) setFront(rest.at(-1) ?? "");
    if (!rest.length) setView("home");
  }

  /** Follows a finger until it lets go. Gives how far it went and how fast it was going. */
  function follow(event: Press<HTMLElement>, on: { move: (x: number, y: number) => void; end: (x: number, y: number, fast: number) => void }) {
    if (event.button) return;
    const el = event.currentTarget, k = ratio(), { clientX, clientY, pointerId } = event;
    let last = { y: clientY, x: clientX, when: event.timeStamp }, fast = 0;
    moved.current = false;
    el.setPointerCapture(pointerId);
    const move = (next: PointerEvent) => {
      const x = (next.clientX - clientX) / k, y = (next.clientY - clientY) / k;
      if (Math.hypot(x, y) > 6) moved.current = true;
      const gone = Math.max(1, next.timeStamp - last.when);
      fast = fast * 0.5 + ((next.clientY - last.y) / gone) * 0.5;
      last = { y: next.clientY, x: next.clientX, when: next.timeStamp };
      if (moved.current) on.move(x, y);
    };
    const end = (next: PointerEvent) => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", end);
      el.removeEventListener("pointercancel", end);
      if (next.timeStamp - last.when > 90) fast = 0;
      if (moved.current) on.end((next.clientX - clientX) / k, (next.clientY - clientY) / k, fast);
      // A press after a push is not a press
      setTimeout(() => { moved.current = false; });
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
  }
  function lift(event: Press<HTMLElement>) {
    const el = view === "app" ? find(front) : null;
    follow(event, {
      move(x, y) {
        setHeld(true);
        if (!el) return;
        const up = clamp(-y / h);
        el.style.transform = `translate(${x * 0.8}px, ${-up * h * 0.34}px) scale(${1 - up * 0.72})`;
      },
      end(_, y, fast) {
        setHeld(false);
        const far = -y;
        if (view === "home") { if (far > 60) cards(); return; }
        if (view === "cards") { if (far > 60) void home(); return; }
        // Fast goes home. Slow and stopping shows everything that is open
        if (fast < -0.5 || (far > 60 && far < h * 0.16)) void home();
        else { if (el) el.style.transform = ""; if (far >= h * 0.16) cards(); }
      },
    });
  }
  function toss(event: Press<HTMLElement>, id: string) {
    const el = find(id)!, slot = slots[id];
    follow(event, {
      move(_, y) { setHeld(true); el.style.transform = `translate(${slot.x}px, ${slot.y + Math.min(y, 24)}px) scale(${slot.k})`; },
      end(_, y, fast) {
        setHeld(false);
        if (y > -90 && fast > -0.6) { el.style.transform = ""; return; }
        const gone = () => { el.style.transform = ""; drop(id); };
        if (calm()) gone();
        else void el.animate([{}, { transform: `translate(${slot.x}px, ${-h}px) scale(${slot.k})` }], { duration: 260, easing: "ease-in" }).finished.then(gone, gone);
      },
    });
  }
  function split(event: Press<HTMLElement>) {
    const from = part;
    follow(event, {
      move(x) { setHeld(true); setPart(clamp(from + x / w, 0.08, 0.92)); },
      end(x) {
        setHeld(false);
        const at = from + x / w;
        if (at < 0.2) { setFront(beside); setBeside(""); setPart(0.5); }
        else if (at > 0.8) { setBeside(""); setPart(0.5); }
        else { feel("tick"); setPart([1 / 3, 0.5, 2 / 3].reduce((best, one) => (Math.abs(one - at) < Math.abs(best - at) ? one : best))); }
      },
    });
  }

  const cover = useRef<HTMLDivElement>(null);
  function unlock() {
    feel("tap");
    if (sound) void playSound("switch-on", { volume: 0.25, pitch: 1.3 });
    setLock("open");
    if (cover.current) cover.current.style.translate = "";
  }
  function power() {
    feel("tap");
    if (sound) void playSound("switch-off", { volume: 0.4, pitch: 0.8 });
    setPanel("");
    setLock(lock === "off" ? "locked" : "off");
  }
  const raise = (event: Press<HTMLElement>) => follow(event, {
    move(_, y) { setHeld(true); cover.current!.style.translate = `0 ${Math.min(0, y)}px`; },
    end(_, y, fast) { setHeld(false); if (y < -h * 0.2 || fast < -0.5) unlock(); else cover.current!.style.translate = ""; },
  });

  function turn() {
    feel("on");
    spin.current = tall ? 1 : -1;
    setPanel("");
    setTurned(!turned);
  }
  useLayoutEffect(() => {
    const way = spin.current;
    spin.current = 0;
    if (!way || calm()) return;
    const at = (deg: number, k: number) => `translate(-50%, -50%) rotate(${deg}deg) scale(${k})`;
    // It starts as the hand held it and ends straight
    const before = Math.min(place.w / (h + EDGE * 2), place.h / (w + EDGE * 2));
    frame.current!.animate([{ transform: at(way * 90, before) }, { transform: at(0, scale) }], { duration: 900, easing: "cubic-bezier(0.3, 1.1, 0.3, 1)" });
  }, [turned]);

  // Where each app waits while you look at all of them, the last one first
  const waiting = [...recent].reverse().slice(0, 6), columns = waiting.length < 3 ? Math.max(1, waiting.length) : tall ? 2 : waiting.length === 4 ? 2 : 3;
  const rows = Math.max(1, Math.ceil(waiting.length / columns)), k = Math.min(0.46, (w - 90 - (columns - 1) * 54) / columns / w, (h - 170 - rows * 70) / rows / h);
  const slots = Object.fromEntries(waiting.map((id, i) => {
    const row = Math.floor(i / columns), inRow = Math.min(columns, waiting.length - row * columns);
    return [id, { k, x: ((i % columns) - (inRow - 1) / 2) * (w * k + 54), y: (row - (rows - 1) / 2) * (h * k + 74) + 14 }];
  }));

  const top = view === "app" ? byId(front) : undefined, side = beside ? byId(beside) : undefined;
  const bright = !top || top.dark;
  const others = apps.filter((app) => (app.src || app.children) && app.id !== front && app.id !== beside);
  const docked = apps.filter((app) => app.dock), shelf = apps.filter((app) => !app.dock);
  const off = lock !== "open";

  const appButton = (app: IpadApp) => (
    <button key={app.id} type="button" data-app={app.id} aria-label={app.badge ? `${app.name}, ${app.badge} new` : app.name} style={{ visibility: leaving === app.id ? "hidden" : undefined }} onClick={() => open(app.id)}>
      <Tile app={app} />{app.badge ? <b aria-hidden="true">{app.badge}</b> : null}<span aria-hidden="true">{app.name}</span>
    </button>
  );
  const toggle = (id: keyof Switches, name: string, color: string, drawing: ReactNode) => (
    <button type="button" aria-pressed={switches[id]} aria-label={name} style={{ "--_on": color } as CSSProperties} onClick={() => { feel(switches[id] ? "off" : "on"); setSwitches((all) => ({ ...all, [id]: !all[id], ...(id === "plane" ? { wifi: all.plane } : {}) })); }}>{drawing}</button>
  );
  function gauge(name: string, value: number, set: (value: number) => void, from: number, drawing: ReactNode) {
    const put = (next: number) => { const to = clamp(next, from); if ((to === from || to === 1) && to !== value) feel("tick"); set(to); };
    return (
      <div className="bora-pad__gauge" role="slider" tabIndex={0} aria-label={name} aria-orientation="vertical" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value * 100)}
        onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); }}
        onPointerMove={(event) => { if (event.buttons && event.currentTarget.hasPointerCapture(event.pointerId)) put(value - event.movementY / event.currentTarget.getBoundingClientRect().height); }}
        onKeyDown={(event: KeyboardEvent) => { const by = event.key === "ArrowUp" || event.key === "ArrowRight" ? 0.1 : event.key === "ArrowDown" || event.key === "ArrowLeft" ? -0.1 : 0; if (by) { event.preventDefault(); put(value + by); } }}>
        <i style={{ height: `${value * 100}%` }} />{drawing}
      </div>
    );
  }

  return (
    <>
      <style href="bora-ipad-home" precedence="default">
        {css}
      </style>
      <div ref={root} role="group" aria-label={label} className={className ? `bora-pad ${className}` : "bora-pad"} data-finish={finish} data-tall={tall || undefined} style={{ aspectRatio: `${base.w + EDGE * 2} / ${base.h + EDGE * 2}` }}
        onKeyDown={(event) => { if (event.key !== "Escape" || off) return; if (panel) setPanel(""); else if (view !== "home") void home(); }}>
        <div ref={frame} className="bora-pad__case" style={{ width: w + EDGE * 2, height: h + EDGE * 2, transform: `translate(-50%, -50%) scale(${scale})`, visibility: room ? undefined : "hidden" }}>
          <button type="button" className="bora-pad__power" aria-label={lock === "off" ? "Wake it up" : "Lock it"} onClick={power} />
          <i className="bora-pad__volume" aria-hidden="true" />
          <div className="bora-pad__bezel"><i aria-hidden="true" />
            <div ref={glass} className="bora-pad__glass" data-view={view} data-held={held || undefined} data-bright={bright || undefined} data-panel={panel || undefined} style={{ "--w": `${w}px`, "--h": `${h}px` } as CSSProperties}>
              <div className="bora-pad__paper" aria-hidden="true" style={{ background: wallpaper }}>{!wallpaper && <SilkGradient look={look} speed={0} seed={5} style={{ position: "absolute", inset: 0 }} />}</div>

              <div className="bora-pad__home" inert={view !== "home" || off}>
                {widgets && <div className="bora-pad__widgets">{widgets}</div>}
                <div className="bora-pad__apps">{shelf.map(appButton)}</div>
              </div>

              {waiting.concat(recent.filter((id) => !waiting.includes(id))).map((id) => {
                const app = byId(id);
                if (!app) return null;
                const isFront = view === "app" && id === front, isSide = view === "app" && id === beside, slot = slots[id];
                const cut = beside ? Math.round(w * part) : w;
                const box = isSide ? { left: cut + 6, width: w - cut - 6 } : isFront ? { left: 0, width: beside ? cut - 6 : w } : { left: 0, width: w };
                return (
                  <section key={id} className="bora-pad__screen" data-screen={id} aria-label={app.name} data-shown={isFront || isSide || leaving === id || (view === "cards" && !!slot) || undefined} data-front={isFront || isSide || undefined} inert={!(isFront || isSide) || off}
                    style={{ ...box, "--at": view === "cards" && slot ? `translate(${slot.x}px, ${slot.y}px) scale(${slot.k})` : slot && !isFront && !isSide && leaving !== id ? `translate(${slot.x}px, ${slot.y}px) scale(${slot.k * 0.9})` : "none" } as CSSProperties}>
                    <div className="bora-pad__top" style={{ background: app.bar ?? (app.dark ? "#141413" : undefined) }} data-dark={app.dark || undefined}>
                      {app.url && (
                        <div className="bora-pad__web">
                          <svg viewBox="0 0 112 24" width="112" height="24" aria-hidden="true" {...line}><rect x="1" y="4" width="21" height="16" rx="4" /><path d="M8.5 4v16M57 6l-6 6 6 6" /><path d="m86 6 6 6-6 6" opacity="0.35" /></svg>
                          <span><svg viewBox="0 0 12 14" width="11" height="13" aria-hidden="true"><path d="M3 6V4a3 3 0 0 1 6 0v2" {...line} /><rect x="1.4" y="6" width="9.2" height="7" rx="1.8" fill="currentColor" /></svg><em>{app.url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}</em>
                            {app.src && <button type="button" aria-label="Reload the page" onClick={() => setPages((all) => ({ ...all, [id]: (all[id] ?? 0) + 1 }))}><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" {...line}><path d="M13 8a5 5 0 1 1-1.6-3.7L13 5.7M13 2.4v3.3H9.7" /></svg></button>}</span>
                          <svg viewBox="0 0 112 24" width="112" height="24" aria-hidden="true" {...line}><path d="M20 10h-3v11h15V10h-3M24.5 14.5V2.5m-4 3.7 4-4 4 4M62 5v14M55 12h14" /><rect x="91" y="7.5" width="13" height="13" rx="3" /><path d="M95.5 4h8.9a3.1 3.1 0 0 1 3.1 3.1V16" /></svg>
                        </div>
                      )}
                    </div>
                    <div className="bora-pad__body">
                      {app.src ? <iframe key={pages[id] ?? 0} src={app.src} title={app.name} loading="lazy" style={{ pointerEvents: held || view !== "app" ? "none" : undefined }} /> : app.children}
                    </div>
                    <div className="bora-pad__cover" aria-hidden="true" style={{ background: app.tile && app.tile !== "none" ? app.tile : undefined }}><span style={{ transform: `scale(${Math.min(w, h) / ICON})` }}><Tile app={app} /></span></div>
                  </section>
                );
              })}

              {side && (
                <div className="bora-pad__split" role="separator" tabIndex={0} aria-label={`${top?.name} beside ${side.name}`} aria-orientation="vertical" aria-valuemin={33} aria-valuemax={67} aria-valuenow={Math.round(part * 100)} style={{ left: Math.round(w * part) - 14 }}
                  onPointerDown={split} onKeyDown={(event) => { const by = event.key === "ArrowRight" ? 1 / 6 : event.key === "ArrowLeft" ? -1 / 6 : 0; if (by) { event.preventDefault(); setPart(clamp(part + by, 1 / 3, 2 / 3)); } }}><i /></div>
              )}

              {view === "cards" && (
                <div className="bora-pad__cards" onClick={(event) => { if (event.target === event.currentTarget) void home(); }}>
                  {waiting.map((id) => {
                    const app = byId(id)!, slot = slots[id];
                    return (
                      <div key={id} style={{ width: w * slot.k, height: h * slot.k, left: w / 2 - (w * slot.k) / 2 + slot.x, top: h / 2 - (h * slot.k) / 2 + slot.y }}>
                        <p aria-hidden="true"><Tile app={app} />{app.name}</p>
                        <button type="button" aria-label={`Go to ${app.name}`} onPointerDown={(event) => toss(event, id)} onClick={() => { if (!moved.current) open(id); }} />
                        <button type="button" aria-label={`Close ${app.name}`} onClick={() => drop(id)}><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" {...line}><path d="m4 4 8 8m0-8-8 8" /></svg></button>
                      </div>
                    );
                  })}
                </div>
              )}

              <nav className="bora-pad__dock" aria-label="Dock" inert={view !== "home" || off}>
                {docked.map(appButton)}
              </nav>

              <div className="bora-pad__status" inert={lock === "off"}>
                <span><time suppressHydrationWarning>{clock.time}</time><em suppressHydrationWarning>{clock.day}</em>{switches.moon && <Moon />}</span>
                {view === "app" && !off && (
                  <div data-keep="" className="bora-pad__dots" style={{ left: beside ? (w * part) / 2 : w / 2 }}>
                    <button type="button" aria-label="Share the screen" aria-haspopup="menu" aria-expanded={panel === "more"} onClick={() => setPanel(panel === "more" ? "" : "more")}><i /><i /><i /></button>
                    {panel === "more" && (
                      <div className="bora-pad__more" role="menu" aria-label="Share the screen" onKeyDown={(event) => {
                        const by = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0;
                        if (!by) return;
                        event.preventDefault();
                        const all = [...event.currentTarget.querySelectorAll<HTMLElement>("button")];
                        all[(all.indexOf(document.activeElement as HTMLElement) + by + all.length) % all.length].focus();
                      }}>
                        {beside && <button type="button" role="menuitem" onClick={() => { setBeside(""); setPanel(""); }}><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" {...line}><rect x="3" y="5" width="18" height="14" rx="3" fill="currentColor" fillOpacity="0.25" /></svg>Full screen</button>}
                        <p role="presentation">Put beside it</p>
                        {others.slice(0, 5).map((app) => <button key={app.id} type="button" role="menuitem" onClick={() => open(app.id, true)}><Tile app={app} />{app.name}</button>)}
                      </div>
                    )}
                  </div>
                )}
                <div data-keep="">
                  <button type="button" aria-label="Control Center" aria-expanded={panel === "control"} onClick={() => { feel("tap"); setPanel(panel === "control" ? "" : "control"); }}>
                    {switches.plane && <Plane />}{switches.wifi && <Wifi />}<span>82%</span>
                    <svg viewBox="0 0 28 13" width="30" height="14" aria-hidden="true"><rect x="0.6" y="0.6" width="23.8" height="11.8" rx="3.8" fill="none" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.1" /><rect x="2.2" y="2.2" width="17" height="8.6" rx="2.3" fill="currentColor" /><path d="M26 4.4c1.3.3 1.3 3.9 0 4.2z" fill="currentColor" opacity="0.5" /></svg>
                  </button>
                  {panel === "control" && (
                    <div className="bora-pad__control" role="group" aria-label="Control Center">
                      <div className="bora-pad__air">
                        {toggle("plane", "Airplane mode", "#ff9f0a", <Plane size={27} />)}
                        {toggle("wifi", "Wi-Fi", "#0a84ff", <Wifi />)}
                        {toggle("blue", "Bluetooth", "#0a84ff", <svg viewBox="0 0 24 24" width="27" height="27" aria-hidden="true" {...line}><path d="m7 7.5 10 9L12 21V3l5 4.5-10 9" /></svg>)}
                        {toggle("moon", "Do not disturb", "#5e5ce6", <Moon size={24} />)}
                      </div>
                      {gauge("Brightness", light, setLight, 0.12, <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true" {...line}><circle cx="12" cy="12" r="4.2" fill="currentColor" /><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" /></svg>)}
                      {gauge("Volume", volume, setVolume, 0, <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true" {...line}><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" />{volume > 0.02 && <path d="M15 9.5a4 4 0 0 1 0 5" />}{volume > 0.5 && <path d="M17.5 7a7.5 7.5 0 0 1 0 10" />}</svg>)}
                      <button type="button" className="bora-pad__turn" onClick={turn}><svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" {...line}><rect x="8" y="7.5" width="8" height="10.5" rx="2" fill="currentColor" fillOpacity="0.3" /><path d="M4 14.5A8.5 8.5 0 0 1 12.5 4H15M12.5 1.5 15 4l-2.5 2.5M20 10.5a8.5 8.5 0 0 1-5 9.3" /></svg><span>Turn it<br />{tall ? "on its side" : "upright"}</span></button>
                    </div>
                  )}
                </div>
              </div>

              <button type="button" className="bora-pad__bar" aria-label={view === "home" ? "Show open apps" : "Go home"} inert={off || (view === "home" && !recent.length)} onPointerDown={lift} onClick={() => { if (moved.current) return; if (view === "home") cards(); else void home(); }}><i /></button>

              <div ref={cover} className="bora-pad__lock" data-off={lock === "open" || undefined} inert={lock !== "locked"} onPointerDown={(event) => { if (!(event.target as Element).closest("button")) raise(event); }}>
                <div className="bora-pad__paper" aria-hidden="true" style={{ background: wallpaper }}>{!wallpaper && <SilkGradient look={look} speed={0} seed={5} style={{ position: "absolute", inset: 0 }} />}</div>
                <svg className="bora-pad__shackle" viewBox="0 0 24 28" width="26" height="30" aria-hidden="true"><path d="M6.5 13V8a5.5 5.5 0 0 1 11 0v5" {...line} strokeWidth="2.6" /><rect x="3" y="12" width="18" height="14" rx="4" fill="currentColor" /></svg>
                <em suppressHydrationWarning>{clock.day}</em>
                <time suppressHydrationWarning>{clock.time}</time>
                {notes.length > 0 && <ul>{notes.map((note) => <li key={note.id}><button type="button" onClick={() => { unlock(); if (note.app) open(note.app); }}><span aria-hidden="true">{note.icon}</span><span><strong>{note.title}</strong>{note.text}</span>{note.when && <small>{note.when}</small>}</button></li>)}</ul>}
                <button type="button" className="bora-pad__unlock" onPointerDown={raise} onClick={() => { if (!moved.current) unlock(); }}>Swipe up to open<i /></button>
              </div>
              <div className="bora-pad__dim" aria-hidden="true" style={{ opacity: (1 - light) * 0.86 }} />
              {/* A dark screen wakes up where you touch it; the button on the edge does the same for the keyboard */}
              <div className="bora-pad__night" aria-hidden="true" data-on={lock === "off" || undefined} onClick={power} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

const css = `
.bora-pad {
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
:where(.dark, [data-theme="dark"]) .bora-pad {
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
.bora-pad { --_font: ui-sans-serif, -apple-system, "SF Pro Display", var(--bora-font, inherit), system-ui, sans-serif; position: relative; width: 100%; font-size: 17px; line-height: 1.35; text-align: left; user-select: none; }
.bora-pad button { margin: 0; padding: 0; border: 0; background: none; color: inherit; font: inherit; cursor: default; }
.bora-pad em { font-style: normal; }
.bora-pad__case { position: absolute; top: 50%; left: 50%; box-sizing: border-box; padding: 5px; border-radius: 66px; background: linear-gradient(135deg, #6d6d70, #2a2a2c 9%, #3d3d40 34%, #232325 62%, #515155 92%, #7a7a7e); box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.16), inset 0 0 3px 2px rgb(0 0 0 / 0.5), 0 2px 3px rgb(0 0 0 / 0.3), 0 70px 90px -60px rgb(0 0 0 / 0.6), 0 24px 44px -20px rgb(0 0 0 / 0.36); }
.bora-pad[data-finish="silver"] .bora-pad__case { background: linear-gradient(135deg, #fbfbfb, #c3c4c7 9%, #e6e7e9 34%, #b3b4b8 62%, #dfe0e2 92%, #fff); box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.7), inset 0 0 3px 2px rgb(0 0 0 / 0.2), 0 2px 3px rgb(0 0 0 / 0.16), 0 70px 90px -60px rgb(0 0 0 / 0.5), 0 24px 44px -20px rgb(0 0 0 / 0.26); }
.bora-pad__bezel { position: relative; box-sizing: border-box; width: 100%; height: 100%; padding: 35px; border-radius: 61px; background: #060606; box-shadow: 0 0 0 1px #000, inset 0 0 0 1.5px rgb(255 255 255 / 0.07), inset 0 0 12px rgb(255 255 255 / 0.03); }
.bora-pad__bezel > i { position: absolute; top: 13px; left: 50%; width: 11px; height: 11px; margin-left: -5px; border-radius: 50%; background: radial-gradient(circle at 38% 34%, #44527c 0 9%, #151b31 30%, #0a0c15 60%, #15161a 74%, #0a0a0b); }
.bora-pad[data-tall] .bora-pad__bezel > i { top: 50%; right: 13px; left: auto; }
.bora-pad__power, .bora-pad__volume { position: absolute; z-index: -1; border-radius: 4px; background: linear-gradient(90deg, #77777b, #37373a); }
.bora-pad[data-finish="silver"] :is(.bora-pad__power, .bora-pad__volume) { background: linear-gradient(90deg, #f3f3f4, #a9aaae); }
.bora-pad .bora-pad__power { top: 62px; left: -5px; width: 10px; height: 78px; background: linear-gradient(90deg, #77777b, #37373a); transition: translate 120ms; }
.bora-pad[data-finish="silver"] .bora-pad__power { background: linear-gradient(90deg, #f3f3f4, #a9aaae); }
.bora-pad__power::before { content: ""; position: absolute; inset: -14px -30px -14px -40px; }
.bora-pad__power:active { translate: 3px 0; }
.bora-pad__volume { top: -5px; left: 108px; width: 132px; height: 10px; -webkit-mask: linear-gradient(90deg, #000 0 62px, #0000 62px 70px, #000 70px); mask: linear-gradient(90deg, #000 0 62px, #0000 62px 70px, #000 70px); }
.bora-pad[data-tall] .bora-pad__power { top: -5px; right: 62px; left: auto; width: 78px; height: 10px; }
.bora-pad[data-tall] .bora-pad__power:active { translate: 0 3px; }
.bora-pad[data-tall] .bora-pad__volume { top: 108px; right: -5px; left: auto; width: 10px; height: 132px; -webkit-mask: linear-gradient(#000 0 62px, #0000 62px 70px, #000 70px); mask: linear-gradient(#000 0 62px, #0000 62px 70px, #000 70px); }
.bora-pad__glass { position: relative; width: 100%; height: 100%; overflow: clip; isolation: isolate; border-radius: 26px; background: #10100f; color: #fff; font-family: var(--_font); }
.bora-pad__paper { position: absolute; inset: 0; z-index: -1; }
.bora-pad__glass > .bora-pad__paper { transition: scale 700ms var(--_ease), filter 500ms; }
.bora-pad__glass:is([data-view="app"], [data-view="cards"]) > .bora-pad__paper { scale: 1.08; }
.bora-pad__glass[data-view="cards"] > .bora-pad__paper { filter: blur(26px) brightness(0.62); }

.bora-pad__home { position: absolute; inset: 58px 74px 158px; display: flex; flex-direction: column; gap: 40px; transition: scale 620ms var(--_ease), opacity 380ms, filter 480ms; }
.bora-pad__widgets { flex: none; display: grid; grid-template-columns: repeat(4, 1fr); gap: 26px; color: #fff; }
.bora-pad[data-tall] .bora-pad__widgets { grid-template-columns: repeat(2, 1fr); }
.bora-pad__apps { flex: 1; display: grid; grid-template-columns: repeat(6, 1fr); align-content: space-evenly; justify-items: center; row-gap: 14px; }
.bora-pad[data-tall] .bora-pad__apps { grid-template-columns: repeat(5, 1fr); }
.bora-pad__glass:not([data-view="home"]) > .bora-pad__home { opacity: 0; scale: 0.9; filter: blur(8px); }
.bora-pad__glass[data-panel="control"] > .bora-pad__home { filter: blur(16px) brightness(0.8); }
.bora-pad [data-app] { position: relative; display: grid; justify-items: center; gap: 9px; width: 118px; -webkit-tap-highlight-color: transparent; }
.bora-pad [data-app] > span:last-child { font-size: 15.5px; font-weight: 500; text-shadow: 0 1px 5px rgb(0 0 0 / 0.45); white-space: nowrap; }
.bora-pad [data-app] > b { position: absolute; top: -9px; left: calc(50% + ${ICON / 2 - 20}px); z-index: 1; min-width: 29px; box-sizing: border-box; padding: 0 8px; border-radius: 15px; background: #d9291c; font-size: 17px; font-weight: 500; line-height: 29px; text-align: center; }
.bora-pad__tile { position: relative; display: grid; place-items: center; width: ${ICON}px; height: ${ICON}px; overflow: hidden; border-radius: 23.5%; background: #fff; color: #18181b; transition: filter 160ms, scale 320ms var(--_ease); }
.bora-pad__tile::after { content: ""; position: absolute; inset: 0; border-radius: inherit; box-shadow: inset 0 1px 1px rgb(255 255 255 / 0.4), inset 0 0 0 0.8px rgb(255 255 255 / 0.16); }
.bora-pad__tile > svg { max-width: 100%; max-height: 100%; }
.bora-pad [data-app] > .bora-pad__tile { box-shadow: 0 6px 16px -6px rgb(0 0 0 / 0.4); }
.bora-pad [data-app]:active > .bora-pad__tile { filter: brightness(0.7); scale: 0.95; }

.bora-pad__dock { position: absolute; bottom: 20px; left: 50%; z-index: 1; display: flex; gap: 24px; padding: 17px 20px; border-radius: 40px; background: rgb(255 255 255 / 0.2); box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.2), inset 0 1.5px 1px rgb(255 255 255 / 0.36), 0 18px 40px -20px rgb(0 0 0 / 0.5); -webkit-backdrop-filter: blur(26px) saturate(1.6); backdrop-filter: blur(26px) saturate(1.6); translate: -50% 0; transition: translate 560ms var(--_ease), opacity 300ms; }
.bora-pad__dock:empty { display: none; }
.bora-pad__dock > [data-app] { width: auto; }
.bora-pad__dock > [data-app] > span:last-child { display: none; }
.bora-pad__glass:not([data-view="home"]) > .bora-pad__dock { translate: -50% 170px; opacity: 0; }

.bora-pad__screen { position: absolute; top: 0; bottom: 0; z-index: 2; display: flex; flex-direction: column; background: var(--_surface); color: var(--_ink); clip-path: inset(0px 0px round 26px); transform: var(--at, none); visibility: hidden; opacity: 0; transition: transform 560ms var(--_ease), left 460ms var(--_ease), width 460ms var(--_ease), opacity 260ms, visibility 0s 260ms; }
.bora-pad__screen[data-shown] { visibility: visible; opacity: 1; transition: transform 560ms var(--_ease), left 460ms var(--_ease), width 460ms var(--_ease), opacity 200ms; }
.bora-pad__screen[data-front] { z-index: 3; }
.bora-pad__glass[data-held] .bora-pad__screen { transition: none; }
.bora-pad__glass[data-view="cards"] .bora-pad__screen { clip-path: inset(0px 0px round 44px); }
.bora-pad__top { flex: none; padding-top: 34px; background: var(--_surface); }
.bora-pad__web { display: grid; grid-template-columns: 112px minmax(0, 1fr) 112px; align-items: center; gap: 20px; height: 56px; padding: 0 24px; box-shadow: inset 0 -1px 0 var(--_edge); color: var(--_muted); }
.bora-pad__top[data-dark] .bora-pad__web { color: #a0a0a8; }
.bora-pad__web > span { display: flex; align-items: center; justify-content: center; gap: 8px; justify-self: center; box-sizing: border-box; width: min(100%, 560px); height: 40px; padding: 0 14px; border-radius: 20px; background: var(--_subtle); color: var(--_ink); }
.bora-pad__top[data-dark] .bora-pad__web > span { background: rgb(255 255 255 / 0.1); color: #f1f1f3; }
.bora-pad__web em { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bora-pad__web > span > svg { flex: none; margin-left: auto; opacity: 0.55; }
.bora-pad__web button { display: grid; place-items: center; width: 32px; height: 32px; margin: 0 -6px 0 auto; border-radius: 50%; }
.bora-pad__body { position: relative; flex: 1; min-height: 0; overflow: auto; font-family: var(--bora-font, inherit); user-select: text; }
.bora-pad__body > iframe { display: block; width: 100%; height: 100%; border: 0; background: var(--_surface); }
.bora-pad__cover { position: absolute; inset: 0; display: grid; place-items: center; opacity: 0; pointer-events: none; }
.bora-pad__cover::before { content: ""; position: absolute; inset: 0; background: inherit; }
.bora-pad__cover > span { position: relative; flex: none; display: block; width: ${ICON}px; height: ${ICON}px; }
.bora-pad__split { position: absolute; top: 0; bottom: 0; z-index: 4; display: grid; place-items: center; width: 28px; cursor: col-resize; touch-action: none; transition: left 460ms var(--_ease); }
.bora-pad__glass[data-held] .bora-pad__split { transition: none; }
.bora-pad__split > i { width: 6px; height: 54px; border-radius: 3px; background: rgb(255 255 255 / 0.62); transition: scale 260ms var(--_ease); }
.bora-pad__split:is(:hover, :active) > i { scale: 1.3 1.16; }

.bora-pad__cards { position: absolute; inset: 0; z-index: 5; animation: bora-pad-in 300ms 120ms both; }
.bora-pad__cards > div { position: absolute; }
.bora-pad__cards p { position: absolute; bottom: calc(100% + 10px); left: 6px; display: flex; align-items: center; gap: 11px; margin: 0; font-weight: 600; white-space: nowrap; }
.bora-pad__cards p > .bora-pad__tile { flex: none; width: 34px; height: 34px; }
.bora-pad__cards p > .bora-pad__tile > * { zoom: 0.4; }
.bora-pad__cards p > .bora-pad__tile > svg[style*="100%"] { zoom: 1; }
.bora-pad__cards button { position: absolute; inset: 0; width: 100%; border-radius: 20px; touch-action: none; }
.bora-pad__cards button:last-child { inset: auto 0 calc(100% + 9px) auto; display: grid; place-items: center; width: 36px; height: 36px; border-radius: 50%; background: rgb(255 255 255 / 0.18); }
.bora-pad__cards button:last-child:hover { background: rgb(255 255 255 / 0.3); }

.bora-pad__status { position: absolute; inset: 0 0 auto; z-index: 7; display: flex; align-items: center; justify-content: space-between; height: 34px; padding: 0 22px; color: var(--_ink); font-size: 15px; font-weight: 600; pointer-events: none; transition: color 240ms; }
.bora-pad__glass[data-bright] > .bora-pad__status { color: #fff; }
.bora-pad__glass[data-view="cards"] > .bora-pad__status { color: #fff; }
.bora-pad__status > span { display: flex; align-items: center; gap: 10px; min-width: 190px; font-variant-numeric: tabular-nums; }
.bora-pad__status > div { position: relative; pointer-events: auto; }
.bora-pad__status > div > button { position: relative; display: flex; align-items: center; justify-content: flex-end; gap: 9px; min-width: 60px; height: 28px; padding: 0 8px; border-radius: 9px; }
.bora-pad__status > div > button::before { content: ""; position: absolute; inset: -6px -14px -12px; }
.bora-pad__status > div:last-child { margin-right: -8px; }
.bora-pad__status > .bora-pad__dots { position: absolute; margin-left: -30px; }
.bora-pad__status button[aria-haspopup] { justify-content: center; gap: 5px; }
.bora-pad__status button[aria-haspopup] > i { width: 6px; height: 6px; border-radius: 50%; background: currentColor; opacity: 0.7; }
.bora-pad__status button[aria-haspopup]:hover > i { opacity: 1; }
.bora-pad :is(.bora-pad__more, .bora-pad__control) { position: absolute; top: 36px; font-weight: 500; animation: bora-pad-drop 420ms var(--_ease); }
.bora-pad__more { left: 50%; width: 296px; margin-left: -148px; box-sizing: border-box; padding: 9px; border-radius: 30px; background: rgb(44 43 42 / 0.74); box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.14), 0 26px 60px -16px rgb(0 0 0 / 0.6); -webkit-backdrop-filter: blur(34px) saturate(1.6); backdrop-filter: blur(34px) saturate(1.6); color: #fff; font-size: 17px; }
.bora-pad__more > p { margin: 6px 13px 5px; font-size: 14px; opacity: 0.72; }
.bora-pad__more > button { display: flex; align-items: center; gap: 14px; width: 100%; height: 54px; padding: 0 12px; border-radius: 21px; }
.bora-pad__more > button:is(:hover, :focus-visible) { background: rgb(255 255 255 / 0.14); }
.bora-pad__more > button > svg { width: 36px; }
.bora-pad__more .bora-pad__tile { width: 36px; height: 36px; }
.bora-pad__more .bora-pad__tile > * { zoom: 0.42; }
.bora-pad__more .bora-pad__tile > svg[style*="100%"] { zoom: 1; }
.bora-pad__control { right: 0; display: grid; grid-template-columns: 176px 80px 80px; grid-template-rows: 176px 80px; gap: 16px; color: #fff; transform-origin: 100% 0; }
.bora-pad__control > * { border-radius: 42px; background: rgb(36 35 34 / 0.78); box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.15), inset 0 1.5px 1px rgb(255 255 255 / 0.2), 0 18px 44px -18px rgb(0 0 0 / 0.6); -webkit-backdrop-filter: blur(34px) saturate(1.7); backdrop-filter: blur(34px) saturate(1.7); }
.bora-pad__air { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; padding: 15px; }
.bora-pad__air > button { display: grid; place-items: center; border-radius: 50%; background: rgb(255 255 255 / 0.17); transition: background-color 260ms, scale 320ms var(--_ease); }
.bora-pad__air > button > svg { width: 27px; height: 27px; }
.bora-pad__air > button[aria-pressed="true"] { background: var(--_on); }
.bora-pad__air > button:active { scale: 0.9; }
.bora-pad__gauge { position: relative; grid-row: span 2; display: grid; place-items: end center; overflow: hidden; box-sizing: border-box; padding-bottom: 24px; cursor: ns-resize; touch-action: none; }
.bora-pad__gauge > i { position: absolute; inset: auto 0 0; background: #fff; }
.bora-pad__gauge > svg { position: relative; color: #fff; mix-blend-mode: difference; opacity: 0.8; }
.bora-pad .bora-pad__turn { display: flex; align-items: center; gap: 13px; padding: 0 22px; font-size: 15.5px; line-height: 1.2; text-align: left; background: rgb(36 35 34 / 0.78); }
.bora-pad__turn > svg { flex: none; }

.bora-pad .bora-pad__bar { position: absolute; bottom: 0; left: 50%; z-index: 8; width: 520px; height: 30px; margin-left: -260px; touch-action: none; }
.bora-pad__bar > i, .bora-pad__unlock > i { position: absolute; bottom: 9px; left: 50%; width: 320px; height: 6px; margin-left: -160px; border-radius: 3px; background: var(--_ink); transition: background-color 260ms, scale 300ms var(--_ease), opacity 300ms; }
.bora-pad__glass:is([data-bright], [data-view="cards"]) .bora-pad__bar > i { background: #fff; }
.bora-pad__glass[data-view="home"] .bora-pad__bar > i { opacity: 0; }
.bora-pad__bar:hover > i { scale: 1.04 1.3; }

.bora-pad__lock { position: absolute; inset: 0; z-index: 9; display: flex; flex-direction: column; align-items: center; overflow: clip; border-radius: 26px; touch-action: none; transition: translate 620ms var(--_ease), visibility 0s; }
.bora-pad__lock[data-off] { translate: 0 -104%; visibility: hidden; transition: translate 620ms var(--_ease), visibility 0s 620ms; }
.bora-pad__glass[data-held] > .bora-pad__lock { transition: none; }
.bora-pad__shackle { margin-top: 62px; }
.bora-pad__lock > em { margin-top: 26px; font-size: 27px; font-weight: 600; opacity: 0.86; }
.bora-pad__lock > time { margin-top: -10px; background: linear-gradient(172deg, rgb(255 255 255 / 0.96), rgb(255 255 255 / 0.62) 62%, rgb(255 255 255 / 0.86)); -webkit-background-clip: text; background-clip: text; color: transparent; font-size: 212px; font-weight: 600; font-variant-numeric: tabular-nums; letter-spacing: -0.035em; line-height: 1.16; filter: drop-shadow(0 1px 0 rgb(255 255 255 / 0.4)) drop-shadow(0 12px 26px rgb(0 0 0 / 0.16)); }
.bora-pad__lock > ul { display: grid; gap: 10px; width: 480px; margin: auto 0 104px; padding: 0; list-style: none; }
.bora-pad__lock li > button { display: grid; grid-template-columns: 48px minmax(0, 1fr) auto; align-items: center; gap: 14px; box-sizing: border-box; width: 100%; padding: 14px 18px 14px 15px; border-radius: 28px; background: rgb(30 27 24 / 0.4); box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.17), inset 0 1.5px 1px rgb(255 255 255 / 0.3); -webkit-backdrop-filter: blur(26px) saturate(1.6); backdrop-filter: blur(26px) saturate(1.6); text-align: left; }
.bora-pad__lock li > button > span:first-child { display: grid; place-items: center; width: 48px; height: 48px; overflow: hidden; border-radius: 24%; background: #fff; color: #18181b; }
.bora-pad__lock li strong { display: block; font-weight: 600; }
.bora-pad__lock li small { align-self: start; font-size: 14px; opacity: 0.8; }
.bora-pad .bora-pad__unlock { position: absolute; bottom: 0; width: 420px; height: 58px; padding-bottom: 16px; font-size: 15.5px; font-weight: 500; touch-action: none; }
.bora-pad__unlock > i { background: #fff; animation: bora-pad-hint 3.4s 1.2s infinite; }
.bora-pad__dim, .bora-pad__night { position: absolute; inset: 0; z-index: 10; background: #000; pointer-events: none; }
.bora-pad__night { z-index: 11; opacity: 0; transition: opacity 340ms; }
.bora-pad__night[data-on] { opacity: 1; pointer-events: auto; }
.bora-pad :is(button, [role="slider"], [role="separator"]):focus-visible { outline: 3px solid var(--_focus); outline-offset: 3px; }
.bora-pad [data-app]:focus-visible { outline: none; }
.bora-pad [data-app]:focus-visible > .bora-pad__tile { outline: 4px solid #fff; outline-offset: 3px; }
@keyframes bora-pad-in { from { opacity: 0; } }
@keyframes bora-pad-drop { from { opacity: 0; transform: translateY(-14px) scale(0.94); } }
@keyframes bora-pad-hint { 0%, 60%, 100% { translate: 0 0; } 76% { translate: 0 -7px; } }
@media (prefers-reduced-motion: reduce) { .bora-pad *, .bora-pad *::before { transition-duration: 0s !important; transition-delay: 0s !important; animation: none !important; } }
`;
