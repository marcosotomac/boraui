"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";

export type ContactLine = {
  id: string;
  label: string;
  /** What this line is for. */
  description: string;
  /** The real logo of the channel, or an icon. */
  icon: ReactNode;
  /** Who picks up. */
  who: { name: string; role: string; mark: ReactNode };
  /** How long they take: "Answers in about 4 minutes". */
  answer: string;
  /** The button or link that starts the conversation. */
  action: ReactNode;
};

export type ContactLinesPageProps = {
  header?: ReactNode;
  title: string;
  description?: ReactNode;
  /** Four to eight ways to reach you. */
  lines: ContactLine[];
  /** The line that starts connected. */
  defaultLine?: string;
  onConnect?: (id: string) => void;
  footer?: ReactNode;
  className?: string;
};

/** Contact as a switchboard. Take the plug to a line, and whoever is there picks up. */
export function ContactLinesPage({ header, title, description, lines, defaultLine, onConnect, footer, className }: ContactLinesPageProps) {
  const id = useId();
  const [value, setValue] = useState(defaultLine ?? lines[0]?.id);
  const [held, setHeld] = useState(false);
  const [near, setNear] = useState<string>();
  const board = useRef<HTMLDivElement>(null);
  const base = useRef<HTMLSpanElement>(null);
  const plug = useRef<HTMLSpanElement>(null);
  const cable = useRef<SVGSVGElement>(null);
  const hand = useRef<{ x: number; y: number }>(undefined);
  const wire = useRef({ x: 0, y: 0, vx: 0, vy: 0, sag: 60, vs: 0, ready: false, run: () => {} });
  const line = lines.find((one) => one.id === value) ?? lines[0];

  function connect(next: string) {
    if (next === value) return;
    setValue(next);
    onConnect?.(next);
  }

  useEffect(() => {
    const area = board.current;
    if (!area) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const now = wire.current;
    let request = 0;
    function draw() {
      request = 0;
      const socket = area!.querySelector<HTMLElement>(`[data-socket="${CSS.escape(value ?? "")}"]`);
      if (!socket || !base.current || !plug.current || !cable.current) return;
      const box = area!.getBoundingClientRect(), hole = socket.getBoundingClientRect(), root = base.current.getBoundingClientRect();
      // The page may be shown smaller than it is
      const zoom = box.width / area!.offsetWidth || 1;
      const middle = (one: DOMRect) => ({ x: (one.left + one.width / 2 - box.left) / zoom, y: (one.top + one.height / 2 - box.top) / zoom });
      const aim = hand.current ?? middle(hole), from = middle(root);
      const rest = Math.max(26, 150 - Math.hypot(aim.x - from.x, aim.y - from.y) * 0.16);
      if (!now.ready || calm) Object.assign(now, { x: aim.x, y: aim.y, vx: 0, vy: 0, sag: rest, vs: 0, ready: true });
      const pull = hand.current ? 0.3 : 0.075, drag = hand.current ? 0.55 : 0.78;
      now.vx = (now.vx + (aim.x - now.x) * pull) * drag;
      now.vy = (now.vy + (aim.y - now.y) * pull) * drag;
      now.x += now.vx;
      now.y += now.vy;
      // The slack of the cable swings on its own, a little later than the plug
      now.vs = (now.vs + (rest + Math.hypot(now.vx, now.vy) * 2.4 - now.sag) * 0.05) * 0.91;
      now.sag += now.vs;
      plug.current.style.transform = `translate(${now.x}px, ${now.y}px) rotate(${Math.max(-26, Math.min(26, now.vx * 1.1))}deg)`;
      const d = `M${now.x} ${now.y + 26}C${now.x} ${now.y + 26 + now.sag} ${from.x} ${from.y - now.sag * 0.9} ${from.x} ${from.y}`;
      for (const path of cable.current.querySelectorAll("path")) path.setAttribute("d", d);
      if (Math.abs(now.vx) + Math.abs(now.vy) + Math.abs(now.vs) > 0.05 || Math.abs(aim.x - now.x) + Math.abs(aim.y - now.y) > 0.3) request = requestAnimationFrame(draw);
    }
    now.run = () => { if (!request) request = requestAnimationFrame(draw); };
    draw();
    const watch = new ResizeObserver(() => { now.ready = false; now.run(); });
    watch.observe(area);
    return () => { cancelAnimationFrame(request); watch.disconnect(); };
  }, [value]);

  /** The socket under the hand, or the closest one within reach. */
  function closest(event: PointerEvent) {
    let found: { id: string; far: number } | undefined;
    for (const socket of board.current!.querySelectorAll<HTMLElement>("[data-socket]")) {
      const box = socket.getBoundingClientRect();
      const far = Math.hypot(event.clientX - box.left - box.width / 2, event.clientY - box.top - box.height / 2);
      if (far < 90 && (!found || far < found.far)) found = { id: socket.dataset.socket!, far };
    }
    return found?.id;
  }
  function move(event: PointerEvent) {
    if (!held) return;
    const box = board.current!.getBoundingClientRect();
    const zoom = box.width / board.current!.offsetWidth || 1;
    hand.current = { x: (event.clientX - box.left) / zoom, y: (event.clientY - box.top) / zoom };
    setNear(closest(event));
    wire.current.run();
  }
  function release(event: PointerEvent) {
    if (!held) return;
    const found = event.type === "pointerup" ? closest(event) : undefined;
    hand.current = undefined;
    setHeld(false);
    setNear(undefined);
    if (found) connect(found);
    wire.current.run();
  }

  return (
    <>
      <style href="bora-contact-lines-page" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-lines ${className}` : "bora-lines"}>
        {header}
        <div className="bora-lines__intro">
          <h1>{title}</h1>
          {description && <p>{description}</p>}
        </div>
        <div ref={board} className="bora-lines__board" data-held={held || undefined}>
          <fieldset>
            <legend>Choose a line</legend>
            {lines.map((one, index) => (
              <label key={one.id} data-near={near === one.id || undefined} style={{ "--i": index } as CSSProperties}>
                <input type="radio" name={id} value={one.id} checked={one.id === value} onChange={() => connect(one.id)} />
                <span className="bora-lines__name"><span aria-hidden="true">{one.icon}</span><strong>{one.label}</strong></span>
                <small>{one.description}</small>
                <i data-socket={one.id} aria-hidden="true" />
              </label>
            ))}
          </fieldset>
          <div className="bora-lines__call" role="status">
            <span ref={base} className="bora-lines__base" aria-hidden="true" />
            <div key={line.id} className="bora-lines__who">
              <span aria-hidden="true">{line.who.mark}</span>
              <div><strong>{line.who.name}</strong><small>{line.who.role}</small></div>
              <span className="bora-lines__voice" aria-hidden="true">{[0, 1, 2, 3, 4, 5, 6].map((bar) => <i key={bar} />)}</span>
            </div>
            <p key={`${line.id}-answer`}>{line.answer}</p>
            <div key={`${line.id}-action`} className="bora-lines__action">{line.action}</div>
          </div>
          <svg ref={cable} className="bora-lines__cable" aria-hidden="true"><path /><path /><path key={value} pathLength={1} /></svg>
          <span ref={plug} className="bora-lines__plug" aria-hidden="true" onPointerDown={(event) => { event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); setHeld(true); }} onPointerMove={move} onPointerUp={release} onPointerCancel={release}>
            <svg viewBox="0 0 30 64"><path d="M12.500 2.500a2.500 2.500 0 0 1 5 0V17h-5Z" fill="#e9eef3" /><path d="M12.500 7.500h5" stroke="#17283a" strokeWidth="1.600" /><path d="M7 24q0-7 7-7h3q6 0 6 6v23q0 7-7 7h-3q-6 0-6-6Z" fill="#f0b04f" /><path d="M11 27v17M15 27v19M19 27v17" stroke="#a86f17" strokeWidth="1.500" strokeLinecap="round" /><path d="M12 53h6v7h-6Z" fill="#c8862a" /></svg>
          </span>
        </div>
        {footer && <footer>{footer}</footer>}
      </div>
    </>
  );
}

const css = `
.bora-lines {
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
:where(.dark, [data-theme="dark"]) .bora-lines {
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
.bora-lines { display: flex; flex-direction: column; box-sizing: border-box; width: 100%; min-width: 0; min-height: 100%; overflow: clip; background: var(--_surface); color: var(--_ink); font-size: 16px; line-height: 25px; text-align: start; container-type: inline-size; }
.bora-lines :is(h1, p) { margin: 0; }
.bora-lines__intro { display: grid; gap: 14px; padding: 40px clamp(20px, 5cqw, 64px) 34px; }
.bora-lines h1 { max-width: 12em; font-size: clamp(36px, 5.6cqw, 72px); font-weight: 500; line-height: 1.03; letter-spacing: -0.055em; text-wrap: balance; }
.bora-lines__intro p { max-width: 27em; color: var(--_muted); text-wrap: pretty; }
.bora-lines__board { position: relative; flex: 1; display: grid; margin: 0 10px 10px; padding: 14px; border-radius: 52px 16px 52px 16px; background: #17283a; color: #fff; }
.bora-lines fieldset { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; min-width: 0; margin: 0; padding: 0; border: 0; }
.bora-lines legend, .bora-lines label > input { position: absolute; width: 1px; height: 1px; margin: 0; overflow: hidden; clip-path: inset(50%); }
.bora-lines label { position: relative; display: flex; flex-direction: column; min-width: 0; min-height: 196px; box-sizing: border-box; padding: 18px; border-radius: 34px 10px 34px 10px; background: #213850; cursor: pointer; animation: bora-lines-in 800ms calc(var(--i) * 60ms) var(--_ease) backwards; transition: background-color 360ms; }
.bora-lines label:has(:checked) { background: #2c5579; }
.bora-lines label:has(:focus-visible) { outline: 2px solid #f0b04f; outline-offset: 2px; }
/* The cable goes under the words */
.bora-lines__name, .bora-lines label small { position: relative; z-index: 3; }
.bora-lines__name { display: flex; align-items: center; gap: 10px; }
.bora-lines__name > span { display: grid; flex: none; }
.bora-lines__name strong { font-size: 17px; font-weight: 550; letter-spacing: -0.02em; line-height: 22px; }
.bora-lines small { color: #c5d3e0; font-size: 13.5px; line-height: 19px; }
.bora-lines label small { margin-top: 7px; text-wrap: pretty; }
.bora-lines label > i { display: block; width: 40px; height: 40px; margin: auto auto 12px; border-radius: 50%; background: radial-gradient(circle, #0b1622 0 9px, #8fa3b5 9.5px 12px, #55697c 12.5px 15px, #3d5266 15.5px); transition: scale 460ms cubic-bezier(0.3, 1.5, 0.5, 1), box-shadow 360ms; }
.bora-lines label:has(:checked) > i { box-shadow: 0 0 0 7px rgb(240 176 79 / 0.24); }
.bora-lines [data-near] > i { scale: 1.3; box-shadow: 0 0 0 9px rgb(240 176 79 / 0.4); }
.bora-lines__call { position: relative; display: grid; align-content: center; gap: 14px; margin-top: 92px; padding: 34px 22px 22px; border-radius: 38px 12px 38px 12px; background: #f3ecdd; color: #22303f; }
.bora-lines__base { position: absolute; top: -9px; left: 50%; width: 34px; height: 20px; border-radius: 10px 4px 10px 4px; background: #c8862a; translate: -50%; }
.bora-lines__who { display: flex; align-items: center; gap: 14px; }
.bora-lines__who > span:first-child { display: grid; flex: none; animation: bora-lines-pick 720ms 340ms cubic-bezier(0.3, 1.5, 0.5, 1) backwards; }
.bora-lines__who > div { flex: 1; min-width: 0; animation: bora-lines-word 620ms 420ms var(--_ease) backwards; }
.bora-lines__who strong { display: block; font-size: 21px; font-weight: 550; letter-spacing: -0.03em; }
.bora-lines__call small { display: block; color: #54606c; }
.bora-lines__call p { font-size: 15px; line-height: 22px; animation: bora-lines-word 620ms 500ms var(--_ease) backwards; }
.bora-lines__action { animation: bora-lines-word 620ms 580ms var(--_ease) backwards; }
.bora-lines__voice { display: flex; align-items: center; gap: 3px; height: 34px; }
.bora-lines__voice i { width: 3.5px; height: 6px; border-radius: 3px 1px 3px 1px; background: #c8862a; animation: bora-lines-voice 780ms 460ms ease-in-out 4; }
.bora-lines__voice i:nth-child(even) { animation-delay: 580ms; animation-duration: 640ms; }
.bora-lines__voice i:nth-child(3n) { animation-delay: 700ms; animation-duration: 910ms; }
.bora-lines__cable { position: absolute; inset: 0; z-index: 2; width: 100%; height: 100%; overflow: visible; fill: none; stroke-linecap: round; pointer-events: none; }
.bora-lines__cable path:nth-child(1) { stroke: rgb(5 12 20 / 0.34); stroke-width: 8; translate: 5px 9px; }
.bora-lines__cable path:nth-child(2) { stroke: #c8862a; stroke-width: 7; }
.bora-lines__cable path:nth-child(3) { stroke: #ffe2ae; stroke-width: 2.5; stroke-dasharray: 0.09 1.2; stroke-dashoffset: 0.1; animation: bora-lines-signal 1000ms 380ms ease-in-out 3 both; }
.bora-lines__plug { position: absolute; top: 0; left: 0; z-index: 4; width: 44px; height: 64px; margin: -26px 0 0 -22px; cursor: grab; touch-action: none; transform-origin: 50% 40%; }
.bora-lines__plug svg { display: block; height: 100%; margin: auto; filter: drop-shadow(0 7px 7px rgb(5 12 20 / 0.42)); transition: scale 320ms var(--_ease); }
[data-held] .bora-lines__plug { cursor: grabbing; }
[data-held] .bora-lines__plug svg { scale: 1.14; }
.bora-lines footer { padding: 12px 30px 26px; color: var(--_muted); font-size: 13px; line-height: 20px; }
@container (min-width: 860px) {
  .bora-lines__intro { grid-template-columns: minmax(0, 3fr) minmax(0, 2fr); align-items: end; padding-block: 58px 44px; }
  .bora-lines__board { grid-template-columns: minmax(0, 1fr) 330px; gap: 96px; padding: 20px; }
  .bora-lines fieldset { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .bora-lines label { min-height: 216px; padding: 22px; }
  .bora-lines__call { align-self: center; margin: 0; padding: 38px 28px 28px; }
}
@keyframes bora-lines-in { from { opacity: 0; transform: translateY(36px); } }
@keyframes bora-lines-pick { from { opacity: 0; transform: translateY(26px) scale(0.5); } }
@keyframes bora-lines-word { from { opacity: 0; transform: translateY(12px); } }
@keyframes bora-lines-voice { 50% { height: 30px; } }
@keyframes bora-lines-signal { from { stroke-dashoffset: 0.1; } to { stroke-dashoffset: -1.010; } }
@media (prefers-reduced-motion: reduce) { .bora-lines * { animation: none !important; transition: none !important; } .bora-lines__cable path:nth-child(3) { display: none; } }
`;
