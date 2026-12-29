"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { kinds } from "../content/components";
import { detailPath, isWide, sections, type Section } from "../content/sections";
import { AgentIcon } from "../registry/boraui/agent-icon";
import { SegmentedControl } from "../registry/boraui/segmented-control";
import { Tile, type GalleryItem } from "./tile";

const storageKey = "boraui.saved";
function readSaved() {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    return new Set<string>(Array.isArray(data) ? data.filter((slug) => typeof slug === "string") : []);
  } catch (error) {
    if (error instanceof SyntaxError || error instanceof DOMException) return new Set<string>();
    throw error;
  }
}

export function Gallery({ section, items }: { section: Section; items: GalleryItem[] }) {
  const [query, search] = useState("");
  const [filter, select] = useState("");
  const [saved, setSaved] = useState(new Set<string>());
  const [onlySaved, showSaved] = useState(false);
  const [mode, setMode] = useState<"grid" | "live">(section === "motion" || section === "interactive" || section === "glances" || section === "illustrations" || section === "backgrounds" ? "live" : "grid");
  const [temporary, setTemporary] = useState(false);
  useEffect(() => {
    const sync = () => setSaved(readSaved());
    sync();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  function toggle(slug: string) {
    const next = temporary ? new Set(saved) : readSaved();
    if (next.has(slug)) next.delete(slug);
    else next.add(slug);
    setSaved(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify([...next]));
    } catch (error) {
      if (!(error instanceof DOMException)) throw error;
      setTemporary(true);
    }
  }

  const words = query.trim().toLowerCase().split(/\s+/);
  const groups = sections[section].kinds;
  const matches = items.filter((item) => {
    const text = [item.name, item.description, item.slug, item.kind].join(" ").toLowerCase();
    return (!onlySaved || saved.has(item.slug)) && (!filter || item.kind === filter) && words.every((word) => text.includes(word));
  });
  const compact = mode === "grid";

  return (
    <div className="collection" data-section={section}>
      <aside className="collection-index">
        <label className="catalog-search">
          <AgentIcon name="retrieve" />
          <input type="search" aria-label={`Search ${section}`} placeholder="Search" value={query} onChange={(e) => search(e.target.value)} />
        </label>
        <button className="saved-toggle" aria-pressed={onlySaved} onClick={() => showSaved(!onlySaved)}>
          <AgentIcon name="checkpoint" size={18} />Saved<span>{items.filter((item) => saved.has(item.slug)).length}</span>
        </button>
        {temporary && <p role="status">Saved for this view only.</p>}
        <nav aria-label={`${sections[section].title} index`}>
          {groups.map((group) => {
            const entries = matches.filter((item) => item.kind === group);
            return entries.length ? (
              <div key={group}>
                <strong>{kinds[group]}</strong>
                {entries.map((item) => <Link key={item.slug} href={detailPath(item)} prefetch={false}>{item.name}</Link>)}
              </div>
            ) : null;
          })}
        </nav>
      </aside>
      <div className="collection-body">
        <div className="collection-heading">
          <h1>{sections[section].title}</h1>
          <SegmentedControl<"grid" | "live"> label="Preview layout" value={mode} onChange={setMode}
            options={[{ value: "grid", label: "Grid" }, { value: "live", label: "Live" }]} />
        </div>
        <p className="collection-intro">{sections[section].description}</p>
        <div className="catalog-tools">
          {groups.length > 1 && (
            <div role="group" aria-label="Filter by category">
              <button aria-pressed={!filter} onClick={() => select("")}>All</button>
              {groups.map((group) => (
                <button key={group} aria-pressed={group === filter} onClick={() => select(group)}>{kinds[group]}</button>
              ))}
            </div>
          )}
          <span role="status">{matches.length} {matches.length === 1 ? "item" : "items"}</span>
        </div>
        {matches.length ? (
          <div className={compact ? "contact-sheet" : "grid"} data-wide={groups.some(isWide) || undefined}>
            {matches.map((item) => <Tile key={item.slug} item={item} compact={compact} saved={saved.has(item.slug)} onSave={() => toggle(item.slug)} />)}
          </div>
        ) : (
          <div className="catalog-empty">
            <p>{onlySaved ? "No saved items match this selection." : "No matches in this selection."}</p>
            <button onClick={() => { search(""); select(""); showSaved(false); }}>Reset filters</button>
          </div>
        )}
      </div>
    </div>
  );
}
