"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";

export type TetherSource = {
  id: string;
  title: string;
  /** Where in it: "Page 4", "Tuesday, 10:20". */
  detail?: string;
  logo?: ReactNode;
  /** Opens the source itself. */
  href?: string;
};

export type SourceTetherProps = {
  /** The answer. A claim is a piece of it with the id of the source behind it. */
  answer: (string | { text: string; source: string })[];
  sources: TetherSource[];
  /** Name of the list of sources. */
  label?: string;
  className?: string;
};

/** Every claim holds a string to its source. Touch one end and the other answers. */
export function SourceTether({ answer, sources, label = "Sources", className }: SourceTetherProps) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const strings = useRef<SVGSVGElement>(null);
  const [near, setNear] = useState<{ claim?: number; source: string }>();
  const [held, setHeld] = useState<{ claim?: number; source: string }>();
  const active = near ?? held;
  const claims = answer.flatMap((part, index) => (typeof part !== "string" && part.source === active?.source && (active.claim === undefined || active.claim === index) ? [index] : []));
  const drawn = claims.join();

  useLayoutEffect(() => {
    if (!active) return;
    const box = root.current!;
    const card = box.querySelector<HTMLElement>(`[data-source="${CSS.escape(active.source)}"]`);
    if (!card) return;
    const began = performance.now();
    const still = typeof matchMedia !== "function" || matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    const draw = (now: number) => {
      const outer = box.getBoundingClientRect();
      const scale = outer.width / box.offsetWidth || 1; // the page may be zoomed by a transform
      const at = (x: number, y: number) => [(x - outer.x) / scale, (y - outer.y) / scale];
      const to = card.getBoundingClientRect();
      const age = (now - began) / 1000;
      const swing = still ? 0 : Math.exp(-4.2 * age) * Math.cos(age * 17) * 46;
      [...strings.current!.children].forEach((group, index) => {
        const rects = box.querySelector(`[data-claim="${claims[index]}"]`)!.getClientRects();
        const from = rects[rects.length - 1];
        if (!from) return;
        const beside = to.x >= from.right;
        const [x1, y1] = at(from.right, from.y + from.height / 2);
        const [x2, y2] = beside ? at(to.x, to.y + to.height / 2) : at(Math.min(Math.max(from.right, to.x + 40), to.right - 24), to.y);
        const sag = 14 + swing * (index % 2 ? -1 : 1);
        const d = beside ? `M${x1} ${y1}C${x1 + (x2 - x1) * 0.45} ${y1 + sag} ${x1 + (x2 - x1) * 0.55} ${y2 + sag} ${x2} ${y2}` : `M${x1} ${y1}C${x1 + sag * 1.6} ${y1 + (y2 - y1) * 0.4} ${x2 + sag * 1.6} ${y1 + (y2 - y1) * 0.6} ${x2} ${y2}`;
        group.children[0].setAttribute("d", d);
        group.children[1].setAttribute("transform", `translate(${x2} ${y2})`);
      });
      if (!still && age < 1.5) frame = requestAnimationFrame(draw);
    };
    draw(began);
    const redraw = () => { if (!frame || performance.now() - began > 1500) draw(performance.now()); };
    addEventListener("resize", redraw);
    return () => { cancelAnimationFrame(frame); removeEventListener("resize", redraw); };
  }, [active?.source, drawn]);

  useEffect(() => {
    if (!held) return;
    const release = (event: KeyboardEvent) => event.key === "Escape" && (setHeld(undefined), setNear(undefined));
    addEventListener("keydown", release);
    return () => removeEventListener("keydown", release);
  }, [held]);

  const press = (claim: number, source: string) => {
    const same = held?.claim === claim;
    setHeld(same ? undefined : { claim, source });
    if (same) setNear(undefined);
  };

  return (
    <>
      <style href="bora-source-tether" precedence="default">
        {css}
      </style>
      <div ref={root} className={className ? `bora-tether ${className}` : "bora-tether"} >
        <div className="bora-tether__page">
        <p>
          {answer.map((part, index) => typeof part === "string" ? <span key={index}>{part}</span> : (
            // A real button would break the paragraph, because it can't run over two lines
            <span
              key={index}
              role="button"
              tabIndex={0}
              data-claim={index}
              data-on={claims.includes(index) || undefined}
              aria-pressed={held?.claim === index}
              aria-describedby={`${id}-${part.source}`}
              onPointerEnter={(event) => event.pointerType === "mouse" && setNear({ claim: index, source: part.source })}
              onPointerLeave={() => setNear(undefined)}
              onFocus={(event) => event.currentTarget.matches(":focus-visible") && setNear({ claim: index, source: part.source })}
              onBlur={() => setNear(undefined)}
              onClick={() => press(index, part.source)}
              onKeyDown={(event) => { if (event.key !== "Enter" && event.key !== " ") return; event.preventDefault(); press(index, part.source); }}
            >
              {part.text}
            </span>
          ))}
        </p>
        <ul aria-label={label}>
          {sources.map((source) => {
            const inside = <>{source.logo}<span><b>{source.title}</b>{source.detail && <small>{source.detail}</small>}</span></>;
            const near = { source: source.id };
            return (
              <li key={source.id} id={`${id}-${source.id}`} data-source={source.id} data-on={active?.source === source.id || undefined} onPointerEnter={(event) => event.pointerType === "mouse" && setNear(near)} onPointerLeave={() => setNear(undefined)} onFocus={() => setNear(near)} onBlur={() => setNear(undefined)}>
                {source.href ? <a href={source.href}>{inside}</a> : <div>{inside}</div>}
              </li>
            );
          })}
        </ul>
        </div>
        <svg ref={strings} aria-hidden="true">
          {claims.map((claim) => <g key={`${active?.source}-${claim}`}><path pathLength="1" /><path d="M-5 -4.500C-1 -6 5 -4 6 0S0 6 -4 4.500-8 -3 -5 -4.500Z" /></g>)}
        </svg>
      </div>
    </>
  );
}

const css = `
.bora-tether {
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
:where(.dark, [data-theme="dark"]) .bora-tether {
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
.bora-tether { --_string: #12897f; position: relative; width: 100%; min-width: 0; color: var(--_ink); font-size: 16px; line-height: 29px; text-align: start; container-type: inline-size; }
.bora-tether__page { display: grid; grid-template-columns: minmax(0, 1fr); gap: 32px; }
:where(.dark, [data-theme="dark"]) .bora-tether { --_string: #4dc4b6; }
.bora-tether p { margin: 0; text-wrap: pretty; }
.bora-tether [data-claim] { padding: 2px 3px; margin: 0 -1px; border-radius: 7px 3px 7px 3px; background: color-mix(in oklab, var(--_string) 11%, transparent); cursor: pointer; box-decoration-break: clone; -webkit-box-decoration-break: clone; transition: background-color 220ms; }
.bora-tether [data-claim][data-on] { background: color-mix(in oklab, var(--_string) 27%, transparent); }
.bora-tether :is([data-claim], a):focus-visible { outline: 2px solid var(--_focus); outline-offset: 1px; }
.bora-tether ul { display: grid; align-content: center; gap: 8px; margin: 0; padding: 0; list-style: none; }
.bora-tether li { border-radius: 20px 7px 20px 7px; background: var(--_surface); box-shadow: var(--_shadow); transition: transform 460ms var(--_ease), box-shadow 300ms; }
.bora-tether li > * { display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-radius: inherit; color: inherit; font-size: 14px; line-height: 20px; text-decoration: none; }
.bora-tether li svg { flex: none; }
.bora-tether li span { min-width: 0; }
.bora-tether li b { display: block; font-weight: 500; }
.bora-tether li small { display: block; color: var(--_muted); font-size: 13px; }
.bora-tether li[data-on] { transform: translateX(-6px) rotate(-1deg); box-shadow: 0 0 0 1.5px var(--_string), 0 18px 34px -20px rgb(0 0 0 / 0.35); }
.bora-tether > svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
.bora-tether g path:first-child { fill: none; stroke: var(--_string); stroke-width: 2; stroke-linecap: round; stroke-dasharray: 1; animation: bora-tether-throw 320ms var(--_ease) backwards; }
.bora-tether g path:last-child { fill: var(--_string); animation: bora-tether-knot 260ms 180ms backwards; }
@container (min-width: 440px) { .bora-tether__page { grid-template-columns: minmax(0, 7fr) minmax(190px, 5fr); gap: clamp(36px, 9cqw, 72px); align-items: center; } }
@keyframes bora-tether-throw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@keyframes bora-tether-knot { from { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .bora-tether * { animation: none !important; transition: none !important; } }
`;
