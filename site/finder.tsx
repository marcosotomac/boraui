"use client";

import { useRouter } from "next/navigation";
import { useDeferredValue, useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { detailPath, sectionOf, sections } from "../content/sections";
import { AgentIcon } from "../registry/boraui/agent-icon";
import { PlayIcon, usePlaying, vars } from "./creator-beat";
import { Miniature } from "./miniature";
import type { GalleryItem } from "./tile";
import { Wind } from "./wind";

export type Findable = GalleryItem & { text: string };

/** What people type, and the other names it has in the library. */
const alias: Record<string, string[]> = {
  login: ["sign in", "sign-in"], signin: ["sign in", "sign-in"], modal: ["dialog"], popup: ["dialog"], graph: ["chart", "usage", "figures"], chart: ["chart", "usage", "figures", "analyst", "trace", "calendar"],
  approve: ["approv", "decision", "review", "permission"], files: ["file", "folder", "source", "document"], dropdown: ["menu"], notification: ["toast"], notifications: ["toast"], upload: ["file", "source"], email: ["mail"], price: ["pricing"], 404: ["not found"], tabs: ["tabs", "segmented"], onboarding: ["setup", "hatch", "create"], loading: ["shimmer", "progress", "stream"], animation: ["motion"],
};

export function find(items: Findable[], query: string) {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean).map((word) => alias[word] ?? [word]);
  const score = (item: Findable) => words.reduce((sum, names) => {
    const name = ` ${item.name.toLowerCase()}`;
    // The word itself weighs more than its other names
    return sum + Math.max(...names.map((word, i) => (name.includes(` ${word}`) ? 8 : name.includes(word) ? 6 : item.description.toLowerCase().includes(word) ? 2 : 0) - (i ? 1 : 0)));
  }, 0);
  return items.filter((item) => words.every((names) => names.some((word) => item.text.includes(word)))).sort((a, b) => score(b) - score(a));
}

const ideas = ["Approve", "Chat", "Chart", "Files"];

/** A place in the wind. What was there is blown away while the next piece arrives. */
function Spot({ item, i }: { item?: GalleryItem; i: number }) {
  const [here, setHere] = useState(item);
  const [gone, setGone] = useState<GalleryItem>();
  if (item?.slug !== here?.slug) { setGone(here); setHere(item); }
  return (
    <article data-spot={i} style={vars({ "--i": i })} hidden={!here && !gone}>
      {gone && gone.slug !== here?.slug && <div key={gone.slug} data-gone inert onAnimationEnd={(event) => { if (event.target === event.currentTarget) setGone(undefined); }}><Miniature item={gone} /></div>}
      {here && <div key={here.slug}><Miniature item={here} /><p>{here.name}</p></div>}
    </article>
  );
}

/** The search of the library, with the pieces themselves in the wind around it: they change as you type. */
export function Finder({ items, start, children }: { items: Findable[]; start: string[]; children: ReactNode }) {
  const id = useId();
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const table = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(0);
  const [idea, setIdea] = useState(-1);
  const [taken, setTaken] = useState(false);
  const [playing, toggle] = usePlaying();
  const showing = playing && !taken;

  useEffect(() => {
    if (!showing) { setIdea(-1); return; }
    const timer = setInterval(() => { if (!document.hidden) setIdea((now) => (now + 2) % (ideas.length + 1) - 1); }, 4600);
    return () => clearInterval(timer);
  }, [showing]);

  useEffect(() => {
    const focus = (event: globalThis.KeyboardEvent) => {
      const el = event.target as HTMLElement;
      const slash = event.key === "/" && !event.metaKey && !event.ctrlKey && !el.closest("input, textarea, select, [contenteditable]");
      if (!slash && !(event.key === "k" && (event.metaKey || event.ctrlKey))) return;
      event.preventDefault();
      input.current?.focus();
    };
    addEventListener("keydown", focus);
    return () => removeEventListener("keydown", focus);
  }, []);

  const matches = query.trim() ? find(items, query) : [];
  const listed = matches.slice(0, 6);
  const word = useDeferredValue(query.trim() || (showing && idea >= 0 ? ideas[idea] : ""));
  const around = word ? find(items, word).slice(0, 6) : start.map((slug) => items.find((item) => item.slug === slug)!);
  const expanded = open && query.trim() !== "";

  function type(next: string) { setQuery(next); setAt(0); setOpen(true); setTaken(true); }
  function onKeyDown(event: KeyboardEvent) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Escape") { event.preventDefault(); if (expanded) setOpen(false); else setQuery(""); return; }
    if (!listed.length) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!expanded) return setOpen(true);
      setAt((at + (event.key === "ArrowDown" ? 1 : listed.length - 1)) % listed.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      router.push(detailPath(listed[at]));
    }
  }

  return (
    <section className="finder" onPointerMove={(event) => {
      if (event.pointerType !== "mouse") return;
      table.current?.style.setProperty("--px", `${event.clientX / innerWidth - 0.5}`);
      table.current?.style.setProperty("--py", `${event.clientY / innerHeight - 0.5}`);
    }}>
      <Wind gate={box} gust={word} playing={playing} />
      <div className="finder__middle">
        {children}
        <div className="finder__box" role="search" ref={box} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}>
          <AgentIcon name="retrieve" size={26} />
          <input ref={input} type="text" inputMode="search" enterKeyHint="go" role="combobox" autoComplete="off" spellCheck={false} aria-label="Search the library" aria-expanded={expanded} aria-controls={`${id}-list`} aria-autocomplete="list"
            aria-activedescendant={expanded && listed.length ? `${id}-${at}` : undefined} value={query} onChange={(event) => type(event.target.value)} onFocus={() => { setTaken(true); setOpen(true); }} onKeyDown={onKeyDown} />
          {!query && <span className="finder__hint" aria-hidden="true">{showing && idea >= 0 ? <b key={idea}>{ideas[idea]}</b> : `Search ${items.length} pieces`}</span>}
          {query ? <button type="button" aria-label="Clear the search" onClick={() => { setQuery(""); input.current?.focus(); }}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.400 3.800c.3 3.700 3.900 4.700 7.200 8.400M11.600 3.800c-.6 1.700-1.500 2.700-2.600 3.500M4.400 12.200c.4-1.300 1.100-2.200 2-2.900" /></svg></button> : <kbd aria-hidden="true">/</kbd>}
          <div className="finder__results" data-open={expanded || undefined}>
            <ul id={`${id}-list`} role="listbox" aria-label="Pieces">
              {expanded && listed.map((item, i) => (
                <li key={item.slug} id={`${id}-${i}`} role="option" aria-selected={i === at} onPointerMove={() => setAt(i)} onPointerDown={(event) => event.preventDefault()} onClick={() => router.push(detailPath(item))}>
                  <b>{item.name}</b><span>{item.description}</span><small>{sections[sectionOf(item.kind)].title}</small>
                </li>
              ))}
            </ul>
            {expanded && !listed.length && <p>Nothing called that yet. Try “chat” or “approval”.</p>}
          </div>
          <span className="sr-only" role="status">{expanded ? `${matches.length} ${matches.length === 1 ? "piece" : "pieces"}` : ""}</span>
        </div>
        <div className="finder__ideas" role="group" aria-label="Ideas to search">
          {ideas.map((name) => <button key={name} type="button" aria-pressed={word === name} onClick={() => { setTaken(true); setOpen(false); setQuery(query === name ? "" : name); }}>{name}</button>)}
          <button type="button" className="finder__play" aria-label={playing ? "Pause the wind" : "Let the wind blow"} onClick={toggle}><PlayIcon playing={playing} /></button>
        </div>
      </div>
      <div className="finder__table" ref={table} data-still={!playing || undefined}>
        {[0, 1, 2, 3, 4, 5].map((i) => <Spot key={i} item={around[i]} i={i} />)}
      </div>
    </section>
  );
}
