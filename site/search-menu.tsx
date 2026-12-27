"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { sectionNames, sections } from "../content/sections";
import { CommandMenu } from "../registry/boraui/command-menu";

type Entry = { name: string; path: string; part: string; words: string };
let known: Promise<Entry[]> | undefined;
const load = () => (known ??= fetch("/library.json").then((answer) => answer.json()).catch(() => { known = undefined; return []; }));

/** Finds any piece from any page. The home has its own search, so there it only takes you to it. */
export function SearchMenu() {
  const router = useRouter();
  const home = usePathname() === "/";
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Entry[]>([]);
  useEffect(() => { if (open) void load().then(setItems); }, [open]);
  useEffect(() => {
    if (home) return;
    const ask = (event: KeyboardEvent) => {
      const slash = event.key === "/" && !event.metaKey && !event.ctrlKey && !(event.target as HTMLElement).closest("input, textarea, select, [contenteditable]");
      if (!slash && !(event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey) && !event.shiftKey && !event.altKey)) return;
      // A piece on the page may use the same keys, and it goes first
      if (event.defaultPrevented) return;
      event.preventDefault();
      setOpen((now) => !now);
    };
    // Added late on each press, so it is always the last to hear it
    const last = () => { removeEventListener("keydown", ask); addEventListener("keydown", ask, { once: true }); };
    addEventListener("keydown", last, true);
    return () => { removeEventListener("keydown", last, true); removeEventListener("keydown", ask); };
  }, [home]);
  const commands = useMemo(() => [
    ...sectionNames.map((part) => ({ id: part, label: sections[part].title, group: "Sections", keywords: sections[part].description, onSelect: () => router.push(`/${part}`) })),
    ...items.map((item) => ({ id: item.path.replaceAll("/", "-"), label: item.name, group: item.part, keywords: item.words, onSelect: () => router.push(item.path) })),
  ], [items, router]);

  return (
    <>
      <button type="button" className="search-key" aria-label="Search the library" aria-haspopup={home ? undefined : "dialog"} onPointerEnter={() => { if (!home) void load(); }}
        onClick={() => { if (home) document.querySelector<HTMLInputElement>(".finder input")?.focus(); else setOpen(true); }}>
        <svg viewBox="0 0 20 20" width="17" height="17" aria-hidden="true"><circle cx="8.8" cy="8.8" r="5.3" /><path d="m12.8 12.8 4 4" /></svg><span>Search</span><kbd aria-hidden="true">⌘K</kbd>
      </button>
      <CommandMenu open={open} onOpenChange={setOpen} commands={commands} placeholder="Search the library" hotkey={false} />
    </>
  );
}
