"use client";

import { useRouter } from "next/navigation";
import { useDeferredValue, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { detailPath, sectionOf, sections } from "../content/sections";
import { AgentIcon } from "../registry/boraui/agent-icon";
import { vars } from "./creator-beat";
import { Miniature } from "./miniature";
import type { GalleryItem } from "./tile";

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

/** The search of the library. The piece you are on is alive at its side. */
export function Finder({ items, start }: { items: Findable[]; start: string[] }) {
  const id = useId();
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(0);
  const asked = query.trim();
  const matches = useMemo(() => asked ? find(items, asked) : start.map((slug) => items.find((item) => item.slug === slug)!), [items, start, asked]);
  const listed = matches.slice(0, 6);
  // The list answers at once; the live piece can come a moment later
  const seen = useDeferredValue(listed[at]);

  useEffect(() => {
    const focus = (event: globalThis.KeyboardEvent) => {
      const slash = event.key === "/" && !event.metaKey && !event.ctrlKey && !(event.target as HTMLElement).closest("input, textarea, select, [contenteditable]");
      if (!slash && !(event.key === "k" && (event.metaKey || event.ctrlKey))) return;
      event.preventDefault();
      input.current?.focus();
    };
    addEventListener("keydown", focus);
    return () => removeEventListener("keydown", focus);
  }, []);

  function type(next: string) { setQuery(next); setAt(0); setOpen(true); }
  function onKeyDown(event: KeyboardEvent) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Escape") {
      event.preventDefault();
      if (open) setOpen(false); else type("");
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) setOpen(true);
      else if (listed.length) setAt((at + (event.key === "ArrowDown" ? 1 : listed.length - 1)) % listed.length);
    } else if (event.key === "Enter" && open && listed.length) {
      event.preventDefault();
      router.push(detailPath(listed[at]));
    }
  }

  return (
    <div className="finder" role="search" data-open={open || undefined} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}>
      <div className="finder__field">
        <AgentIcon name="retrieve" size={26} />
        <input ref={input} type="text" inputMode="search" enterKeyHint="go" role="combobox" autoComplete="off" spellCheck={false} aria-label="Search the library" placeholder={`Search ${items.length} pieces`} aria-expanded={open} aria-controls={`${id}-list`} aria-autocomplete="list"
          aria-activedescendant={open && listed.length ? `${id}-${at}` : undefined} value={query} onChange={(event) => type(event.target.value)} onFocus={() => setOpen(true)} onClick={() => setOpen(true)} onKeyDown={onKeyDown} />
        {query ? <button type="button" aria-label="Clear the search" onClick={() => { type(""); input.current?.focus(); }}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.400 3.800c.3 3.700 3.900 4.700 7.200 8.400M11.600 3.800c-.6 1.700-1.500 2.700-2.600 3.500M4.400 12.200c.4-1.300 1.100-2.200 2-2.900" /></svg></button> : <kbd aria-hidden="true">/</kbd>}
      </div>
      <div className="finder__panel" style={vars({ "--rows": Math.max(1, listed.length), "--at": at })}>
        <div>
          <ul id={`${id}-list`} role="listbox" aria-label={asked ? "Pieces" : "Some pieces to start"}>
            {listed.length > 0 && <li className="finder__glide" role="presentation" />}
            {listed.map((item, i) => (
              <li key={item.slug} id={`${id}-${i}`} role="option" aria-selected={i === at} onPointerMove={() => setAt(i)} onPointerDown={(event) => event.preventDefault()} onClick={() => router.push(detailPath(item))}>
                <b>{item.name}</b><small>{sections[sectionOf(item.kind)].title}</small>
              </li>
            ))}
          </ul>
          {open && seen && <div className="finder__piece" key={seen.slug} aria-hidden="true"><Miniature item={seen} still /></div>}
          {!listed.length && <p>Nothing called that yet. Try “chat” or “approval”.</p>}
        </div>
      </div>
      <span className="sr-only" role="status">{open && asked ? `${matches.length} ${matches.length === 1 ? "piece" : "pieces"}` : ""}</span>
    </div>
  );
}
