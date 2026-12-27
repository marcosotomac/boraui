"use client";

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { AiLogo, type AiBrand } from "../registry/boraui/ai-logo";
import { AppLogo } from "../registry/boraui/app-logo";
import type { IpadApp, IpadNote } from "../registry/boraui/ipad-home";
import { BoraIcon, SafariIcon } from "./mac-icons";
import { deskApps } from "./desk-apps";
import "./pad-apps.css";

const ai = (brand: AiBrand, size = 56) => <AiLogo brand={brand} size={size} label={null} />;
const fill = { width: "100%", height: "100%", display: "block" } as const;

const SketchIcon = () => (
  <svg viewBox="0 0 64 64" style={fill} aria-hidden="true"><defs><linearGradient id="pad-sketch" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#fdfbf5" /><stop offset="1" stopColor="#e9e3d5" /></linearGradient></defs><rect width="64" height="64" fill="url(#pad-sketch)" /><path d="M9 45c7-13 13-15 15-9s-5 12-1 12 7-11 12-11 1 9 6 9 5-4 14-5" fill="none" stroke="#b5452b" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" /><path d="m35 31 13.5-17.5a4 4 0 0 1 6.3 4.9L41.3 35.9 34 39Z" fill="#26221d" /><path d="m35 31 6.3 4.9L34 39Z" fill="#e2a043" /></svg>
);
const ClockIcon = () => (
  <svg viewBox="0 0 64 64" style={fill} aria-hidden="true"><rect width="64" height="64" fill="#141312" /><circle cx="32" cy="32" r="25" fill="#f7f4ec" />{Array.from({ length: 12 }, (_, i) => <path key={i} d="M32 10v3.5" stroke="#26221d" strokeWidth={i % 3 ? 1.4 : 2.6} strokeLinecap="round" transform={`rotate(${i * 30} 32 32)`} />)}<path d="M32 32 22.5 22M32 32l13-9.5" stroke="#141312" strokeWidth="2.8" strokeLinecap="round" /><path d="M32 38V13" stroke="#d2542f" strokeWidth="1.2" /><circle cx="32" cy="32" r="2" fill="#d2542f" /></svg>
);
const ChartsIcon = () => (
  <svg viewBox="0 0 64 64" style={fill} aria-hidden="true"><rect width="64" height="64" fill="#1c1a18" /><g fill="#e9e3d5"><rect x="13" y="34" width="8" height="17" rx="3" opacity="0.4" /><rect x="24" y="26" width="8" height="25" rx="3" opacity="0.65" /><rect x="35" y="30" width="8" height="21" rx="3" opacity="0.8" /></g><rect x="46" y="14" width="8" height="37" rx="3" fill="#e2a043" /></svg>
);

type Dot = [x: number, y: number, press: number];
type Stroke = { ink: string; size: number; dots: Dot[] };
const inks = [["Graphite", "#26231f"], ["Brick", "#b5452b"], ["Amber", "#d8912c"], ["Sea", "#2f6f78"]] as const;

/** A first drawing, so the page is never empty: a sail on the water. */
const first = (): Stroke[] => {
  const along = (n: number, at: (t: number) => [number, number], press = 0.5): Dot[] => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, [x, y] = at(t); return [x, y, press * (0.55 + 0.75 * Math.sin(Math.PI * t))]; });
  return [
    { ink: "#26231f", size: 9, dots: along(40, (t) => [0.5 + 0.012 * Math.sin(t * 5), 0.17 + t * 0.46]) },
    { ink: "#b5452b", size: 12, dots: along(60, (t) => [0.515 + 0.21 * Math.sin(Math.PI * t * 0.94), 0.2 + t * 0.37]) },
    { ink: "#b5452b", size: 9, dots: along(40, (t) => [0.51 + t * 0.075, 0.572 + 0.016 * Math.sin(t * 3)]) },
    { ink: "#d8912c", size: 10, dots: along(50, (t) => [0.488 - 0.13 * Math.sin(Math.PI * t * 0.9), 0.26 + t * 0.31]) },
    { ink: "#26231f", size: 13, dots: along(70, (t) => [0.31 + t * 0.4, 0.635 + 0.085 * Math.sin(Math.PI * t)]) },
    { ink: "#26231f", size: 9, dots: along(50, (t) => [0.31 + t * 0.4, 0.635 - 0.008 * Math.sin(t * 9)]) },
    ...[0, 1, 2].map((row): Stroke => ({ ink: "#2f6f78", size: 9 - row * 2, dots: along(110, (t) => [0.16 + row * 0.07 + t * (0.7 - row * 0.15), 0.755 + row * 0.055 + 0.011 * Math.sin(t * (26 - row * 5) + row * 2)]) })),
  ];
};

/** A page to draw on. The line gets thinner when you go fast, and a real pencil adds its pressure. */
export function SketchApp() {
  const paper = useRef<HTMLCanvasElement>(null);
  const strokes = useRef<Stroke[]>([]);
  const now = useRef<Stroke | undefined>(undefined);
  const [ink, setInk] = useState<string>(inks[1][1]);
  const [size, setSize] = useState(9);
  const [count, setCount] = useState(0);

  function draw(until = Infinity) {
    const el = paper.current;
    if (!el) return;
    const g = el.getContext("2d")!, w = el.width, h = el.height, k = w / el.offsetWidth;
    g.clearRect(0, 0, w, h);
    g.lineCap = g.lineJoin = "round";
    // The drawing keeps its shape whatever the page measures
    const side = Math.min(w, h * 1.33), high = side * 0.75, left = (w - side) / 2, top = (h - high) / 2;
    for (const { ink, size, dots } of strokes.current) {
      g.strokeStyle = ink;
      for (let i = 1; i < dots.length && until-- > 0; i++) {
        const [ax, ay] = dots[Math.max(0, i - 2)], [bx, by, p] = dots[i - 1], [cx, cy, q] = dots[i];
        g.lineWidth = size * k * (p + q) / 2 * 1.5;
        g.beginPath();
        g.moveTo(left + ((ax + bx) / 2) * side, top + ((ay + by) / 2) * high);
        g.quadraticCurveTo(left + bx * side, top + by * high, left + ((bx + cx) / 2) * side, top + ((by + cy) / 2) * high);
        g.stroke();
      }
    }
  }
  useEffect(() => {
    const el = paper.current!;
    let frame = 0;
    strokes.current = first();
    setCount(strokes.current.length);
    const watch = new ResizeObserver(() => { el.width = el.offsetWidth * 2; el.height = el.offsetHeight * 2; draw(); });
    watch.observe(el);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      let dots = 0;
      const more = () => { if (now.current) return; dots += 7; draw(dots); if (dots < 700) frame = requestAnimationFrame(more); };
      frame = requestAnimationFrame(more);
    }
    return () => { cancelAnimationFrame(frame); watch.disconnect(); };
  }, []);

  const at = (event: { clientX: number; clientY: number }): [number, number] => {
    const box = paper.current!.getBoundingClientRect(), side = Math.min(box.width, box.height * 1.33);
    return [(event.clientX - box.left - (box.width - side) / 2) / side, (event.clientY - box.top - (box.height - side * 0.75) / 2) / (side * 0.75)];
  };
  function down(event: PointerEvent<HTMLCanvasElement>) {
    if (event.button) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    now.current = { ink, size, dots: [[...at(event), 0.4]] };
    strokes.current.push(now.current);
  }
  function move(event: PointerEvent<HTMLCanvasElement>) {
    const stroke = now.current;
    if (!stroke) return;
    for (const one of event.nativeEvent.getCoalescedEvents?.() ?? [event.nativeEvent]) {
      const [x, y] = at(one), [px, py, before] = stroke.dots.at(-1)!, far = Math.hypot(x - px, y - py);
      if (far < 0.0015) continue;
      const press = one.pointerType === "pen" ? 0.15 + one.pressure : Math.max(0.22, 0.85 - far * 20);
      stroke.dots.push([x, y, before * 0.75 + press * 0.25]);
    }
    draw();
  }
  function up() { if (now.current) { now.current = undefined; setCount(strokes.current.length); } }
  const set = (next: Stroke[]) => { strokes.current = next; setCount(next.length); draw(); };
  return (
    <div className="pad-sketch">
      <canvas ref={paper} role="img" aria-label="A page to draw on" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
      <div className="pad-sketch__tools">
        {inks.map(([name, color]) => (
          <button key={name} type="button" aria-label={name} aria-pressed={ink === color} onClick={() => setInk(color)}>
            <svg viewBox="0 0 40 96" aria-hidden="true"><path d="M8 40 17.5 9h5L32 40v60H8Z" fill="#f6f2e8" /><path d="M8 40 17.5 9h5L32 40Z" fill="#e6dcc6" /><path d="M15.7 15 17.5 9 20 2l2.5 7 1.8 6Z" fill={color} /><path d="M8 52h24v9H8z" fill={color} /><path d="M26 38h6v62h-6z" fill="#000" opacity="0.07" /></svg>
          </button>
        ))}
        <span role="group" aria-label="Thickness">{[5, 9, 18].map((one, i) => <button key={one} type="button" aria-label={["Fine", "Medium", "Bold"][i]} aria-pressed={size === one} onClick={() => setSize(one)}><i style={{ width: one + 3, height: one + 3, background: ink }} /></button>)}</span>
        <button type="button" disabled={!count} onClick={() => set(strokes.current.slice(0, -1))}>Undo</button>
        <button type="button" disabled={!count} onClick={() => set([])}>Clear</button>
      </div>
    </div>
  );
}

const answers: Record<string, string> = {
  "What is left for today?": "Two things. The release notes need your eyes, and the design review moved to 4:30. The rest is done or waiting on someone else.",
  "Draft the release note": "“The desk got bigger. BoraUI now has an iPad and a watch, next to the Mac. Everything opens, moves and answers to your hand.” Want it shorter?",
  "Who is waiting on me?": "Codex, since 11 minutes ago. It wants to push to main and asks for a yes. It is on your wrist too.",
};
/** Asks, and the answer arrives word by word. */
export function ClaudeApp() {
  const [talk, setTalk] = useState([{ ask: "What is left for today?", words: 99 }]);
  const last = talk.at(-1)!, full = answers[last.ask].split(" ").length, busy = last.words < full;
  useEffect(() => {
    if (!busy) return;
    const next = setTimeout(() => setTalk((all) => [...all.slice(0, -1), { ...last, words: last.words + 1 }]), 46);
    return () => clearTimeout(next);
  });
  return (
    <div className="pad-claude">
      <aside><strong>Claude</strong>{["Today", "Launch of the desk", "Names for a boat", "Trip to Paracas"].map((name, i) => <span key={name} data-on={!i || undefined}>{name}</span>)}</aside>
      <div>
        <div className="pad-claude__talk" aria-live="polite">{talk.map(({ ask, words }, i) => <div key={i}><p data-me>{ask}</p><div>{ai("claude", 26)}<p>{answers[ask].split(" ").slice(0, words).map((word, j) => <span key={j}>{word} </span>)}</p></div></div>)}</div>
        <div className="pad-claude__ask">{Object.keys(answers).filter((ask) => ask !== last.ask).map((ask) => <button key={ask} type="button" disabled={busy} onClick={() => setTalk((all) => [...all, { ask, words: 0 }])}>{ask}</button>)}</div>
      </div>
    </div>
  );
}

/** The hands go on their own: they start where the hour is and never stop. */
function Hands({ size }: { size?: number }) {
  const [start, setStart] = useState<number>();
  useEffect(() => { const now = new Date(); setStart(now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds() + now.getMilliseconds() / 1000); }, []);
  return (
    <svg className="pad-hands" viewBox="0 0 200 200" width={size} role="img" aria-label="Clock">
      <circle cx="100" cy="100" r="94" fill="#f7f4ec" />
      {Array.from({ length: 60 }, (_, i) => <path key={i} d={i % 5 ? "M100 13v5" : "M100 13v11"} stroke="#1c1a18" strokeWidth={i % 5 ? 1.2 : 3} strokeLinecap="round" opacity={i % 5 ? 0.4 : 1} transform={`rotate(${i * 6} 100 100)`} />)}
      {start !== undefined && ([[43200, "M100 100V54", 8], [3600, "M100 100V28", 6]] as const).map(([lap, path, wide]) => <g key={lap} style={{ animationDuration: `${lap}s`, animationDelay: `${-start}s` }}><path d={path} stroke="#1c1a18" strokeWidth={wide} strokeLinecap="round" /></g>)}
      {start !== undefined && <g style={{ animationDuration: "60s", animationDelay: `${-start}s` }}><path d="M100 118V20" stroke="#c9492b" strokeWidth="2.2" strokeLinecap="round" /><circle cx="100" cy="100" r="5" fill="#c9492b" /></g>}
    </svg>
  );
}
export const ClockApp = () => <div className="pad-clock"><Hands />{[["Lima", 0], ["Lisbon", 5], ["Tokyo", 14]].map(([city, ahead]) => <p key={city}><strong>{city}</strong><span>{ahead ? `${ahead} hours ahead` : "Here"}</span></p>)}</div>;

const limits: [AiBrand, string, number, string][] = [["claude", "Claude Max", 38, "3h 31m"], ["openai", "Codex", 10, "3h 29m"], ["antigravity", "Antigravity", 74, "10h 05m"]];
const Square = ({ children, className = "" }: { children: ReactNode; className?: string }) => <div className={`pad-widget ${className}`}>{children}</div>;
export const padWidgets = (
  <>
    <Square className="pad-widget--clock"><Hands /></Square>
    <Square className="pad-widget--limits">{limits.map(([brand, name, used, resets]) => (
      <p key={brand}><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="27" /><circle cx="32" cy="32" r="27" pathLength="100" strokeDasharray={`${100 - used} 100`} style={{ stroke: used > 60 ? "#e2a043" : "#f4f0e6" }} /></svg><i>{ai(brand, 26)}</i><strong>{100 - used}%</strong><span>{name}<br />{resets}</span></p>
    ))}</Square>
    <Square className="pad-widget--day"><small>Up next</small>{[["2:00", "Design review", "#e2a043"], ["4:30", "Ship the iPad", "#d2542f"], ["6:00", "Sailing", "#7fb0b4"]].map(([when, what, color]) => <p key={when}><i style={{ background: color }} /><strong>{what}</strong><span>{when}</span></p>)}</Square>
  </>
);

export const padNotes: IpadNote[] = [
  { id: "a", icon: ai("claude", 32), title: "Claude", text: "The launch notes are ready to read.", when: "now", app: "claude" },
  { id: "b", icon: <AppLogo app="github" size={32} label={null} />, title: "GitHub", text: "All 68 checks passed on main.", when: "4m" },
];

const link = (id: "github" | "figma" | "slack" | "notion" | "gmail" | "google-calendar" | "linear" | "whatsapp", name: string, href: string, badge?: number): IpadApp & { href: string } => ({ id, name, icon: <AppLogo app={id} size={id === "figma" ? 60 : 56} label={null} />, badge, href });
const links = [link("gmail", "Gmail", "https://mail.google.com", 3), link("google-calendar", "Calendar", "https://calendar.google.com"), link("slack", "Slack", "https://slack.com", 12), link("notion", "Notion", "https://notion.so"), link("figma", "Figma", "https://figma.com"), link("linear", "Linear", "https://linear.app"), link("whatsapp", "WhatsApp", "https://web.whatsapp.com"), link("github", "GitHub", "https://github.com/marcosotomac/boraui")];
/** The apps with nothing inside open their own site. */
export const openLink = (id: string) => { const app = links.find((one) => one.id === id); if (app) window.open(app.href, "_blank", "noopener"); };

const desk = deskApps(), fromMac = (id: string, dark: boolean): IpadApp => { const app = desk.find((one) => one.id === id)!; return { id, name: app.app, icon: app.icon, tile: "none", children: <div className="pad-frommac">{app.children}</div>, dark, bar: dark ? "#141414" : undefined }; };
export const padApps: IpadApp[] = [
  { id: "safari", name: "Safari", icon: <SafariIcon />, tile: "none", url: "boraui.pages.dev", src: "/", dock: true },
  { id: "sketch", name: "Sketch", icon: <SketchIcon />, tile: "none", children: <SketchApp />, bar: "#f8f5ed", dock: true },
  { id: "claude", name: "Claude", icon: ai("claude", 58), tile: "#f4f0e6", children: <ClaudeApp />, badge: 1, dock: true },
  { ...fromMac("t3", false), dock: true },
  { ...fromMac("rex", true), dock: true },
  { id: "charts", name: "Charts", icon: <ChartsIcon />, tile: "none", src: "/charts" },
  { id: "clock", name: "Clock", icon: <ClockIcon />, tile: "none", children: <ClockApp />, dark: true, bar: "#141312" },
  { id: "bora", name: "BoraUI", icon: <BoraIcon />, tile: "none", url: "boraui.pages.dev/interactive", src: "/interactive" },
  fromMac("tailscale", false),
  ...links,
];
