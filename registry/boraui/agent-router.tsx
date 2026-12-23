"use client";

import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { AgentMark } from "./agent-mark";
import { AiLogo, type AiBrand } from "./ai-logo";
import { Menu } from "./menu";

export type RoutedLetter = {
  id: string;
  /** What it is about, in a few words. */
  title: string;
  from: string;
  /** Where it came in, 18 pixels wide. */
  logo?: ReactNode;
  /** The id of its desk. Leave it out while it is being read. */
  desk?: string;
  /** How sure the router was, from 0 to 1. */
  sure?: number;
};

export type RouterDesk = {
  id: string;
  name: string;
  /** What it takes care of. */
  note: string;
  brand?: AiBrand;
  /** The desk of a person, for what the router isn't sure about. */
  person?: boolean;
};

export type AgentRouterProps = {
  /** The name of the agent that sorts. */
  router: string;
  /** Newest last. Only the last three of each desk are drawn. */
  letters: RoutedLetter[];
  desks: RouterDesk[];
  /** Moves a letter to the right desk. Use it to teach the router. */
  onCorrect?: (letterId: string, deskId: string) => void;
  className?: string;
};

type Place = { x: number; y: number; w: number; desk?: string; top: number };

/** Requests come in, one agent reads them and each flies to the right desk. A person can correct it, and it learns. */
export function AgentRouter({ router, letters, desks, onCorrect, className }: AgentRouterProps) {
  const root = useRef<HTMLDivElement>(null);
  const width = useRef(0);
  const places = useRef(new Map<string, Place>());
  const reading = letters.findLast((letter) => !letter.desk);
  const sent = letters.filter((letter) => letter.desk);
  const last = sent.at(-1);
  const at = last ? desks.findIndex((desk) => desk.id === last.desk) : -1;
  const look: [number, number] = reading ? [0, -0.9] : at < 0 ? [0, 0] : [desks.length > 1 ? (at / (desks.length - 1)) * 2 - 1 : 0, 0.9];
  const order = letters.map((letter) => `${letter.id}:${letter.desk}`).join(" ");

  useLayoutEffect(() => {
    const el = root.current!;
    const box = el.getBoundingClientRect();
    const scale = box.width / el.offsetWidth || 1;
    const still = typeof matchMedia !== "function" || matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Another width moves everything at once, and that is not a flight
    if (width.current !== el.offsetWidth) places.current.clear();
    width.current = el.offsetWidth;
    const next = new Map<string, Place>();
    for (const item of el.querySelectorAll<HTMLElement>("[data-letter]")) {
      const rect = item.getBoundingClientRect();
      const desk = item.closest<HTMLElement>("[data-desk]");
      const now = { x: (rect.left - box.left) / scale, y: (rect.top - box.top) / scale, w: rect.width / scale, desk: desk?.dataset.desk, top: desk ? (desk.getBoundingClientRect().top - box.top) / scale : 0 };
      const from = places.current.get(item.dataset.letter!);
      // A desk that was pushed down carries its letters with it
      const pushed = from && from.desk === now.desk ? now.top - from.top : 0;
      next.set(item.dataset.letter!, now);
      if (still || !item.animate) continue;
      const move = from && { x: from.x + from.w / 2 - now.x - now.w / 2, y: from.y + pushed - now.y };
      if (move && Math.hypot(move.x, move.y) > 60) item.animate([{ translate: `${move.x}px ${move.y}px`, rotate: "0deg", scale: 1 }, { translate: `${move.x * 0.55}px ${move.y * 0.72 - 26}px`, rotate: `${move.x > 0 ? 14 : -14}deg`, scale: 0.72, offset: 0.45 }, { translate: "0 0", rotate: "0deg", scale: 1 }], { duration: 900, easing: "cubic-bezier(0.4, 0, 0.2, 1)" });
      else if (move && Math.hypot(move.x, move.y) > 1) item.animate([{ translate: `${move.x}px ${move.y}px` }, { translate: "0 0" }], { duration: 480, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
      else if (!from && places.current.size) item.animate([{ opacity: 0, translate: "0 -26px", rotate: "-6deg" }, { opacity: 1, translate: "0 0", rotate: "0deg" }], { duration: 560, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
    }
    places.current = next;
  }, [order]);

  const paper = (letter: RoutedLetter) => <>{letter.logo}<span><b>{letter.title}</b><small>{letter.from}</small></span></>;
  return (
    <>
      <style href="bora-agent-router" precedence="default">
        {css}
      </style>
      <div ref={root} className={className ? `bora-router ${className}` : "bora-router"} role="group" aria-label={`${router} sorts what comes in`}>
        <div className="bora-router__in">
          <div className="bora-router__slot">{reading ? <div key={reading.id} data-letter={reading.id} className="bora-router__letter">{paper(reading)}</div> : <p>Waiting for the next one</p>}</div>
          <AgentMark name={router} size={84} look={look} status={reading ? "running" : undefined} label={null} />
          <p role="status">{reading ? `${router} is reading` : last ? `${last.title}: to ${desks[at]?.name}${last.sure === undefined ? "" : `, ${Math.round(last.sure * 100)}% sure`}` : `${router} is ready`}</p>
        </div>
        <ul className="bora-router__desks" style={{ "--n": desks.length } as CSSProperties}>
          {desks.map((desk) => {
            const mine = sent.filter((letter) => letter.desk === desk.id);
            return (
              <li key={desk.id} data-desk={desk.id} data-person={desk.person || undefined} data-lit={(!reading && last?.desk === desk.id) || undefined} aria-label={desk.name}>
                <div className="bora-router__desk">
                  {desk.person ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.200c2.900-.2 4.600 1.700 4.500 4.500-.1 2.700-1.900 4.600-4.500 4.600S7.600 10.500 7.500 7.800C7.400 5 9.200 3.400 12 3.200ZM4 20.500c.4-4 3.500-5.700 8-5.700s7.600 1.700 8 5.700" /></svg> : <AgentMark name={desk.name} size={34} status={mine.length ? "running" : undefined} label={null} />}
                  <div><b>{desk.name}{desk.brand && <AiLogo brand={desk.brand} size={13} />}</b><small>{desk.note}</small></div>
                  <span>{mine.length}</span>
                </div>
                <ol>
                  {mine.slice(-3).reverse().map((letter) => (
                    <li key={letter.id} data-letter={letter.id} className="bora-router__letter">
                      {paper(letter)}
                      {onCorrect && <Menu align="end" hideArrow label={`Move ${letter.title}`} trigger={<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.500" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2.500 10.500c2.500 2.500 5 0 6-2.500s3-3.500 5-2M10.700 4.200l3 1.600-1.700 3" /></svg>} items={desks.filter((other) => other.id !== desk.id).map((other) => ({ label: `It’s for ${other.name}`, onSelect: () => onCorrect(letter.id, other.id) }))} />}
                    </li>
                  ))}
                </ol>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}

const css = `
.bora-router {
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
:where(.dark, [data-theme="dark"]) .bora-router {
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
.bora-router { box-sizing: border-box; width: 100%; color: var(--_ink); font-size: 14px; line-height: 19px; text-align: start; container-type: inline-size; }
.bora-router :is(p, ul, ol) { margin: 0; padding: 0; color: inherit; list-style: none; }
.bora-router__in { display: grid; justify-items: center; }
.bora-router__slot { display: grid; place-items: center; width: min(100%, 280px); height: 66px; margin-bottom: 12px; }
.bora-router__slot > p { color: var(--_muted); font-size: 13px; }
.bora-router__slot > div { width: 100%; }
.bora-router__in > p { min-height: 20px; margin-top: 8px; color: var(--_muted); font-size: 13px; text-align: center; }
.bora-router__letter { position: relative; z-index: 1; display: flex; align-items: center; gap: 10px; box-sizing: border-box; min-width: 0; min-height: 52px; padding: 7px 6px 7px 13px; border-radius: 18px 6px 18px 6px; background: var(--_surface); box-shadow: var(--_shadow); }
.bora-router__letter > span { display: grid; flex: 1; min-width: 0; }
.bora-router__letter > span > * { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bora-router b { font-weight: 550; letter-spacing: -0.012em; }
.bora-router small { color: var(--_muted); font-size: 12px; }
.bora-router__desks { display: grid; gap: 12px; margin-top: 22px !important; }
.bora-router__desks > li { box-sizing: border-box; min-width: 0; margin: 0; padding: 10px; border-radius: 30px 10px 30px 10px; background: var(--_subtle); box-shadow: inset 0 0 0 1.500px transparent; transition: box-shadow 420ms 420ms; }
.bora-router__desks > li[data-lit] { box-shadow: inset 0 0 0 1.500px var(--_info); }
.bora-router__desks > li[data-lit][data-person] { box-shadow: inset 0 0 0 1.500px var(--_warning); }
.bora-router__desk { display: flex; align-items: center; gap: 9px; min-height: 44px; padding: 0 6px 8px; }
.bora-router__desk > svg { flex: none; width: 34px; height: 34px; fill: none; stroke: currentColor; stroke-linecap: round; stroke-width: 1.500; }
.bora-router__desk > div { display: grid; flex: 1; min-width: 0; }
.bora-router__desk > div > * { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bora-router__desk b { display: flex; align-items: center; gap: 6px; }
.bora-router__desk > span { color: var(--_muted); font-variant-numeric: tabular-nums; }
.bora-router__desks ol { display: grid; grid-template-columns: minmax(0, 1fr); gap: 7px; align-content: start; }
.bora-router__desks ol > li { margin: 0; }
.bora-router__letter .bora-menu__trigger { flex: none; padding: 0 7px; color: var(--_muted); }
@container (min-width: 480px) { .bora-router__desks { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@container (min-width: 760px) { .bora-router__desks { grid-template-columns: repeat(var(--n), minmax(0, 1fr)); } .bora-router__desks ol { min-height: 170px; } }
@media (prefers-reduced-motion: reduce) { .bora-router__desks > li { transition: none; } }
`;
