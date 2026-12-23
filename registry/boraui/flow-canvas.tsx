"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { AgentMark } from "./agent-mark";
import { StatusIcon, type Status } from "./status-icon";

export type FlowStep = {
  id: string;
  title: string;
  /** One line: what it does, or what it is doing now. */
  detail?: string;
  /** The place of its top left corner. A step is 224 by 88. */
  x: number;
  y: number;
  /** The kind of step in a word: "When", "Agent", "Choose". */
  kind?: string;
  /** The name of the agent that does it. It shows its creature. */
  agent?: string;
  /** The logo of its app, 24 pixels wide. */
  logo?: ReactNode;
  status?: Status;
  /** Something a person has to settle, hanging from the step. */
  ask?: { text: string; choices: { label: string; logo?: ReactNode; onClick: () => void }[] };
};

export type FlowLink = {
  from: string;
  to: string;
  /** When it goes this way: "Yes", "Over $50". */
  label?: string;
};

export type FlowCanvasProps = {
  /** What the flow does, for screen readers. */
  label: string;
  steps: FlowStep[];
  links: FlowLink[];
  /** The way the work goes. A flow to the right turns by itself to go down on a phone. */
  direction?: "right" | "down";
  selected?: string;
  onSelect?: (id: string | undefined) => void;
  /** Makes steps movable, with the pointer or the arrow keys. */
  onMove?: (id: string, place: { x: number; y: number }) => void;
  /** Lets people pull a string from one step to another. */
  onLink?: (from: string, to: string) => void;
  /** Receives the text dragged from a palette, and where it landed. */
  onDrop?: (text: string, place: { x: number; y: number }) => void;
  /** Buttons at the bottom right: test, run. */
  actions?: ReactNode;
  className?: string;
};

const W = 224;
const H = 88;
const ZOOM = [0.35, 1.6] as const;
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

/** Work drawn as kites on strings. The strings sway when a step moves, and carry the job along when it runs. */
export function FlowCanvas({ label, steps: given, links, direction = "right", selected, onSelect, onMove, onLink, onDrop, actions, className }: FlowCanvasProps) {
  const box = useRef<HTMLDivElement>(null);
  const [view, setView] = useState({ x: 0, y: 0, zoom: 1 });
  const [held, setHeld] = useState<"steps" | "canvas">();
  const [pull, setPull] = useState<{ from: string; x: number; y: number }>();
  const [sway, setSway] = useState<Record<string, number>>({});
  const push = useRef<Record<string, { at: number; speed: number }>>({});
  const frame = useRef(0);
  const touched = useRef(false);
  const drag = useRef<{ kind: "canvas" | "step" | "pull"; id?: string; x: number; y: number; startX: number; startY: number; moved: boolean } | undefined>(undefined);
  const [narrow, setNarrow] = useState(false);
  const turned = narrow && direction === "right";
  const across = direction === "right" && !turned;
  // Turning swaps the axes, and spreads the rows enough for steps to stand side by side
  const spread = Math.max(1.1, 244 / Math.min(222, ...given.flatMap((a) => given.map((b) => (a.id !== b.id && Math.abs(a.x - b.x) < W ? Math.max(40, Math.abs(a.y - b.y)) : 222)))));
  const steps = turned ? given.map((step) => ({ ...step, x: step.y * spread, y: step.x * 0.5 })) : given;
  const place = (id: string, at: { x: number; y: number }) => onMove?.(id, turned ? { x: Math.round(at.y / 0.5), y: Math.round(at.x / spread) } : at);
  const find = (id: string) => steps.find((step) => step.id === id);

  const fit = useCallback(() => {
    const el = box.current;
    if (!el || !steps.length || !el.clientWidth) return;
    const left = Math.min(...steps.map((step) => step.x));
    const top = Math.min(...steps.map((step) => step.y));
    const wide = Math.max(...steps.map((step) => step.x + W)) - left;
    const tall = Math.max(...steps.map((step) => step.y + H + (step.ask ? 104 : 0))) - top;
    const small = el.clientWidth < 560;
    const bar = el.clientWidth <= 340 ? 118 : 58; // the tools and the actions, on two rows when they do not fit in one
    const zoom = clamp(Math.min((el.clientWidth - (small ? 28 : 56)) / wide, (el.clientHeight - 58 - bar) / tall), small ? 0.5 : ZOOM[0], 1.1);
    // When it can't all be read at once, it opens on the step that matters now
    const star = steps.find((step) => step.status === "waiting" || step.status === "error") ?? steps.find((step) => step.status === "running") ?? steps[0];
    const center = (size: number, from: number, length: number, at: number, own: number) => (length * zoom <= size ? (size - length * zoom) / 2 - from * zoom : clamp(size / 2 - (at + own / 2) * zoom, size - 14 - (from + length) * zoom, 14 - from * zoom));
    setView({ zoom, x: center(el.clientWidth, left, wide, star.x, W), y: center(el.clientHeight - bar, top, tall, star.y, H + (star.ask ? 104 : 0)) });
  }, [given, turned]);

  // Keeps everything in view until a person moves the canvas
  const refit = useRef(fit);
  useEffect(() => { refit.current = fit; });
  useEffect(() => { if (!touched.current && !drag.current) refit.current(); }, [steps.length, links.length, turned]);
  useEffect(() => {
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => { setNarrow(box.current!.clientWidth < 560); if (!touched.current) refit.current(); });
    observer.observe(box.current!);
    return () => { observer.disconnect(); cancelAnimationFrame(frame.current); };
  }, []);

  function zoomTo(next: number, center?: { x: number; y: number }) {
    touched.current = true;
    setView((now) => {
      const el = box.current!;
      const at = center ?? { x: el.clientWidth / 2, y: el.clientHeight / 2 };
      const zoom = clamp(next, ...ZOOM);
      return { zoom, x: at.x - ((at.x - now.x) / now.zoom) * zoom, y: at.y - ((at.y - now.y) / now.zoom) * zoom };
    });
  }

  // React listens to wheel passively, and a pinch has to be stopped from zooming the page
  useEffect(() => {
    const el = box.current!;
    function onWheel(event: WheelEvent) {
      const pinch = event.ctrlKey || event.metaKey;
      if (!pinch && !el.contains(document.activeElement)) return;
      event.preventDefault();
      touched.current = true;
      const place = local(event);
      if (pinch) setView((now) => { const zoom = clamp(now.zoom * Math.exp(-event.deltaY * 0.008), ...ZOOM); return { zoom, x: place.x - ((place.x - now.x) / now.zoom) * zoom, y: place.y - ((place.y - now.y) / now.zoom) * zoom }; });
      else setView((now) => ({ ...now, x: now.x - event.deltaX, y: now.y - event.deltaY }));
    }
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  /** Pointer to pixels of the canvas, also when a parent is scaled. */
  function local(event: { clientX: number; clientY: number }) {
    const el = box.current!;
    const rect = el.getBoundingClientRect();
    const scale = rect.width / el.offsetWidth || 1;
    return { x: (event.clientX - rect.left) / scale, y: (event.clientY - rect.top) / scale };
  }
  const inside = (place: { x: number; y: number }) => ({ x: (place.x - view.x) / view.zoom, y: (place.y - view.y) / view.zoom });

  /** Pushes the strings of a step and lets them settle. */
  function blow(id: string, force: number) {
    if (typeof matchMedia !== "function" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (const link of links) if (link.from === id || link.to === id) {
      const key = `${link.from} ${link.to}`;
      const now = push.current[key] ?? { at: 0, speed: 0 };
      push.current[key] = { at: now.at, speed: clamp(now.speed + force, -16, 16) };
    }
    if (frame.current) return;
    const settle = () => {
      let still = true;
      const next: Record<string, number> = {};
      for (const [key, now] of Object.entries(push.current)) {
        now.speed = (now.speed - now.at * 0.09) * 0.9;
        now.at += now.speed;
        if (Math.abs(now.at) + Math.abs(now.speed) > 0.25) { still = false; next[key] = now.at; } else delete push.current[key];
      }
      setSway(next);
      frame.current = still ? 0 : requestAnimationFrame(settle);
    };
    frame.current = requestAnimationFrame(settle);
  }

  function grab(event: ReactPointerEvent<HTMLElement>, kind: "canvas" | "step" | "pull", id?: string) {
    if (event.button !== 0) return;
    event.stopPropagation();
    const at = local(event);
    const step = id ? find(id) : undefined;
    drag.current = { kind, id, x: at.x, y: at.y, startX: kind === "canvas" ? view.x : step?.x ?? 0, startY: kind === "canvas" ? view.y : step?.y ?? 0, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function move(event: ReactPointerEvent) {
    const now = drag.current;
    if (!now) return;
    const at = local(event);
    const [dx, dy] = [at.x - now.x, at.y - now.y];
    if (!now.moved && Math.hypot(dx, dy) < 4) return;
    if (!now.moved) setHeld(now.kind === "canvas" ? "canvas" : "steps");
    now.moved = true;
    if (now.kind === "canvas") { touched.current = true; setView((old) => ({ ...old, x: now.startX + dx, y: now.startY + dy })); }
    if (now.kind === "pull") setPull({ from: now.id!, ...inside(at) });
    if (now.kind === "step" && onMove) {
      touched.current = true;
      const next = { x: Math.round((now.startX + dx / view.zoom) / 4) * 4, y: Math.round((now.startY + dy / view.zoom) / 4) * 4 };
      const step = find(now.id!);
      if (step) blow(step.id, across ? step.y - next.y : step.x - next.x);
      place(now.id!, next);
    }
  }
  const dragged = useRef(false);
  function release(event: ReactPointerEvent) {
    const now = drag.current;
    drag.current = undefined;
    setHeld(undefined);
    if (!now) return;
    dragged.current = now.moved;
    if (now.kind === "canvas" && !now.moved) onSelect?.(undefined);
    if (now.kind === "pull" && now.moved) {
      const target = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>("[data-step]")?.dataset.step;
      setPull(undefined);
      if (target) join(now.id!, target);
    }
  }
  function join(from: string, to: string) {
    setPull(undefined);
    if (from !== to && !links.some((link) => link.from === from && link.to === to)) onLink?.(from, to);
  }
  function pick(id: string) {
    if (dragged.current) { dragged.current = false; return; }
    if (pull) join(pull.from, id);
    else onSelect?.(id === selected ? undefined : id);
  }
  function nudge(event: KeyboardEvent, step: FlowStep) {
    const by = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[event.key];
    if (!by || !onMove) return;
    event.preventDefault();
    const far = event.shiftKey ? 48 : 12;
    blow(step.id, by[across ? 1 : 0] * -7);
    place(step.id, { x: step.x + by[0] * far, y: step.y + by[1] * far });
  }

  /** A string leaves with the wind, hangs a little and arrives with the wind. */
  function string(a: { x: number; y: number }, b: { x: number; y: number }, wave = 0) {
    const reach = Math.max(44, Math.abs(across ? b.x - a.x : b.y - a.y) * 0.5);
    const hang = Math.min(16, Math.hypot(b.x - a.x, b.y - a.y) * 0.05);
    return across
      ? `M${a.x} ${a.y}C${a.x + reach} ${a.y + hang + wave * 1.6} ${b.x - reach} ${b.y + hang - wave} ${b.x} ${b.y}`
      : `M${a.x} ${a.y}C${a.x + hang + wave * 1.6} ${a.y + reach} ${b.x + hang - wave} ${b.y - reach} ${b.x} ${b.y}`;
  }
  const out = (step: FlowStep) => (across ? { x: step.x + W + 7, y: step.y + H / 2 } : { x: step.x + W / 2, y: step.y + H + 7 });
  const into = (step: FlowStep) => (across ? { x: step.x - 3, y: step.y + H / 2 } : { x: step.x + W / 2, y: step.y - 3 });

  return (
    <>
      <style href="bora-flow-canvas" precedence="default">
        {css}
      </style>
      <div
        ref={box}
        role="group"
        aria-label={label}
        className={className ? `bora-flow ${className}` : "bora-flow"}
        data-narrow={narrow || undefined}
        data-held={held}
        data-pulling={pull ? true : undefined}
        style={{ "--x": `${view.x}px`, "--y": `${view.y}px`, "--zoom": view.zoom } as CSSProperties}
        onPointerDown={(event) => { if (pull) setPull(undefined); grab(event, "canvas"); }}
        onPointerMove={move}
        onPointerUp={release}
        onPointerCancel={release}
        onKeyDown={(event) => { if (event.key === "Escape") { if (pull) setPull(undefined); else onSelect?.(undefined); } }}
        onDragOver={onDrop && ((event) => { event.preventDefault(); event.dataTransfer.dropEffect = "copy"; })}
        onDrop={onDrop && ((event) => { event.preventDefault(); const at = inside(local(event)); const text = event.dataTransfer.getData("text/plain"); if (text) { touched.current = true; const spot = { x: at.x - W / 2, y: at.y - H / 2 }; onDrop(text, turned ? { x: Math.round(spot.y / 0.5), y: Math.round(spot.x / spread) } : { x: Math.round(spot.x), y: Math.round(spot.y) }); } })}
      >
        <div className="bora-flow__air">
          <svg aria-hidden="true">
            {links.map((link) => {
              const [a, b] = [find(link.from), find(link.to)];
              if (!a || !b) return null;
              const state = a.status === "success" && b.status === "running" ? "carrying" : a.status === "success" && b.status && b.status !== "queued" && b.status !== "skipped" ? "flown" : undefined;
              return <path key={`${link.from} ${link.to}`} d={string(out(a), into(b), sway[`${link.from} ${link.to}`])} data-state={state} data-near={selected === link.from || selected === link.to || undefined} />;
            })}
            {pull && find(pull.from) && <path className="bora-flow__loose" d={string(out(find(pull.from)!), pull)} />}
          </svg>
          {links.map((link) => {
            const [a, b] = [find(link.from), find(link.to)];
            if (!a || !b) return null;
            const key = `${link.from} ${link.to}`;
            const [p, q] = [out(a), into(b)];
            return (
              <span key={key} aria-hidden="true">
                {link.label && <span className="bora-flow__when" style={{ left: p.x + (q.x - p.x) * 0.5, top: p.y + (q.y - p.y) * 0.5 + (across ? 6 : 0) }}>{link.label}</span>}
                {a.status === "success" && b.status === "running" && <span className="bora-flow__parcel" style={{ offsetPath: `path("${string(p, q)}")` }}>{a.logo ?? (a.agent ? <AgentMark name={a.agent} size={20} label={null} /> : <i />)}</span>}
              </span>
            );
          })}
          <ol>
            {steps.map((step, index) => {
              const next = links.filter((link) => link.from === step.id).map((link) => `${link.label ? `${link.label}, ` : ""}${find(link.to)?.title}`);
              return (
                <li key={step.id} data-step={step.id} data-status={step.status} data-selected={step.id === selected || undefined} style={{ translate: `${step.x}px ${step.y}px`, "--i": index } as CSSProperties}>
                  <button
                    type="button"
                    className="bora-flow__step"
                    aria-pressed={onSelect ? step.id === selected : undefined}
                    onPointerDown={(event) => grab(event, "step", step.id)}
                    onClick={() => pick(step.id)}
                    onKeyDown={(event) => nudge(event, step)}
                  >
                    <span className="bora-flow__face">{step.agent ? <AgentMark name={step.agent} status={step.status} size={34} label={null} /> : step.logo}</span>
                    <span className="bora-flow__text">
                      {step.kind && <small>{step.kind}</small>}
                      <b>{step.title}</b>
                      {step.detail && <span>{step.detail}</span>}
                    </span>
                    {step.status && <span className="bora-flow__status"><StatusIcon status={step.status} /></span>}
                    <span className="bora-flow__sr">{next.length ? `. Then ${next.join("; ")}` : ". The last step"}</span>
                  </button>
                  {onLink && <button type="button" className="bora-flow__tail" data-across={across || undefined} aria-label={pull?.from === step.id ? `Choose what comes after ${step.title}` : `Connect ${step.title}`} aria-pressed={pull?.from === step.id} onPointerDown={(event) => grab(event, "pull", step.id)} onClick={() => { if (dragged.current) { dragged.current = false; return; } setPull(pull?.from === step.id ? undefined : { from: step.id, ...(across ? { x: step.x + W + 70, y: step.y + H / 2 + 26 } : { x: step.x + W / 2 + 26, y: step.y + H + 60 }) }); }} />}
                  {step.ask && (
                    <div className="bora-flow__ask" role="status" onPointerDown={(event) => event.stopPropagation()}>
                      <p>{step.ask.text}</p>
                      <div>{step.ask.choices.map((choice) => <button type="button" key={choice.label} onClick={choice.onClick}>{choice.logo}{choice.label}</button>)}</div>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
        <div className="bora-flow__tools" onPointerDown={(event) => event.stopPropagation()}>
          <button type="button" aria-label="Zoom out" onClick={() => zoomTo(view.zoom / 1.25)}><svg viewBox="0 0 16 16" {...line}><path d="M3 8.300c3.300-1 6.700.4 10-.6" /></svg></button>
          <span aria-live="polite">{Math.round(view.zoom * 100)}%</span>
          <button type="button" aria-label="Zoom in" onClick={() => zoomTo(view.zoom * 1.25)}><svg viewBox="0 0 16 16" {...line}><path d="M3 8.300c3.300-1 6.700.4 10-.6M7.700 3c1 3.300-.4 6.700.6 10" /></svg></button>
          <button type="button" aria-label="See everything" onClick={() => { touched.current = false; fit(); }}><svg viewBox="0 0 16 16" {...line}><path d="M2.500 6V5a2.500 2.500 0 0 1 2.500-2.500h1M10 2.500h2.500a1 1 0 0 1 1 1V6M13.500 10v1a2.500 2.500 0 0 1-2.500 2.500h-1M6 13.500H3.500a1 1 0 0 1-1-1V10" /><path d="M6 8.200c1.300-1 2.700 1 4 0" /></svg></button>
        </div>
        {actions && <div className="bora-flow__actions" onPointerDown={(event) => event.stopPropagation()}>{actions}</div>}
        {pull && !held && <p className="bora-flow__hint" role="status">Choose the next step, or press Escape</p>}
      </div>
    </>
  );
}

const line = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

const css = `
.bora-flow {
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
:where(.dark, [data-theme="dark"]) .bora-flow {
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
.bora-flow { container-type: inline-size; position: relative; box-sizing: border-box; width: 100%; height: 100%; min-height: 380px; overflow: hidden; border-radius: inherit; background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='56' fill='none' stroke='%23808088' stroke-opacity='.28' stroke-width='1.400' stroke-linecap='round'%3E%3Cpath d='M8 13c2-1.200 3.500 1.200 5.500 0M36 41c2-1.200 3.500 1.200 5.500 0'/%3E%3C/svg%3E") var(--x) var(--y) / calc(56px * var(--zoom)) calc(56px * var(--zoom)); color: var(--_ink); font-size: 14px; line-height: 19px; text-align: start; cursor: grab; touch-action: none; user-select: none; }
.bora-flow[data-held="canvas"] { cursor: grabbing; }
.bora-flow__air { position: absolute; top: 0; left: 0; width: 0; height: 0; transform: translate(var(--x), var(--y)) scale(var(--zoom)); transform-origin: 0 0; }
.bora-flow__air > svg { position: absolute; top: 0; left: 0; width: 1px; height: 1px; overflow: visible; }
.bora-flow__air > svg path { fill: none; stroke: color-mix(in srgb, var(--_line) 62%, transparent); stroke-width: 1.750; stroke-linecap: round; transition: stroke 260ms; }
.bora-flow__air > svg path[data-near] { stroke: var(--_ink); }
.bora-flow__air > svg path[data-state="flown"] { stroke: var(--_success); }
.bora-flow__air > svg path[data-state="carrying"] { stroke: var(--_info); stroke-width: 2.250; stroke-dasharray: 14 7; animation: bora-flow-gust 700ms linear infinite; }
.bora-flow__air > svg .bora-flow__loose { stroke: var(--_focus); stroke-dasharray: 2 7; stroke-width: 2.500; }
.bora-flow ol { margin: 0; padding: 0; color: inherit; list-style: none; }
.bora-flow li { position: absolute; top: 0; left: 0; width: 224px; margin: 0; }
.bora-flow__step { position: relative; display: flex; align-items: center; gap: 12px; box-sizing: border-box; width: 224px; height: 88px; margin: 0; padding: 10px 14px; border: 0; border-radius: 28px 10px 28px 10px; background: var(--_surface); color: inherit; box-shadow: var(--_shadow); font: inherit; text-align: start; cursor: pointer; touch-action: none; animation: bora-flow-land 620ms var(--_ease) calc(var(--i) * 45ms) backwards; transition: box-shadow 260ms, border-radius 460ms var(--_ease), opacity 320ms; }
.bora-flow[data-held="steps"] .bora-flow__step:active { cursor: grabbing; box-shadow: var(--_shadow-float); }
.bora-flow li[data-selected] .bora-flow__step { box-shadow: 0 0 0 1.500px var(--_ink), 0 18px 34px -20px rgb(0 0 0 / 0.4); }
.bora-flow li[data-status="running"] .bora-flow__step { box-shadow: 0 0 0 1.500px var(--_info), 0 18px 34px -20px color-mix(in srgb, var(--_info) 70%, transparent); border-radius: 28px; }
.bora-flow li:is([data-status="waiting"], [data-status="error"]) .bora-flow__step { box-shadow: 0 0 0 1.500px var(--_state), 0 18px 34px -20px color-mix(in srgb, var(--_state) 70%, transparent); }
.bora-flow li[data-status="waiting"] { --_state: var(--_warning); z-index: 1; }
.bora-flow li[data-status="error"] { --_state: var(--_danger); z-index: 1; }
.bora-flow li[data-status="skipped"] .bora-flow__face { opacity: 0.45; }
.bora-flow__step:focus-visible, .bora-flow__tail:focus-visible, .bora-flow__tools button:focus-visible, .bora-flow__ask button:focus-visible { outline: 2px solid var(--_focus); outline-offset: 3px; }
.bora-flow__face { display: grid; flex: none; place-items: center; width: 34px; }
.bora-flow__text { display: grid; flex: 1; min-width: 0; }
.bora-flow__text > * { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bora-flow__text > b { font-weight: 550; letter-spacing: -0.012em; }
.bora-flow__text > :is(small, span) { color: var(--_muted); font-size: 12px; line-height: 17px; }
.bora-flow__status { position: absolute; top: 11px; right: 12px; display: grid; }
.bora-flow__step:has(.bora-flow__status) small { padding-inline-end: 22px; }
.bora-flow__tail { position: absolute; display: grid; place-items: center; width: 26px; height: 26px; margin: 0; padding: 0; border: 0; background: none; cursor: crosshair; touch-action: none; }
.bora-flow__tail[data-across] { top: 31px; left: 218px; }
.bora-flow__tail:not([data-across]) { top: 82px; left: 99px; }
.bora-flow__tail::before { content: ""; width: 9px; height: 9px; border: 2px solid var(--_line); border-radius: 60% 20% 60% 20%; background: var(--_surface); transition: transform 320ms var(--_ease), background-color 200ms, border-color 200ms; }
.bora-flow__tail[aria-pressed="true"]::before { transform: scale(1.4); border-color: var(--_focus); background: var(--_focus); }
.bora-flow[data-pulling] .bora-flow__step { cursor: crosshair; }
.bora-flow__when { position: absolute; z-index: 1; padding: 1px 9px; border-radius: 11px 4px 11px 4px; background: var(--_surface); box-shadow: 0 0 0 1px var(--_edge); color: var(--_muted); font-size: 12px; line-height: 18px; white-space: nowrap; transform: translate(-50%, -50%); }
.bora-flow__parcel { position: absolute; top: 0; left: 0; z-index: 2; display: grid; place-items: center; width: 32px; height: 32px; border-radius: 13px 5px 13px 5px; background: var(--_surface); box-shadow: var(--_shadow-float); offset-rotate: 0deg; animation: bora-flow-carry 1.500s cubic-bezier(0.5, 0, 0.3, 1) both; }
.bora-flow__parcel > * { max-width: 20px; max-height: 20px; }
.bora-flow__parcel > i { width: 12px; height: 12px; border-radius: 60% 20% 60% 20%; background: var(--_info); }
.bora-flow__ask { position: absolute; top: 96px; left: 0; box-sizing: border-box; width: 224px; padding: 12px 14px; border-radius: 10px 26px 10px 26px; background: var(--_surface); box-shadow: var(--_shadow-float); cursor: default; transform-origin: 30% -12px; animation: bora-flow-hang 900ms var(--_ease); }
.bora-flow__ask::before { content: ""; position: absolute; top: -9px; left: 30%; height: 10px; border-left: 2px solid var(--_state, var(--_line)); }
.bora-flow__ask p { margin: 0 0 9px; font-size: 13px; line-height: 18px; text-wrap: pretty; }
.bora-flow__ask > div { display: flex; flex-wrap: wrap; gap: 6px; }
.bora-flow__ask button, .bora-flow__tools button { display: inline-flex; align-items: center; gap: 6px; min-height: 30px; margin: 0; padding: 0 11px; border: 0; border-radius: 12px 5px 12px 5px; background: var(--_subtle); color: inherit; font: inherit; font-size: 13px; cursor: pointer; }
.bora-flow__ask button:first-child { background: var(--_primary); color: var(--_on-primary); }
.bora-flow__tools, .bora-flow__actions { position: absolute; bottom: 14px; display: flex; align-items: center; cursor: default; }
.bora-flow__tools { left: 14px; gap: 1px; padding: 3px; border-radius: 17px 6px 17px 6px; background: var(--_surface); box-shadow: var(--_shadow); }
.bora-flow__tools button { justify-content: center; width: 32px; min-height: 32px; padding: 0; background: none; }
.bora-flow__tools svg { width: 16px; height: 16px; }
.bora-flow__tools > span { min-width: 40px; color: var(--_muted); font-size: 12px; font-variant-numeric: tabular-nums; text-align: center; }
.bora-flow[data-narrow] .bora-flow__tools > span { display: none; }
.bora-flow__actions { right: 14px; gap: 8px; }
@container (max-width: 340px) { .bora-flow__tools + .bora-flow__actions { bottom: 74px; } }
.bora-flow__hint { position: absolute; top: 14px; left: 50%; margin: 0; padding: 6px 14px; border-radius: 16px 6px 16px 6px; background: var(--_primary); color: var(--_on-primary); font-size: 13px; white-space: nowrap; transform: translateX(-50%); }
.bora-flow__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@keyframes bora-flow-gust { to { stroke-dashoffset: -21; } }
@keyframes bora-flow-carry { from { offset-distance: 0%; scale: 0.4; } 18% { scale: 1; } 84% { scale: 1; opacity: 1; } to { offset-distance: 100%; scale: 0.5; opacity: 0; } }
@keyframes bora-flow-land { from { opacity: 0; transform: translateY(-18px) rotate(-3deg); } }
@keyframes bora-flow-hang { 0% { opacity: 0; transform: rotate(-7deg) translateY(-8px); } 45% { opacity: 1; transform: rotate(3deg); } 72% { transform: rotate(-1.200deg); } 100% { transform: none; } }
@media (hover: hover) {
  .bora-flow__step:hover { box-shadow: var(--_shadow-float); }
  .bora-flow__tail:hover::before { transform: scale(1.4); border-color: var(--_ink); }
  .bora-flow__tools button:hover { background: var(--_subtle); }
}
@media (pointer: coarse) { .bora-flow__tools button { width: 44px; min-height: 44px; } .bora-flow__tail { width: 44px; height: 44px; margin: -9px; } .bora-flow__ask button { min-height: 44px; } }
@media (prefers-reduced-motion: reduce) { .bora-flow * { animation: none !important; transition: none !important; } .bora-flow__parcel { display: none; } }
`;
