"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent as Press, type ReactNode } from "react";
import { feel } from "./touch-feel";
import { playSound } from "./ui-sound";

export type WatchApp = {
  id: string;
  name: string;
  icon: ReactNode;
  /** The color of its circle. White if you leave it out, "none" for icons that fill it. */
  tile?: string;
  /** What it shows when it opens. Without it, pressing the app only calls onOpen. */
  children?: ReactNode;
};
export type WatchGauge = { label: string; value: number; icon?: ReactNode; color?: string };
export type WatchAlert = {
  /** Another id, another tap on the wrist. */
  id: string;
  app: string;
  icon: ReactNode;
  title: string;
  text?: string;
  actions?: { label: string; onPress: () => void; main?: boolean; done?: string }[];
};

export type AppleWatchProps = {
  /** They live in a hive. The first one sits in the middle, and nineteen fill it nicely. */
  apps: WatchApp[];
  /** Three small ones for the faces, from 0 to 100. */
  gauges?: WatchGauge[];
  /** What is going on right now, across the face. */
  now?: { icon?: ReactNode; title: string; text: string; progress?: number };
  /** They come up from under the face when you turn the crown. */
  cards?: { id: string; content: ReactNode }[];
  /** Taps the wrist, shows who it is and then what they want. */
  alert?: WatchAlert | null;
  /** Called when the alert is gone, answered or not. */
  onAlertEnd?: (id: string) => void;
  /** Called with the apps that have nothing inside. */
  onOpen?: (id: string) => void;
  defaultFace?: "modular" | "contour" | "tall";
  defaultView?: "face" | "apps";
  /** The color of the faces. */
  accent?: string;
  finish?: "black" | "silver" | "natural";
  /** The color of the band. */
  band?: string;
  /** Width of the whole thing, band and crown too. */
  size?: number;
  sound?: boolean;
  /** Fixes the clock, as in "10:09". It tells the real time if you leave it out. */
  time?: string;
  label?: string;
  className?: string;
};

const W = 208, H = 248, STAGE = 292, TALL = 512;
const faces = ["modular", "contour", "tall"] as const;
const settle = "cubic-bezier(0.22, 1, 0.36, 1)";
const clamp = (v: number, from = 0, to = 1) => Math.min(to, Math.max(from, v));
const line = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** Places on a hive, from the middle outwards. */
const hive = (count: number) => {
  const spots = [[0, 0]], ways = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];
  for (let ring = 1; spots.length < count; ring++) {
    let q = 0, r = -ring;
    for (const [dq, dr] of ways) for (let i = 0; i < ring; i++) { spots.push([q, r]); q += dq; r += dr; }
  }
  return spots.slice(0, count).map(([q, r]) => ({ x: q + r / 2, y: r * 0.866 }));
};
/** Where a line from the middle meets the edge of the screen, in from it by some points. */
const rim = (turn: number, inset: number) => {
  const a = (turn * Math.PI) / 180, w = W / 2 - inset, h = H / 2 - inset, r = Math.max(2, 50 - inset), x = Math.sin(a), y = -Math.cos(a);
  let far = Math.min(w / Math.abs(x || 1e-6), h / Math.abs(y || 1e-6));
  const cx = w - r, cy = h - r, ax = Math.abs(x), ay = Math.abs(y);
  if (far * ax > cx && far * ay > cy) { const b = ax * cx + ay * cy; far = b + Math.sqrt(Math.max(0, b * b - (cx * cx + cy * cy - r * r))); }
  return `${(W / 2 + x * far).toFixed(2)} ${(H / 2 + y * far).toFixed(2)}`;
};
const ticks = Array.from({ length: 60 }, (_, i) => ({ big: i % 5 === 0, d: `M${rim(i * 6, 5)}L${rim(i * 6, i % 5 ? 13 : 19)}` }));
const numbers = Array.from({ length: 12 }, (_, i) => { const [x, y] = rim((i + 1) * 30, 35).split(" ").map(Number); return { x, y, n: i + 1 }; });

function Ring({ gauge, width = 48 }: { gauge: WatchGauge; width?: number }) {
  const value = clamp(gauge.value, 0, 100);
  return (
    <span className="bora-wrist__gauge" role="img" aria-label={`${gauge.label}, ${Math.round(value)}%`} style={{ width, height: width }}>
      <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M12.7 40.5a21 21 0 1 1 22.6 0" pathLength="100" /><path d="M12.7 40.5a21 21 0 1 1 22.6 0" pathLength="100" strokeDasharray={`${value} 200`} style={{ stroke: gauge.color }} /></svg>
      <i aria-hidden="true">{gauge.icon ?? Math.round(value)}</i>{gauge.icon ? <b aria-hidden="true">{Math.round(value)}</b> : null}
    </span>
  );
}

/** A watch to wear on your page: the crown turns, the apps float in their hive, and what needs you taps you on the wrist. */
export function AppleWatch({ apps, gauges = [], now, cards = [], alert, onAlertEnd, onOpen, defaultFace = "modular", defaultView = "face", accent = "#e2a043", finish = "black", band = "#2b2a29", size = 320, sound = true, time, label = "Apple Watch", className }: AppleWatchProps) {
  const root = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const stack = useRef<HTMLDivElement>(null);
  const crownRef = useRef<HTMLButtonElement>(null);
  const [scale, setScale] = useState(size / STAGE);
  const [view, setView] = useState<"face" | "apps" | "app">(defaultView);
  const [face, setFace] = useState(faces.indexOf(defaultFace));
  const [open, setOpen] = useState("");
  const [side, setSide] = useState(false);
  const [torch, setTorch] = useState(false);
  const [quiet, setQuiet] = useState(false);
  const [clock, setClock] = useState<{ h: number; m: number; start: number; day: string; date: string }>();
  const [told, setTold] = useState<{ id: string; step: "short" | "long" | "done"; say?: string }>();
  const field = useRef({ x: 0, y: 0, vx: 0, vy: 0, zoom: 1, goal: 1, frame: 0, held: false });
  const moved = useRef(false);
  const from = useRef<{ x: number; y: number } | undefined>(undefined);
  const spots = hive(apps.length);

  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const say = (name: Parameters<typeof playSound>[0], options?: Parameters<typeof playSound>[1]) => { if (sound && !quiet) void playSound(name, options); };

  useLayoutEffect(() => {
    const box = root.current!, watch = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / STAGE));
    watch.observe(box);
    return () => watch.disconnect();
  }, []);
  useEffect(() => {
    const tell = () => {
      const date = new Date();
      if (time) { const [h, m] = time.split(":").map(Number); date.setHours(h, m, 36); }
      const h = date.getHours(), m = date.getMinutes();
      setClock((was) => was?.m === m && was.h === h ? was : { h, m, start: h * 3600 + m * 60 + date.getSeconds() + date.getMilliseconds() / 1000, day: date.toLocaleDateString("en-US", { weekday: "short" }), date: String(date.getDate()) });
    };
    tell();
    const every = setInterval(tell, 1000);
    return () => clearInterval(every);
  }, [time]);

  /* The hive. Everything is placed by hand on each frame, so it can bend at the edge of the glass */
  const hiveStep = useRef<() => void>(() => {});
  hiveStep.current = () => {
    const it = field.current, box = screen.current;
    if (!box) return;
    const items = box.querySelectorAll<HTMLElement>(".bora-wrist__hive > button"), gap = 57 * it.zoom;
    items.forEach((el, i) => {
      const x = spots[i].x * gap + it.x, y = spots[i].y * gap + it.y;
      const far = Math.hypot(x / (W / 2), y / (H / 2)), edge = Math.max(0, far - 0.52);
      const small = clamp(1 - edge * 1.15), pull = 1 - edge * 0.2;
      el.style.transform = `translate(${(x * pull).toFixed(2)}px, ${(y * pull).toFixed(2)}px) scale(${(small * it.zoom).toFixed(3)})`;
      el.style.opacity = String(clamp(small * 3));
    });
  };
  function roll() {
    const it = field.current;
    if (it.frame) return;
    let last = performance.now();
    const step = (at: number) => {
      const gone = Math.min(0.04, (at - last) / 1000);
      last = at;
      if (!it.held) {
        const reach = Math.max(0, Math.max(...spots.map((spot) => Math.hypot(spot.x, spot.y))) * 57 * it.zoom - 46), far = Math.hypot(it.x, it.y), over = Math.max(0, far - reach);
        const slow = Math.exp(-gone * (over ? 14 : 3.6));
        it.vx *= slow; it.vy *= slow;
        it.x += it.vx * gone; it.y += it.vy * gone;
        if (over) { const back = (over * (1 - Math.exp(-gone * 11))) / far; it.x -= it.x * back; it.y -= it.y * back; }
      }
      it.zoom += (it.goal - it.zoom) * (1 - Math.exp(-gone * 12));
      hiveStep.current();
      it.frame = it.held || Math.hypot(it.vx, it.vy) > 2 || Math.abs(it.goal - it.zoom) > 0.002 ? requestAnimationFrame(step) : 0;
    };
    it.frame = requestAnimationFrame(step);
  }
  useLayoutEffect(() => { hiveStep.current(); }, [apps.length, view]);
  useEffect(() => { const it = field.current; return () => { cancelAnimationFrame(it.frame); it.frame = 0; }; }, []);

  const unit = () => screen.current!.getBoundingClientRect().width / W;
  function follow(event: Press<HTMLElement>, on: { move: (x: number, y: number, dx: number, dy: number) => void; end: (x: number, y: number, vx: number, vy: number) => void }) {
    if (event.button) return;
    const k = unit(), { clientX, clientY, pointerId } = event, el = event.currentTarget;
    let px = clientX, py = clientY, when = event.timeStamp, vx = 0, vy = 0;
    moved.current = false;
    const move = (next: PointerEvent) => {
      if (next.pointerId !== pointerId) return;
      const x = (next.clientX - clientX) / k, y = (next.clientY - clientY) / k, dx = (next.clientX - px) / k, dy = (next.clientY - py) / k, gone = Math.max(4, next.timeStamp - when) / 1000;
      if (!moved.current && Math.hypot(x, y) > 5) { moved.current = true; el.setPointerCapture(pointerId); }
      if (!moved.current) return;
      vx = vx * 0.5 + (dx / gone) * 0.5; vy = vy * 0.5 + (dy / gone) * 0.5;
      px = next.clientX; py = next.clientY; when = next.timeStamp;
      on.move(x, y, dx, dy);
    };
    const end = (next: PointerEvent) => {
      if (next.pointerId !== pointerId) return;
      removeEventListener("pointermove", move); removeEventListener("pointerup", end); removeEventListener("pointercancel", end);
      if (next.timeStamp - when > 80) vx = vy = 0;
      on.end((next.clientX - clientX) / k, (next.clientY - clientY) / k, vx, vy);
      setTimeout(() => { moved.current = false; });
    };
    addEventListener("pointermove", move); addEventListener("pointerup", end); addEventListener("pointercancel", end);
  }
  const pan = (event: Press<HTMLElement>) => {
    const it = field.current;
    it.vx = it.vy = 0;
    follow(event, {
      move(_x, _y, dx, dy) { it.held = true; it.x += dx; it.y += dy; roll(); },
      end(_x, _y, vx, vy) { it.held = false; if (!calm()) { it.vx = vx; it.vy = vy; } roll(); },
    });
  };

  function launch(app: WatchApp, el?: HTMLElement | null) {
    feel("tap");
    say("tap-soft", { volume: 0.3 });
    if (!app.children) {
      onOpen?.(app.id);
      el?.firstElementChild?.animate([{ scale: 1 }, { scale: 0.82 }, { scale: 1 }], { duration: 380, easing: settle });
      return;
    }
    const area = screen.current!.getBoundingClientRect(), box = el?.getBoundingClientRect(), k = unit();
    from.current = box ? { x: (box.left + box.width / 2 - area.left) / k - W / 2, y: (box.top + box.height / 2 - area.top) / k - H / 2 } : { x: 0, y: 0 };
    setOpen(app.id);
    setView("app");
  }
  // An app grows from where it was floating
  useLayoutEffect(() => {
    const at = from.current;
    from.current = undefined;
    if (view !== "app" || !at || calm()) return;
    screen.current!.querySelector(".bora-wrist__app")?.animate([{ transform: `translate(${at.x}px, ${at.y}px) scale(0.2)`, borderRadius: "50%", opacity: 0 }, { opacity: 1, offset: 0.35 }, { transform: "none", borderRadius: "50px", opacity: 1 }], { duration: 520, easing: settle });
  }, [view]);

  function endAlert() {
    if (!told) return;
    onAlertEnd?.(told.id);
    setTold(undefined);
  }
  const alertId = alert?.id;
  useEffect(() => {
    if (!alertId) { setTold(undefined); return; }
    setTold({ id: alertId, step: "short" });
    setSide(false);
    feel("done");
    say("agent-ask", { volume: 0.4 });
    const next = setTimeout(() => setTold((is) => (is?.id === alertId && is.step === "short" ? { ...is, step: "long" } : is)), 1500);
    return () => clearTimeout(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [alertId]);

  function pressCrown() {
    if (moved.current) return;
    feel("tap");
    say("mouse-down", { volume: 0.3, pitch: 1.4 });
    if (told) { endAlert(); return; }
    if (side || torch) { setSide(false); setTorch(false); return; }
    if (view === "face") {
      const scroller = stack.current;
      if (scroller && scroller.scrollTop > 20) { scroller.scrollTo({ top: 0, behavior: calm() ? "auto" : "smooth" }); return; }
      Object.assign(field.current, { x: 0, y: 0, vx: 0, vy: 0, goal: 1, zoom: calm() ? 1 : 0.5 });
      setView("apps");
      roll();
    } else setView(view === "app" ? "apps" : "face");
  }
  const left = useRef(0), angle = useRef(0);
  /** What the crown does depends on what is under it. */
  function turnCrown(by: number) {
    angle.current += by;
    crownRef.current?.style.setProperty("--turn", `${angle.current * 0.5}px`);
    left.current += by;
    if (Math.abs(left.current) > 13) { left.current = 0; feel("tick"); say("tick", { volume: 0.16, pitch: 1.5 }); }
    if (view === "apps" && !told) {
      const it = field.current;
      it.goal = clamp(it.goal + by * 0.006, 0.62, 2.3);
      roll();
      // All the way in, you end up inside the one in the middle
      if (it.goal >= 2.3) {
        const near = spots.reduce((best, spot, i) => { const d = Math.hypot(spot.x * 57 * it.zoom + it.x, spot.y * 57 * it.zoom + it.y); return d < best.d ? { d, i } : best; }, { d: Infinity, i: 0 }).i;
        it.goal = 1;
        launch(apps[near], screen.current!.querySelectorAll<HTMLElement>(".bora-wrist__hive > button")[near]);
      }
      return;
    }
    (screen.current!.querySelector(told ? ".bora-wrist__alert" : view === "app" ? ".bora-wrist__scroll" : ".bora-wrist__stack") as HTMLElement | null)?.scrollBy({ top: by * 1.7 });
  }
  const turnRef = useRef(turnCrown);
  turnRef.current = turnCrown;
  useEffect(() => {
    const crown = crownRef.current!, glass = screen.current!;
    const onCrown = (event: WheelEvent) => { event.preventDefault(); turnRef.current(clamp(event.deltaY, -40, 40) * 0.4); };
    const onHive = (event: WheelEvent) => { if ((event.target as Element).closest(".bora-wrist__hive")) onCrown(event); };
    crown.addEventListener("wheel", onCrown, { passive: false });
    glass.addEventListener("wheel", onHive, { passive: false });
    return () => { crown.removeEventListener("wheel", onCrown); glass.removeEventListener("wheel", onHive); };
  }, []);

  const goFace = (by: number) => { const next = clamp(face + by, 0, faces.length - 1); if (next !== face) { feel("tick"); say("tick", { volume: 0.2 }); } setFace(next); };
  const strip = useRef<HTMLDivElement>(null);
  const swipe = (event: Press<HTMLElement>) => follow(event, {
    move(x) { const el = strip.current!; el.dataset.held = ""; el.style.translate = `${-face * W + x * ((face === 0 && x > 0) || (face === faces.length - 1 && x < 0) ? 0.3 : 1)}px 0`; },
    end(x, _y, vx) { const el = strip.current!; delete el.dataset.held; el.style.translate = `${-face * W}px 0`; if (moved.current && (Math.abs(x) > W * 0.3 || Math.abs(vx) > 300)) goFace(x < 0 ? 1 : -1); },
  });

  const app = apps.find((one) => one.id === open);
  const h12 = clock ? clock.h % 12 || 12 : 10, mm = String(clock?.m ?? 9).padStart(2, "0"), spoken = `${h12}:${mm}`;
  const spin = (lap: number): CSSProperties => ({ animationDuration: `${lap}s`, animationDelay: `${-(clock?.start ?? 0)}s`, animationPlayState: time ? "paused" : undefined });
  const busy = !!told || side || torch;

  return (
    <>
      <style href="bora-apple-watch" precedence="default">
        {css}
      </style>
      <div ref={root} role="group" aria-label={label} className={className ? `bora-wrist ${className}` : "bora-wrist"} data-finish={finish} style={{ width: size, "--_band": band, "--_accent": accent } as CSSProperties}>
        <div className="bora-wrist__stage" style={{ transform: `scale(${scale})` }}>
          <i className="bora-wrist__band" aria-hidden="true" /><i className="bora-wrist__band" aria-hidden="true" />
          <button ref={crownRef} type="button" className="bora-wrist__crown" aria-label={told ? "Dismiss" : view === "face" ? "Show the apps" : view === "app" ? "Back to the apps" : "Back to the face"}
            onPointerDown={(event) => follow(event, { move: (_x, _y, _dx, dy) => turnCrown(-dy * 1.3), end: () => {} })} onClick={pressCrown}
            onKeyDown={(event) => { const by = event.key === "ArrowDown" ? 24 : event.key === "ArrowUp" ? -24 : 0; if (by) { event.preventDefault(); turnCrown(by); } }}><i /></button>
          <button type="button" className="bora-wrist__side" aria-label="Control Center" aria-expanded={side} onClick={() => { feel("tap"); say("mouse-down", { volume: 0.3, pitch: 1.2 }); setTorch(false); setSide(!side); }} />
          <div className="bora-wrist__case">
            <div ref={screen} className="bora-wrist__glass" data-view={view} data-busy={busy || undefined}>
              <div className="bora-wrist__faces" inert={view !== "face" || busy}>
                <div ref={strip} className="bora-wrist__strip" style={{ translate: `${-face * W}px 0` }}>
                  <section aria-hidden={face !== 0} className="bora-wrist__modular">
                    <p><b>{clock?.day}</b> {clock?.date}</p><time suppressHydrationWarning>{h12}<i>:</i>{mm}</time>
                    {now && <div><span aria-hidden="true">{now.icon}</span><p><strong>{now.title}</strong>{now.text}</p>{now.progress !== undefined && <i><i style={{ width: `${clamp(now.progress, 0, 100)}%` }} /></i>}</div>}
                    <span>{gauges.slice(0, 3).map((gauge) => <Ring key={gauge.label} gauge={gauge} width={54} />)}</span>
                  </section>
                  <section aria-hidden={face !== 1} className="bora-wrist__contour">
                    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={spoken}>
                      {ticks.map(({ d, big }) => <path key={d} d={d} stroke={big ? "#f4f0e6" : "#8d877b"} strokeWidth={big ? 3 : 1.4} strokeLinecap="round" />)}
                      {numbers.map(({ x, y, n }) => <text key={n} x={x} y={y} dy="0.35em" textAnchor="middle">{n}</text>)}
                      <text x="104" y="84" textAnchor="middle" data-date="">{clock?.day} <tspan>{clock?.date}</tspan></text>
                      {clock && <><g style={spin(43200)}><path d="M104 124V114" stroke="#f4f0e6" strokeWidth="3" /><path d="M104 111V72" stroke="#f4f0e6" strokeWidth="9" strokeLinecap="round" /></g>
                        <g style={spin(3600)}><path d="M104 124V114" stroke="#f4f0e6" strokeWidth="3" /><path d="M104 111V38" stroke="#f4f0e6" strokeWidth="7.5" strokeLinecap="round" /></g>
                        <g style={spin(60)}><path d="M104 143V24" stroke="var(--_accent)" strokeWidth="1.8" strokeLinecap="round" /></g><circle cx="104" cy="124" r="4.5" fill="var(--_accent)" /><circle cx="104" cy="124" r="1.8" fill="#0b0b0b" /></>}
                    </svg>
                    {gauges[0] && <Ring gauge={gauges[0]} width={42} />}
                  </section>
                  <section aria-hidden={face !== 2} className="bora-wrist__tall">
                    <time suppressHydrationWarning aria-label={spoken}><span>{String(h12).padStart(2, "0")}</span><span>{mm}</span></time>
                    {clock && <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true"><path d={`M104 5H156A47 47 0 0 1 203 52V196A47 47 0 0 1 156 243H52A47 47 0 0 1 5 196V52A47 47 0 0 1 52 5Z`} pathLength="100" /><path d={`M104 5H156A47 47 0 0 1 203 52V196A47 47 0 0 1 156 243H52A47 47 0 0 1 5 196V52A47 47 0 0 1 52 5Z`} pathLength="100" style={spin(60)} /></svg>}
                  </section>
                </div>
                <div ref={stack} className="bora-wrist__stack" tabIndex={cards.length ? 0 : -1} role="region" aria-label={`${label}, face and cards`} onPointerDown={swipe}
                  onKeyDown={(event) => { const by = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0; if (by) { event.preventDefault(); goFace(by); } }}
                  onScroll={(event) => { const p = clamp(event.currentTarget.scrollTop / 130); strip.current!.style.setProperty("--away", String(p)); }}>
                  <i />{cards.map((card) => <div key={card.id}>{card.content}</div>)}
                </div>
              </div>

              <div className="bora-wrist__hive" inert={view !== "apps" || busy} onPointerDown={pan}>
                {apps.map((one) => <button key={one.id} type="button" aria-label={one.name} onClick={(event) => { if (!moved.current) launch(one, event.currentTarget); }}
                  onFocus={(event) => { if (!event.currentTarget.matches(":focus-visible")) return; const spot = spots[apps.indexOf(one)], it = field.current; it.x = -spot.x * 57 * it.zoom; it.y = -spot.y * 57 * it.zoom; it.vx = it.vy = 0; hiveStep.current(); }}><span aria-hidden="true" style={{ background: one.tile }}>{one.icon}</span></button>)}
              </div>

              {view === "app" && app && (
                <section className="bora-wrist__app" aria-label={app.name} inert={busy}>
                  <header><button type="button" aria-label="Back to the apps" onClick={() => { feel("tap"); setView("apps"); }}><svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true" {...line}><path d="M10 3 5 8l5 5" /></svg></button><strong>{app.name}</strong><time suppressHydrationWarning>{spoken}</time></header>
                  <div className="bora-wrist__scroll" tabIndex={0} role="region" aria-label={app.name}>{app.children}</div>
                </section>
              )}

              {side && (
                <div className="bora-wrist__control" role="group" aria-label="Control Center">
                  <p>78<small>%</small></p>
                  <button type="button" aria-pressed={quiet} aria-label="Silent" onClick={() => { feel("on"); setQuiet(!quiet); }}><svg viewBox="0 0 24 24" width="29" height="29" aria-hidden="true" {...line}><path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15ZM10 21h4" />{quiet && <path d="M4 3.5 20 21" />}</svg></button>
                  <button type="button" aria-label="Torch" onClick={() => { feel("on"); setSide(false); setTorch(true); }}><svg viewBox="0 0 24 24" width="29" height="29" aria-hidden="true" {...line}><path d="M7.5 3h9v3.5L14 10.5V21h-4V10.5L7.5 6.5ZM7.5 6.5h9M12 13.5v2" /></svg></button>
                  <button type="button" aria-label="Find the phone" onClick={() => { feel("done"); if (sound) void playSound("notice", { volume: 0.5, pitch: 1.3 }); }}><svg viewBox="0 0 24 24" width="29" height="29" aria-hidden="true" {...line}><rect x="8" y="4" width="8" height="16" rx="2" /><path d="M4.5 8.5a6 6 0 0 0 0 7M19.5 8.5a6 6 0 0 1 0 7" /></svg></button>
                </div>
              )}
              {torch && <button type="button" className="bora-wrist__torch" aria-label="Turn the torch off" onClick={() => { feel("off"); setTorch(false); }} />}

              {told && alert && (
                <div className="bora-wrist__alert" data-step={told.step} role="alertdialog" aria-label={`${alert.app}: ${alert.title}`} onClick={() => told.step === "short" && setTold({ ...told, step: "long" })}>
                  <span className="bora-wrist__who" aria-hidden="true">{alert.icon}</span>
                  {told.step === "short" ? <p className="bora-wrist__short"><strong>{alert.title}</strong><small>{alert.app}</small></p>
                    : told.step === "done" ? <p className="bora-wrist__done"><svg viewBox="0 0 60 60" width="84" height="84" aria-hidden="true"><circle cx="30" cy="30" r="27" pathLength="100" /><path d="m19 31 8 8 15-17" pathLength="100" /></svg>{told.say}</p>
                    : <><div className="bora-wrist__letter"><small>{alert.app}</small><strong>{alert.title}</strong>{alert.text}</div>
                      {alert.actions?.map((action) => <button key={action.label} type="button" data-main={action.main || undefined} onClick={(event) => {
                        event.stopPropagation(); action.onPress(); feel(action.main ? "done" : "off");
                        say(action.main ? "success" : "tap-soft", { volume: 0.35 });
                        setTold({ ...told, step: "done", say: action.done ?? action.label });
                        setTimeout(() => { setTold((is) => (is?.id === told.id ? undefined : is)); onAlertEnd?.(told.id); }, 1500);
                      }}>{action.label}</button>)}
                      <button type="button" onClick={endAlert}>Dismiss</button></>}
                </div>
              )}
            </div>
            <i className="bora-wrist__shine" aria-hidden="true" />
          </div>
        </div>
      </div>
    </>
  );
}

const css = `
.bora-wrist {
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
:where(.dark, [data-theme="dark"]) .bora-wrist {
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
.bora-wrist { --_ringed: #4a4a4d; --_metal: linear-gradient(100deg, #5e5e62, #1f1f21 12%, #38383b 46%, #18181a 84%, #616166); --_font: ui-rounded, "SF Compact Rounded", "SF Pro Rounded", -apple-system, var(--bora-font, inherit), system-ui, sans-serif; position: relative; max-width: 100%; aspect-ratio: ${STAGE} / ${TALL}; font-size: 16px; line-height: 1.25; text-align: left; user-select: none; }
.bora-wrist[data-finish="silver"] { --_ringed: #f4f4f5; --_metal: linear-gradient(100deg, #fff, #a9aaae 11%, #e9eaec 42%, #b1b2b6 82%, #fbfbfb); }
.bora-wrist[data-finish="natural"] { --_ringed: #cfc6b8; --_metal: linear-gradient(100deg, #d9d0c2, #857c70 11%, #b9afa0 44%, #81786c 84%, #d5ccbd); }
.bora-wrist button { margin: 0; padding: 0; border: 0; background: none; color: inherit; font: inherit; cursor: default; }
.bora-wrist p { margin: 0; }
.bora-wrist__stage { position: absolute; top: 0; left: 0; width: ${STAGE}px; height: ${TALL}px; transform-origin: 0 0; }
.bora-wrist__band { position: absolute; left: 45px; width: 194px; height: 150px; background: linear-gradient(90deg, rgb(0 0 0 / 0.5), rgb(0 0 0 / 0.08) 9%, rgb(255 255 255 / 0.13) 26%, rgb(255 255 255 / 0.04) 60%, rgb(0 0 0 / 0.1) 90%, rgb(0 0 0 / 0.55)), var(--_band); }
.bora-wrist__band:nth-child(1) { top: 0; clip-path: path("M20 0H174Q176 62 184 92Q190 112 194 150H0Q4 112 10 92Q18 62 20 0Z"); }
.bora-wrist__band:nth-child(2) { bottom: 0; clip-path: path("M0 0H194Q190 38 184 58Q176 88 174 150H20Q18 88 10 58Q4 38 0 0Z"); }
.bora-wrist__band::before { content: ""; position: absolute; inset: 0; background: linear-gradient(rgb(0 0 0 / 0.72), rgb(0 0 0 / 0.16) 30%, rgb(255 255 255 / 0.05) 56%, rgb(0 0 0 / 0.1) 72%, rgb(0 0 0 / 0.62) 84%); }
.bora-wrist__band:nth-child(2)::before { scale: 1 -1; }
.bora-wrist__case { position: absolute; top: 118px; left: 24px; box-sizing: border-box; width: 236px; height: 276px; padding: 7px; border-radius: 68px; background: var(--_metal); box-shadow: inset 0 0 0 0.8px var(--_ringed), inset 0 0 4px 2px rgb(0 0 0 / 0.42), 0 0 0 0.5px rgb(0 0 0 / 0.5), 0 26px 36px -18px rgb(0 0 0 / 0.6), 0 5px 12px -3px rgb(0 0 0 / 0.42); }
.bora-wrist__case::before { content: ""; position: absolute; inset: 5px; border-radius: 63px; background: #050505; box-shadow: 0 0 0 0.7px #000, inset 0 0 0 1px rgb(255 255 255 / 0.13), inset 0 0 7px 1.5px rgb(255 255 255 / 0.1); }
.bora-wrist__glass { position: absolute; top: 14px; left: 14px; width: ${W}px; height: ${H}px; overflow: clip; isolation: isolate; border-radius: 52px; background: #000; color: #fff; font-family: var(--_font); }
.bora-wrist__shine { position: absolute; inset: 5px; border-radius: 63px; background: linear-gradient(128deg, rgb(255 255 255 / 0.12), rgb(255 255 255 / 0.02) 24%, transparent 25% 100%); pointer-events: none; }
.bora-wrist .bora-wrist__crown { position: absolute; top: 172px; left: 257px; width: 15px; height: 50px; touch-action: none; cursor: ns-resize; }
.bora-wrist__crown::before { content: ""; position: absolute; inset: -14px -16px -10px -10px; }
.bora-wrist__crown::after { content: ""; position: absolute; top: 5px; bottom: 5px; left: 0; width: 5px; background: #0a0a0a; }
.bora-wrist__crown > i { position: absolute; inset: 0 0 0 3px; overflow: hidden; border-radius: 3px 5.5px 5.5px 3px; background: linear-gradient(rgb(0 0 0 / 0.72), rgb(255 255 255 / 0.12) 26%, rgb(255 255 255 / 0.22) 40%, transparent 58%, rgb(0 0 0 / 0.76)), repeating-linear-gradient(rgb(0 0 0 / 0.55) 0 1px, transparent 1px 2.6px) 0 var(--turn, 0) / 100% 2.6px, var(--_metal); box-shadow: 0 0 0 0.5px rgb(0 0 0 / 0.5), 2px 5px 8px -2px rgb(0 0 0 / 0.4); transition: translate 120ms; }
.bora-wrist__crown > i::after { content: ""; position: absolute; inset: 0 0 0 auto; width: 2px; background: #b5452b; opacity: 0.85; }
.bora-wrist__crown:active > i { translate: -1.5px 0; }
.bora-wrist .bora-wrist__side { position: absolute; top: 258px; left: 259.5px; z-index: 1; width: 4px; height: 66px; border-radius: 2px 4px 4px 2px; background: linear-gradient(rgb(0 0 0 / 0.5), transparent 10% 90%, rgb(0 0 0 / 0.55)), var(--_metal); box-shadow: 0 0 0 0.5px rgb(0 0 0 / 0.5); transition: translate 120ms; }
.bora-wrist__side::before { content: ""; position: absolute; inset: -6px -24px -8px -2px; }
.bora-wrist__side:active { translate: -1.5px 0; }

.bora-wrist__glass > * { position: absolute; inset: 0; }
.bora-wrist__faces { transition: scale 520ms var(--_ease), opacity 320ms, filter 400ms; }
.bora-wrist__glass:not([data-view="face"]) > .bora-wrist__faces { opacity: 0; scale: 0.28; }
.bora-wrist__glass[data-busy] > :is(.bora-wrist__faces, .bora-wrist__hive, .bora-wrist__app) { filter: blur(9px) brightness(0.4); }
.bora-wrist__strip { position: absolute; inset: 0 auto 0 0; display: flex; opacity: calc(1 - var(--away, 0) * 0.86); transition: translate 460ms var(--_ease); }
.bora-wrist__strip[data-held] { transition: none; }
.bora-wrist__strip > section { position: relative; flex: none; box-sizing: border-box; width: ${W}px; height: ${H}px; scale: calc(1 - var(--away, 0) * 0.1); }
.bora-wrist__modular { padding: 17px 15px 0; }
.bora-wrist__modular > p { padding-left: 17px; font-size: 14px; font-weight: 600; }
.bora-wrist__modular > p > b { color: var(--_accent); font-weight: 600; text-transform: uppercase; }
.bora-wrist__modular > time { display: block; margin-top: -5px; font-size: 68px; font-weight: 500; font-variant-numeric: tabular-nums; letter-spacing: -0.045em; line-height: 1; text-align: right; }
.bora-wrist__modular > time > i { position: relative; top: -0.07em; font-style: normal; }
.bora-wrist__modular > div { position: relative; display: grid; grid-template-columns: 26px 1fr; gap: 9px; align-items: center; margin-top: 7px; padding: 8px 11px 13px 10px; border-radius: 17px; background: rgb(255 255 255 / 0.11); }
.bora-wrist__modular > div > span { display: grid; place-items: center; }
.bora-wrist__modular > div > p { overflow: hidden; color: #c9c4b9; font-size: 13px; line-height: 1.25; text-overflow: ellipsis; white-space: nowrap; }
.bora-wrist__modular > div strong { display: block; color: #fff; font-size: 14px; font-weight: 600; }
.bora-wrist__modular > div > i { position: absolute; inset: auto 11px 6px; height: 2.5px; overflow: hidden; border-radius: 2px; background: rgb(255 255 255 / 0.16); }
.bora-wrist__modular > div > i > i { display: block; height: 100%; border-radius: 2px; background: var(--_accent); transition: width 700ms var(--_ease); }
.bora-wrist__modular > span { position: absolute; inset: auto 15px 13px; display: flex; justify-content: space-between; }
.bora-wrist__gauge { position: relative; display: grid; place-items: center; }
.bora-wrist__gauge > svg { position: absolute; inset: 0; fill: none; stroke: rgb(255 255 255 / 0.2); stroke-width: 4.6; stroke-linecap: round; }
.bora-wrist__gauge > svg > path + path { stroke: var(--_accent); transition: stroke-dasharray 700ms var(--_ease); }
.bora-wrist__gauge > i { display: grid; place-items: center; margin-top: -3px; font-size: 17px; font-style: normal; font-weight: 600; }
.bora-wrist__gauge > b { position: absolute; bottom: -1px; font-size: 11.5px; font-weight: 600; font-variant-numeric: tabular-nums; line-height: 1; }
.bora-wrist__contour > svg { display: block; width: 100%; height: 100%; }
.bora-wrist__contour text { fill: #f4f0e6; font-size: 23px; font-weight: 500; }
.bora-wrist__contour text[data-date] { fill: #c9c4b9; font-size: 13px; font-weight: 600; text-transform: uppercase; }
.bora-wrist__contour tspan { fill: var(--_accent); }
.bora-wrist__contour g { transform-origin: 104px 124px; animation: bora-wrist-turn linear infinite; }
.bora-wrist__contour > .bora-wrist__gauge { position: absolute; bottom: 51px; left: 83px; z-index: -1; }
.bora-wrist__tall > time { position: absolute; inset: 0; display: grid; align-content: center; justify-items: center; font-size: 140px; font-weight: 700; font-variant-numeric: tabular-nums; letter-spacing: -0.07em; line-height: 0.76; }
.bora-wrist__tall span { padding: 0 0.07em 0.02em 0; }
.bora-wrist__tall span:first-child { background: linear-gradient(#f4f0e6, #d8cfbb); -webkit-background-clip: text; background-clip: text; color: transparent; }
.bora-wrist__tall span:last-child { background: linear-gradient(color-mix(in srgb, var(--_accent) 80%, #fff), color-mix(in srgb, var(--_accent) 62%, #8a1f08)); -webkit-background-clip: text; background-clip: text; color: transparent; }
.bora-wrist__tall > svg { position: absolute; inset: 0; fill: none; stroke: rgb(255 255 255 / 0.1); stroke-width: 4; stroke-linecap: round; }
.bora-wrist__tall > svg > path + path { stroke: var(--_accent); stroke-dasharray: 100; animation: bora-wrist-lap linear infinite; }
.bora-wrist__stack { position: absolute; inset: 0; overflow: hidden auto; padding: 0 9px 26px; border-radius: 52px; scrollbar-width: none; touch-action: pan-y; }
.bora-wrist__stack::-webkit-scrollbar, .bora-wrist__scroll::-webkit-scrollbar, .bora-wrist__alert::-webkit-scrollbar { display: none; }
.bora-wrist__stack > i { display: block; height: ${H}px; }
.bora-wrist__stack > i:last-child { height: 100%; }
.bora-wrist__stack > div { box-sizing: border-box; min-height: 92px; margin-bottom: 7px; padding: 13px 15px; border-radius: 27px; background: #232120; }
@supports (animation-timeline: view()) { .bora-wrist__stack > div, .bora-wrist__scroll > * > li { animation: bora-wrist-rise linear both; animation-timeline: view(); animation-range: entry 0% entry 100%; } }

.bora-wrist__hive { touch-action: none; transition: opacity 260ms, scale 460ms var(--_ease), filter 400ms; }
.bora-wrist__glass:not([data-view="apps"]) > .bora-wrist__hive { opacity: 0; pointer-events: none; }
.bora-wrist__glass[data-view="face"] > .bora-wrist__hive { scale: 2.2; }
.bora-wrist__hive > button { position: absolute; top: calc(50% - 26px); left: calc(50% - 26px); width: 52px; height: 52px; border-radius: 50%; will-change: transform; }
.bora-wrist__hive > button > span { display: grid; place-items: center; width: 100%; height: 100%; overflow: hidden; border-radius: 50%; background: #fff; color: #18181b; transition: filter 160ms; }
.bora-wrist__hive > button:active > span { filter: brightness(0.65); }

.bora-wrist__app { display: flex; flex-direction: column; overflow: hidden; border-radius: 52px; background: #000; transition: filter 400ms; }
.bora-wrist__app > header { position: relative; z-index: 1; flex: none; display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: 7px; height: 45px; padding: 7px 27px 0 17px; box-sizing: border-box; font-size: 15px; }
.bora-wrist .bora-wrist__app > header > button { position: relative; display: grid; place-items: center; width: 27px; height: 27px; border-radius: 50%; background: rgb(255 255 255 / 0.16); }
.bora-wrist__app > header > button::before { content: ""; position: absolute; inset: -9px; }
.bora-wrist__app > header > strong { overflow: hidden; color: var(--_accent); font-weight: 600; text-overflow: ellipsis; white-space: nowrap; }
.bora-wrist__app > header > time { font-weight: 500; font-variant-numeric: tabular-nums; }
.bora-wrist__scroll { flex: 1; min-height: 0; overflow: hidden auto; padding: 2px 9px 22px; scrollbar-width: none; }

.bora-wrist__control { z-index: 5; display: grid; grid-template-columns: 1fr 1fr; align-content: center; gap: 8px; padding: 0 13px; animation: bora-wrist-up 460ms var(--_ease); }
.bora-wrist .bora-wrist__control > * { display: grid; place-items: center; height: 74px; border-radius: 37px; background: rgb(255 255 255 / 0.17); box-shadow: inset 0 1px 1px rgb(255 255 255 / 0.16); }
.bora-wrist .bora-wrist__control > p { display: block; color: #6fd78f; font-size: 27px; font-weight: 600; line-height: 74px; text-align: center; }
.bora-wrist__control small { font-size: 16px; }
.bora-wrist .bora-wrist__control > button[aria-pressed="true"] { background: #c9492b; }
.bora-wrist .bora-wrist__torch { z-index: 6; background: #fffdf6; box-shadow: 0 0 90px 30px #fffdf6; animation: bora-wrist-in 300ms; }
.bora-wrist:has(.bora-wrist__torch) .bora-wrist__case { box-shadow: inset 0 0 0 0.8px var(--_ringed), 0 0 130px 40px rgb(255 247 224 / 0.75); }

.bora-wrist__alert { z-index: 7; display: flex; flex-direction: column; align-items: stretch; gap: 7px; overflow: hidden auto; box-sizing: border-box; padding: 13px 9px 22px; scrollbar-width: none; animation: bora-wrist-in 260ms; }
.bora-wrist__who { position: relative; z-index: 1; flex: none; display: grid; place-items: center; align-self: center; width: 52px; height: 52px; overflow: hidden; border-radius: 50%; background: #fff; color: #18181b; transition: scale 520ms var(--_ease), margin 520ms var(--_ease), translate 520ms var(--_ease); animation: bora-wrist-pop 700ms cubic-bezier(0.3, 1.5, 0.4, 1); }
[data-step="short"] > .bora-wrist__who { margin: 34px 0 24px; scale: 1.7; }
[data-step="long"] > .bora-wrist__who { margin: -3px 0 -25px; scale: 0.72; }
[data-step="done"] > .bora-wrist__who { display: none; }
.bora-wrist__short { display: grid; gap: 2px; padding: 0 6px; font-size: 19px; text-align: center; animation: bora-wrist-up 520ms 90ms var(--_ease) both; }
.bora-wrist__short > strong { font-weight: 600; line-height: 1.15; }
.bora-wrist__short > small { color: var(--_accent); font-size: 14px; }
.bora-wrist__letter { padding: 21px 14px 13px; border-radius: 25px; background: #262423; color: #d9d4c8; font-size: 15px; animation: bora-wrist-up 520ms var(--_ease); }
.bora-wrist__letter > small { display: block; color: var(--_accent); font-size: 13px; text-align: center; }
.bora-wrist__letter > strong { display: block; margin: 3px 0; color: #fff; font-size: 16.5px; font-weight: 600; line-height: 1.2; }
.bora-wrist .bora-wrist__alert > button { flex: none; height: 44px; border-radius: 22px; background: #33302e; font-weight: 600; animation: bora-wrist-up 520ms 60ms var(--_ease) both; transition: scale 260ms var(--_ease); }
.bora-wrist__alert > button:active { scale: 0.96; }
.bora-wrist .bora-wrist__alert > button[data-main] { background: var(--_accent); color: #1c1509; }
.bora-wrist .bora-wrist__done { display: grid; justify-items: center; gap: 12px; margin: auto; font-size: 18px; font-weight: 600; }
.bora-wrist__done > svg { fill: none; stroke: #6fd78f; stroke-width: 4; stroke-linecap: round; stroke-linejoin: round; }
.bora-wrist__done > svg > * { stroke-dasharray: 100; animation: bora-wrist-draw 620ms var(--_ease) both; }
.bora-wrist__done > svg > path { animation-delay: 180ms; }
.bora-wrist :is(button, [tabindex]):focus-visible { outline: 2.5px solid var(--_focus); outline-offset: 2px; }
.bora-wrist :is(.bora-wrist__stack, .bora-wrist__scroll):focus-visible { outline-offset: -4px; }
@keyframes bora-wrist-turn { to { transform: rotate(360deg); } }
@keyframes bora-wrist-lap { from { stroke-dashoffset: 100; } to { stroke-dashoffset: 0; } }
@keyframes bora-wrist-draw { from { stroke-dashoffset: 100; } to { stroke-dashoffset: 0; } }
@keyframes bora-wrist-in { from { opacity: 0; } }
@keyframes bora-wrist-up { from { opacity: 0; translate: 0 34px; } }
@keyframes bora-wrist-pop { from { opacity: 0; transform: scale(0.3); } }
@keyframes bora-wrist-rise { from { opacity: 0.3; scale: 0.78; } to { opacity: 1; scale: 1; } }
@media (prefers-reduced-motion: reduce) { .bora-wrist *, .bora-wrist *::before { transition-duration: 0s !important; } .bora-wrist :is(.bora-wrist__control, .bora-wrist__alert, .bora-wrist__alert *, .bora-wrist__stack > div, .bora-wrist__scroll li) { animation: none !important; } .bora-wrist :is(.bora-wrist__contour g, .bora-wrist__tall path) { animation-timing-function: step-end; animation-play-state: paused; } }
`;
