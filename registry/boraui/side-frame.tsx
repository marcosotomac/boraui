"use client";

import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type PointerEvent, type ReactNode } from "react";

export type SideFrameProps = {
  /** What the side holds. */
  side: ReactNode;
  /** A narrow strip of icons that never leaves. */
  rail?: ReactNode;
  children?: ReactNode;
  /** The width it starts with, in pixels. */
  width?: number;
  min?: number;
  max?: number;
  defaultOpen?: boolean;
  label?: string;
  style?: CSSProperties;
  className?: string;
};

const Frame = createContext({ open: true, toggle: () => {} });
/** Whether the side is open, and how to change it. */
export const useSideFrame = () => useContext(Frame);

/** The button that opens and closes the side. Put it in the bar of your page. */
export function SideToggle({ label = "Side panel" }: { label?: string }) {
  const { open, toggle } = useSideFrame();
  return <button type="button" className="bora-sideframe__toggle" aria-label={label} aria-expanded={open} onClick={toggle}><svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true"><rect x="2" y="3" width="14" height="12" rx="3" /><path d="M7 3v12" /></svg></button>;
}

/** A side you can widen, fold and look into without opening. Drag its edge, press Control or Command and the backslash, or rest the pointer where it was. */
export function SideFrame({ side, rail, children, width = 244, min = 200, max = 380, defaultOpen = true, label = "Side", style, className }: SideFrameProps) {
  const root = useRef<HTMLDivElement>(null), [open, setOpen] = useState(defaultOpen), [size, setSize] = useState(width), [peek, setPeek] = useState(false), [narrow, setNarrow] = useState(false), [drawer, setDrawer] = useState(false), [held, setHeld] = useState(false);
  const wait = useRef<ReturnType<typeof setTimeout>>(undefined), from = useRef({ x: 0, size: 0, scale: 1 }), shown = narrow ? drawer : open;
  const toggle = () => { clearTimeout(wait.current); setPeek(false); if (narrow) setDrawer(!drawer); else setOpen(!open); };
  useLayoutEffect(() => { const watch = new ResizeObserver(([entry]) => setNarrow(entry.contentRect.width < 720)); watch.observe(root.current!); return () => watch.disconnect(); }, []);
  useEffect(() => () => clearTimeout(wait.current), []);
  useEffect(() => {
    const press = (event: globalThis.KeyboardEvent) => { if (event.key !== "\\" || !(event.metaKey || event.ctrlKey) || !(root.current!.matches(":hover") || root.current!.contains(document.activeElement))) return; event.preventDefault(); toggle(); };
    document.addEventListener("keydown", press);
    return () => document.removeEventListener("keydown", press);
  });
  const look = (next: boolean, time: number) => (event: PointerEvent) => { if (event.pointerType !== "mouse" || open || narrow) return; clearTimeout(wait.current); wait.current = setTimeout(() => setPeek(next), time); };
  const chosen = (event: MouseEvent) => { const hit = (event.target as Element).closest("a, button"); if (narrow) requestAnimationFrame(() => { if (hit?.getAttribute("aria-current") === "page") setDrawer(false); }); };
  const down = (event: PointerEvent<HTMLDivElement>) => { event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); const box = root.current!.getBoundingClientRect(); from.current = { x: event.clientX, size, scale: box.width / root.current!.offsetWidth || 1 }; setHeld(true); };
  const move = (event: PointerEvent) => { if (!held) return; const next = from.current.size + (event.clientX - from.current.x) / from.current.scale; if (next < min - 70) setOpen(false); else { setOpen(true); setSize(Math.max(min, Math.min(max, next))); } };
  const key = (event: KeyboardEvent) => { const step = event.key === "ArrowRight" ? 16 : event.key === "ArrowLeft" ? -16 : 0; if (step) { event.preventDefault(); setSize(Math.max(min, Math.min(max, size + step))); } if (event.key === "Enter") toggle(); };
  return (
    <Frame value={{ open: shown, toggle }}>
      <div ref={root} className={className ? `bora-sideframe ${className}` : "bora-sideframe"} data-open={shown || undefined} data-peek={peek || undefined} data-narrow={narrow || undefined} data-held={held || undefined} style={{ ...style, "--size": `${size}px` } as CSSProperties} onKeyDown={(event) => { if (event.key === "Escape" && narrow && drawer) setDrawer(false); }}>
        <style href="bora-side-frame" precedence="default">
          {css}
        </style>
        <div className="bora-sideframe__cover" aria-hidden="true" onClick={() => setDrawer(false)} />
        {rail && <div className="bora-sideframe__rail" onPointerEnter={look(true, 220)} onPointerLeave={look(false, 260)}>{rail}</div>}
        <div className="bora-sideframe__slot">
          <aside aria-label={label} inert={!shown && !peek} onClick={chosen} onPointerEnter={look(true, 0)} onPointerLeave={look(false, 260)}>{side}</aside>
          {!narrow && open && <div className="bora-sideframe__edge" role="separator" tabIndex={0} aria-label="Width of the side" aria-orientation="vertical" aria-valuemin={min} aria-valuemax={max} aria-valuenow={Math.round(size)} onPointerDown={down} onPointerMove={move} onPointerUp={() => setHeld(false)} onPointerCancel={() => setHeld(false)} onDoubleClick={() => setSize(width)} onKeyDown={key} />}
          {!narrow && !open && <i className="bora-sideframe__near" aria-hidden="true" onPointerEnter={look(true, 120)} onPointerLeave={look(false, 260)} />}
        </div>
        <div className="bora-sideframe__page">{children}</div>
      </div>
    </Frame>
  );
}

const css = `
.bora-sideframe { --_side: #f7f7f5; --_page: #fff; --_word: #2b2a27; --_quiet: #6e6b65; --_line: rgb(40 36 28 / 0.1); --_mark: rgb(40 36 28 / 0.06); --_ease: cubic-bezier(0.22, 1, 0.36, 1); position: relative; display: flex; box-sizing: border-box; width: 100%; height: 100%; min-height: 0; overflow: hidden; background: var(--_page); color: var(--_word); font-size: 14px; line-height: 20px; letter-spacing: -0.006em; }
:where(.dark, [data-theme="dark"]) .bora-sideframe { --_side: #202020; --_page: #191919; --_word: #ecebe8; --_quiet: #a3a19c; --_line: rgb(255 252 244 / 0.09); --_mark: rgb(255 252 244 / 0.07); }
.bora-sideframe * { box-sizing: border-box; } .bora-sideframe button { font: inherit; letter-spacing: inherit; } .bora-sideframe :is(a, button):focus-visible { outline: 2px solid currentColor; outline-offset: -1px; }
.bora-sideframe__rail { position: relative; z-index: 4; flex: none; background: var(--_side); } .bora-sideframe__slot { position: relative; z-index: 3; flex: none; width: 0; transition: width 420ms var(--_ease); } .bora-sideframe[data-open] .bora-sideframe__slot { width: var(--size); } .bora-sideframe[data-held] :is(.bora-sideframe__slot, aside) { transition: none; }
.bora-sideframe__slot > aside { position: absolute; top: 0; left: 0; display: flex; flex-direction: column; width: var(--size); height: 100%; background: var(--_side); box-shadow: inset -1px 0 var(--_line); transform: translateX(-100%); transition: transform 420ms var(--_ease), top 420ms var(--_ease), height 420ms var(--_ease), border-radius 420ms, box-shadow 420ms, visibility 0s 420ms; visibility: hidden; } .bora-sideframe[data-open] .bora-sideframe__slot > aside { transform: none; visibility: visible; transition: transform 420ms var(--_ease), top 420ms var(--_ease), height 420ms var(--_ease), border-radius 420ms, box-shadow 420ms; }
.bora-sideframe:not([data-open], [data-narrow]) .bora-sideframe__slot > aside { top: 52px; height: calc(100% - 92px); border-radius: 0 12px 12px 0; } .bora-sideframe[data-peek]:not([data-open]) .bora-sideframe__slot > aside { transform: none; visibility: visible; box-shadow: 0 0 0 1px var(--_line), 0 24px 48px -18px rgb(20 16 8 / 0.42); transition: transform 420ms var(--_ease), box-shadow 420ms; }
.bora-sideframe__edge { position: absolute; z-index: 1; top: 0; right: -5px; width: 10px; height: 100%; outline: 0; cursor: col-resize; touch-action: none; } .bora-sideframe__edge::after { content: ""; position: absolute; top: 0; left: 4px; width: 2px; height: 100%; background: var(--_quiet); opacity: 0; transition: opacity 240ms; } .bora-sideframe__edge:is(:hover, :focus-visible)::after, .bora-sideframe[data-held] .bora-sideframe__edge::after { opacity: 0.45; } .bora-sideframe__near { position: absolute; top: 52px; bottom: 0; left: 0; width: 14px; }
.bora-sideframe__page { flex: 1; min-width: 0; overflow: hidden auto; } .bora-sideframe__toggle { display: grid; flex: none; place-items: center; width: 32px; height: 32px; padding: 0; border: 0; border-radius: 8px; background: none; color: var(--_quiet); cursor: pointer; transition: background 200ms, color 200ms; } .bora-sideframe__toggle:hover { background: var(--_mark); color: var(--_word); } .bora-sideframe__toggle svg { fill: none; stroke: currentColor; stroke-width: 1.4; } .bora-sideframe__cover { display: none; }
.bora-sideframe[data-narrow] .bora-sideframe__slot { position: absolute; top: 0; bottom: 0; left: 0; width: 0; } .bora-sideframe[data-narrow] .bora-sideframe__rail { position: absolute; top: 0; bottom: 0; left: 0; transform: translateX(-100%); visibility: hidden; transition: transform 420ms var(--_ease), visibility 0s 420ms; } .bora-sideframe[data-narrow][data-open] .bora-sideframe__rail { transform: none; visibility: visible; transition: transform 420ms var(--_ease); } .bora-sideframe[data-narrow] .bora-sideframe__slot > aside { width: min(280px, 78cqw, 78vw); } .bora-sideframe[data-narrow] .bora-sideframe__rail + .bora-sideframe__slot { left: 52px; } .bora-sideframe[data-narrow]:not([data-open]) .bora-sideframe__slot > aside { transform: translateX(calc(-100% - 60px)); }
.bora-sideframe[data-narrow] .bora-sideframe__cover { position: absolute; z-index: 2; inset: 0; display: block; background: rgb(16 14 10 / 0.42); opacity: 0; pointer-events: none; transition: opacity 320ms; } .bora-sideframe[data-narrow][data-open] .bora-sideframe__cover { opacity: 1; pointer-events: auto; }
@media (prefers-reduced-motion: reduce) { .bora-sideframe * { transition-duration: 1ms !important; transition-delay: 0s !important; } }
`;
