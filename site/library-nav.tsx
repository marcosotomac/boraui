"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { sections, type Section } from "../content/sections";
import { feel } from "../registry/boraui/touch-feel";
import { NavScene } from "./nav-scenes";
import { SoundCount } from "./sound-count";
import "./library-nav.css";

const groups: { name: string; parts: Section[] }[] = [
  { name: "Interface", parts: ["components", "blocks", "navigation", "screens", "pages"] },
  { name: "Visuals", parts: ["charts", "glances", "illustrations", "backgrounds", "icons"] },
  { name: "Feel", parts: ["motion", "interactive", "sounds"] },
];
const ALL = -2, NONE = -1;

/** Thirteen sections in three groups. One sheet opens under them and flows from one group to the next. */
export function LibraryNav({ counts }: { counts: Partial<Record<Section, number>> }) {
  const path = usePathname(), current = path.split("/")[1];
  const [open, setOpen] = useState(NONE);
  // The sheet keeps its last group while it leaves
  const [shown, show] = useState(0);
  const nav = useRef<HTMLElement>(null), pill = useRef<HTMLSpanElement>(null), sheet = useRef<HTMLDivElement>(null);
  const wait = useRef<ReturnType<typeof setTimeout>>(undefined);
  const byHover = useRef(0);

  function turn(next: number) {
    clearTimeout(wait.current);
    setOpen(next);
    if (next >= 0) show(next);
  }
  const later = (next: number, time: number) => { clearTimeout(wait.current); wait.current = setTimeout(() => turn(next), time); };
  useEffect(() => () => clearTimeout(wait.current), []);
  useEffect(() => { clearTimeout(wait.current); setOpen(NONE); }, [path]);

  function follow(target = nav.current?.querySelector<HTMLElement>("[aria-expanded=true]") ?? nav.current?.querySelector<HTMLElement>("[data-here]")) {
    const el = pill.current;
    if (!el) return;
    el.style.opacity = target ? "1" : "0";
    if (!target) return;
    el.style.transform = `translateX(${target.offsetLeft}px)`;
    el.style.width = `${target.offsetWidth}px`;
  }
  useLayoutEffect(() => {
    follow();
    const observer = new ResizeObserver(() => follow());
    observer.observe(nav.current!);
    return () => observer.disconnect();
  }, [current, open]);

  // The sheet takes the size of its group and stands under its name
  useLayoutEffect(() => {
    const box = sheet.current!, place = () => {
      const group = box.querySelectorAll<HTMLElement>(".nav-group")[shown], name = nav.current!.querySelectorAll<HTMLElement>("button[data-group]")[shown];
      const frame = box.parentElement!.getBoundingClientRect(), from = name.getBoundingClientRect(), wide = group.offsetWidth;
      const x = Math.min(frame.width - wide, Math.max(0, from.left - frame.left + from.width / 2 - wide / 2));
      box.style.setProperty("--wide", `${wide}px`);
      box.style.setProperty("--tall", `${group.offsetHeight}px`);
      box.style.setProperty("--left", `${x}px`);
      box.style.setProperty("--root", `${from.left - frame.left + from.width / 2 - x}px`);
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(box.parentElement!);
    return () => observer.disconnect();
  }, [shown]);

  useEffect(() => {
    if (open === NONE) return;
    const away = (event: Event) => { const at = event.target as Node; if (!sheet.current?.contains(at) && !nav.current?.parentElement?.contains(at)) turn(NONE); };
    const escape = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const inside = sheet.current?.contains(document.activeElement);
      const name = open === ALL ? document.querySelector<HTMLElement>(".nav-all") : nav.current?.querySelectorAll<HTMLElement>("button[data-group]")[open];
      turn(NONE);
      if (inside) name?.focus();
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("focusin", away);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("focusin", away); document.removeEventListener("keydown", escape); };
  }, [open]);

  const mouse = (event: PointerEvent, act: () => void) => { if (event.pointerType === "mouse") act(); };
  const leave = (event: PointerEvent) => mouse(event, () => { if (open !== ALL) later(NONE, 220); });
  function intoSheet(event: KeyboardEvent, i: number) {
    if (event.key !== "ArrowDown") return;
    event.preventDefault();
    turn(i);
    requestAnimationFrame(() => sheet.current?.querySelectorAll(".nav-group")[i]?.querySelector("a")?.focus());
  }
  const link = (href: string, name: string) => (
    <Link href={href} data-here={path.startsWith(href) || undefined} aria-current={path.startsWith(href) ? "page" : undefined} onFocus={(event) => follow(event.currentTarget)}
      onPointerEnter={(event) => { const at = event.currentTarget; mouse(event, () => { follow(at); if (open !== NONE) later(NONE, 120); }); }}>{name}</Link>
  );

  return (
    <>
      <nav ref={nav} aria-label="Main" className="nav-bar" onPointerLeave={(event) => { follow(); leave(event); }} onBlur={() => follow()}>
        <span aria-hidden="true" ref={pill} className="nav-pill" />
        {groups.map(({ name, parts }, i) => (
          <button key={name} type="button" data-group aria-expanded={open === i} aria-controls="library-sheet" data-here={parts.some((part) => part === current) || undefined}
            onFocus={(event) => follow(event.currentTarget)} onKeyDown={(event) => intoSheet(event, i)}
            onPointerEnter={(event) => { const at = event.currentTarget; mouse(event, () => { follow(at); byHover.current = event.timeStamp; if (open === NONE) later(i, 70); else turn(i); }); }}
            // A press right after the mouse opened it is the same wish, not the opposite
            onClick={(event) => { feel("tap"); turn(open === i && event.timeStamp - byHover.current > 600 ? NONE : i); }}>
            {name}<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M2 3.7 5 6.500l3-2.8" /></svg>
          </button>
        ))}
        {link("/agents", "Agents")}
        {link("/creator", "Creator")}
      </nav>
      <button type="button" className="nav-all" aria-expanded={open === ALL} aria-controls="library-sheet" aria-label="Menu" onClick={() => { feel("tap"); turn(open === ALL ? NONE : ALL); }}>
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3.5 7h13" /><path d="M3.5 13h13" /></svg>
      </button>
      <div ref={sheet} id="library-sheet" className="nav-sheet" data-open={open !== NONE || undefined} data-all={open === ALL || undefined} onPointerEnter={() => clearTimeout(wait.current)} onPointerLeave={leave}>
        <div>
          {groups.map(({ name, parts }, i) => (
            <div key={name} className="nav-group" role="group" aria-label={name} data-side={i < shown ? "before" : i > shown ? "after" : undefined}>
              <p aria-hidden="true">{name}</p>
              {parts.map((part) => (
                <Link key={part} href={`/${part}`} prefetch={false} aria-current={part === current ? "location" : undefined} onClick={() => turn(NONE)}>
                  <NavScene part={part} />
                  <span><b>{sections[part].title}</b><small>{part === "sounds" ? <SoundCount /> : counts[part]}</small></span>
                </Link>
              ))}
            </div>
          ))}
          <div className="nav-more"><Link href="/agents">Agents</Link><Link href="/creator">Creator</Link></div>
        </div>
      </div>
    </>
  );
}
