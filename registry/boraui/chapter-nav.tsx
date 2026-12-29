"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useNavScroll } from "./nav-sheet";
import { feel } from "./touch-feel";

export type Chapter = { name: string; href: string; /** A small picture of it, about 64 by 48. */ art: ReactNode; /** One word under the name. */ note?: string };
export type ChapterNavProps = {
  /** The other products, each with its drawing. */
  chapters: Chapter[];
  /** The one this page is about. */
  title: string;
  /** Its parts. With #id they follow the reading. */
  links: { label: string; href: string }[];
  /** The button at the end. */
  action: { label: string; href: string };
  /** Said beside the button once the page moves. */
  price?: string;
  label?: string;
  className?: string;
};

/** A shelf with every product, and under it the bar of the one you are reading. The shelf stays behind, the bar comes with you. */
export function ChapterNav({ chapters, title, links, action, price, label = "Products", className }: ChapterNavProps) {
  const root = useRef<HTMLDivElement>(null), shelf = useRef<HTMLUListElement>(null), [here, setHere] = useState(-1), [off, setOff] = useState(false), [open, setOpen] = useState(false), [edge, setEdge] = useState({ start: true, end: true });
  const reach = () => { const el = shelf.current!; setEdge({ start: el.scrollLeft < 4, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 4 }); };
  useNavScroll(root, (y) => {
    const el = root.current;
    if (!el) return;
    setOff(y > el.offsetHeight - 60);
    const bar = el.getBoundingClientRect().bottom + 90;
    let at = -1;
    links.forEach((link, i) => { const part = link.href.startsWith("#") && document.getElementById(link.href.slice(1)); if (part && part.getBoundingClientRect().top <= bar) at = i; });
    setHere(at);
  });
  useEffect(() => { const watch = new ResizeObserver(reach); watch.observe(shelf.current!); return () => watch.disconnect(); }, []);
  const slide = (way: number) => { feel("tick"); shelf.current!.scrollBy({ left: way * shelf.current!.clientWidth * 0.7, behavior: "smooth" }); };
  return (
    <div ref={root} className={className ? `bora-chapternav ${className}` : "bora-chapternav"} data-off={off || undefined} data-open={open || undefined} onKeyDown={(event) => { if (event.key === "Escape") setOpen(false); }}>
      <style href="bora-chapter-nav" precedence="default">
        {css}
      </style>
      <nav className="bora-chapternav__shelf" aria-label={label}>
        <ul ref={shelf} onScroll={reach}>{chapters.map((one, i) => <li key={one.name} style={{ "--i": i } as CSSProperties}><a href={one.href} aria-current={one.name === title ? "page" : undefined}><i>{one.art}</i><b>{one.name}</b>{one.note && <small>{one.note}</small>}</a></li>)}</ul>
        {!edge.start && <button type="button" aria-label="Earlier products" onClick={() => slide(-1)}><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="m10 3-5 5 5 5" /></svg></button>}
        {!edge.end && <button type="button" data-end="" aria-label="More products" onClick={() => slide(1)}><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="m6 3 5 5-5 5" /></svg></button>}
      </nav>
      <nav className="bora-chapternav__bar" aria-label={title}>
        <b>{title}</b>
        <button type="button" aria-expanded={open} aria-label={`Parts of ${title}`} onClick={() => setOpen(!open)}><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="m3 6 5 5 5-5" /></svg></button>
        <div><ul>{links.map((link, i) => <li key={link.label}><a href={link.href} aria-current={i === here ? "location" : undefined} onClick={() => setOpen(false)}>{link.label}</a></li>)}</ul></div>
        <p>{price && <span aria-hidden={!off || undefined}>{price}</span>}<a href={action.href}>{action.label}</a></p>
      </nav>
    </div>
  );
}

const css = `
.bora-chapternav { --_paper: #fff; --_glass: rgb(255 255 255 / 0.76); --_word: #1d1d1f; --_quiet: #6a6a70; --_line: rgb(0 0 0 / 0.13); --_do: #0a68d0; --_on-do: #fff; --_ease: cubic-bezier(0.22, 1, 0.36, 1); position: sticky; z-index: 20; top: -124px; container-type: inline-size; color: var(--_word); font-size: 13px; line-height: 18px; }
:where(.dark, [data-theme="dark"]) .bora-chapternav { --_paper: #161617; --_glass: rgb(22 22 23 / 0.76); --_word: #f4f0ea; --_quiet: #aca59b; --_line: rgb(255 244 226 / 0.13); --_do: #6fb2ff; --_on-do: #06213f; }
.bora-chapternav * { box-sizing: border-box; } .bora-chapternav :is(ul, li, p) { margin: 0; padding: 0; list-style: none; } .bora-chapternav a { color: inherit; text-decoration: none; } .bora-chapternav :is(a, button):focus-visible { outline: 2px solid var(--_do); outline-offset: 2px; } .bora-chapternav svg { fill: none; stroke: currentColor; stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
.bora-chapternav__shelf { position: relative; height: 124px; overflow: hidden; background: var(--_paper); } .bora-chapternav__shelf ul { display: flex; height: 124px; padding: 14px 18px 0; overflow: auto hidden; scrollbar-width: none; scroll-snap-type: x proximity; } .bora-chapternav__shelf ul::-webkit-scrollbar { display: none; } .bora-chapternav__shelf li { flex: none; min-width: 92px; scroll-snap-align: center; animation: bora-chapternav-in 900ms calc(var(--i) * 45ms) var(--_ease) backwards; } .bora-chapternav__shelf li:first-child { margin-left: auto; } .bora-chapternav__shelf li:last-child { margin-right: auto; } @keyframes bora-chapternav-in { from { opacity: 0; transform: translateX(90px); } }
.bora-chapternav__shelf a { display: grid; justify-items: center; gap: 0; padding: 4px 10px; border-radius: 12px; outline-offset: -2px !important; } .bora-chapternav__shelf i { display: grid; place-items: end center; height: 54px; margin-bottom: 7px; transition: transform 520ms var(--_ease); } .bora-chapternav__shelf i svg { fill: revert-layer; stroke: revert-layer; } .bora-chapternav__shelf b { font-weight: 450; white-space: nowrap; transition: color 200ms; } .bora-chapternav__shelf a[aria-current] b { font-weight: 640; } .bora-chapternav__shelf small { color: var(--_do); font-size: 11.5px; line-height: 15px; } @media (hover: hover) { .bora-chapternav__shelf a:hover i { transform: translateY(-3px); } .bora-chapternav__shelf ul:has(a:hover) a:not(:hover) { color: var(--_quiet); } }
.bora-chapternav__shelf > button { position: absolute; top: 0; bottom: 0; left: 0; display: grid; place-items: center; width: 56px; padding: 0 16px 0 0; border: 0; background: linear-gradient(90deg, var(--_paper) 55%, transparent); color: var(--_word); cursor: pointer; } .bora-chapternav__shelf > button[data-end] { right: 0; left: auto; padding: 0 0 0 16px; background: linear-gradient(270deg, var(--_paper) 55%, transparent); }
.bora-chapternav__bar { position: relative; display: flex; align-items: center; gap: 18px; height: 54px; padding-inline: 24px; background: var(--_paper); border-bottom: 1px solid var(--_line); transition: background 320ms; } .bora-chapternav[data-off] .bora-chapternav__bar { background: var(--_glass); backdrop-filter: blur(20px) saturate(1.7); } .bora-chapternav__bar > b { margin-right: auto; font-size: 20px; line-height: 26px; font-weight: 600; letter-spacing: -0.025em; white-space: nowrap; }
.bora-chapternav__bar ul { display: flex; gap: 22px; } .bora-chapternav__bar li a { position: relative; display: block; padding: 6px 0; color: var(--_quiet); white-space: nowrap; transition: color 240ms; } .bora-chapternav__bar li a:is(:hover, [aria-current]) { color: var(--_word); } .bora-chapternav__bar > button { display: none; } .bora-chapternav__bar li a::after { content: ""; position: absolute; right: 0; bottom: -12px; left: 0; height: 1px; background: var(--_word); transform: scaleX(0); transition: transform 460ms var(--_ease); } .bora-chapternav__bar li a[aria-current]::after { transform: none; }
.bora-chapternav__bar p { display: flex; align-items: center; margin: 0; } .bora-chapternav__bar p span { max-width: 0; overflow: hidden; color: var(--_quiet); opacity: 0; white-space: nowrap; transition: max-width 620ms var(--_ease), opacity 300ms, padding 620ms var(--_ease); } .bora-chapternav[data-off] .bora-chapternav__bar p span { max-width: 170px; padding-right: 14px; opacity: 1; } .bora-chapternav__bar p a { display: flex; align-items: center; height: 28px; padding: 0 13px; border-radius: 14px; background: var(--_do); color: var(--_on-do); font-weight: 520; white-space: nowrap; transition: transform 320ms var(--_ease); } .bora-chapternav__bar p a:active { transform: scale(0.95); }
@container (max-width: 759px) { .bora-chapternav__bar { gap: 6px; padding-inline: 18px; } .bora-chapternav__bar > button { display: grid; place-items: center; width: 40px; height: 40px; padding: 0; border: 0; border-radius: 10px; background: none; color: inherit; cursor: pointer; } .bora-chapternav__bar > button svg { transition: transform 420ms var(--_ease); } .bora-chapternav__bar > button[aria-expanded="true"] svg { transform: scaleY(-1); } .bora-chapternav__bar > div { position: absolute; top: calc(100% + 1px); left: 0; right: 0; display: grid; grid-template-rows: 0fr; visibility: hidden; background: var(--_paper); transition: grid-template-rows 480ms var(--_ease), visibility 0s 480ms; } .bora-chapternav[data-open] .bora-chapternav__bar > div { grid-template-rows: 1fr; visibility: visible; box-shadow: 0 26px 30px -26px rgb(20 14 6 / 0.45); transition: grid-template-rows 480ms var(--_ease); } .bora-chapternav__bar ul { display: block; min-height: 0; overflow: hidden; padding-inline: 18px; } .bora-chapternav__bar li a { padding: 13px 0; border-bottom: 1px solid var(--_line); font-size: 16px; line-height: 22px; } .bora-chapternav__bar li:last-child a { border: 0; } .bora-chapternav[data-off] .bora-chapternav__bar p span { max-width: 0; padding: 0; opacity: 0; } .bora-chapternav__bar p a { height: 34px; border-radius: 17px; } .bora-chapternav__bar li a::after { display: none; } }
@media (prefers-reduced-motion: reduce) { .bora-chapternav * { animation: none !important; transition: none !important; } }
`;
