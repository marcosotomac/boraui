"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { SideFrame, useSideFrame } from "./side-frame";
import { feel } from "./touch-feel";

export type SidePage = { id: string; name: string; /** One emoji, or anything small. Without it a sheet is drawn. */ icon?: ReactNode; pages?: SidePage[] };
export type PageShelf = { title: string; pages: SidePage[] };
export type PageSidebarProps = {
  /** The workspace. */
  name: string;
  /** Its picture. */
  mark: ReactNode;
  /** Search, home, inbox. */
  shortcuts?: { label: string; icon: ReactNode; count?: number; onPress?: () => void }[];
  shelves: PageShelf[];
  value: string;
  onChange: (page: SidePage) => void;
  /** Called with every page added or renamed. */
  onEdit?: (page: SidePage) => void;
  /** Pages that start open. */
  defaultOpen?: string[];
  /** Trash, settings: what stays at the bottom. */
  foot?: { label: string; icon: ReactNode; onPress?: () => void }[];
  children?: ReactNode;
  className?: string;
};

const sheet = <svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true"><path d="M4.5 2.5h6l3.5 3.5v9.5h-9.5ZM10.5 2.5V6H14M7 9h4.5M7 12h4.5" /></svg>;
function Top({ name, mark }: { name: string; mark: ReactNode }) {
  const { open, toggle } = useSideFrame();
  return <header className="bora-pageside__top"><span>{mark}</span><b>{name}</b><button type="button" aria-label={open ? "Close the side" : "Keep it open"} onClick={toggle}><svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true"><path d={open ? "m9 4.5-4.5 4.5L9 13.5M14 4.5 9.5 9l4.5 4.5" : "M9 4.5 13.5 9 9 13.5M4 4.5 8.5 9 4 13.5"} /></svg></button></header>;
}

/** Pages inside pages. The icon of a page turns into its arrow when you come near, and a new one starts with its name under your hands. */
export function PageSidebar({ name, mark, shortcuts = [], shelves, value, onChange, onEdit, defaultOpen = [], foot = [], children, className }: PageSidebarProps) {
  const [tree, setTree] = useState(shelves), [open, setOpen] = useState(() => new Set(defaultOpen)), [shut, setShut] = useState(new Set<string>()), [edit, setEdit] = useState<string>(), field = useRef<HTMLInputElement>(null), made = useRef(0), list = useRef<HTMLDivElement>(null);
  useEffect(() => { field.current?.focus(); field.current?.select(); }, [edit]);
  const flip = (set: Set<string>, id: string) => { const next = new Set(set); if (!next.delete(id)) next.add(id); return next; };
  const change = (pages: SidePage[], id: string, turn: (page: SidePage) => SidePage): SidePage[] => pages.map((page) => (page.id === id ? turn(page) : page.pages ? { ...page, pages: change(page.pages, id, turn) } : page));
  const all = (id: string, turn: (page: SidePage) => SidePage) => setTree(tree.map((one) => ({ ...one, pages: change(one.pages, id, turn) })));
  const add = (under: SidePage | PageShelf) => { feel("done"); const page: SidePage = { id: `new-${++made.current}`, name: "" }; if ("id" in under) { all(under.id, (one) => ({ ...one, pages: [...(one.pages ?? []), page] })); setOpen(new Set(open).add(under.id)); } else setTree(tree.map((one) => (one.title === under.title ? { ...one, pages: [...one.pages, page] } : one))); setEdit(page.id); };
  const name_ = (page: SidePage, text: string) => { const next = { ...page, name: text.trim() || "Untitled" }; all(page.id, () => next); setEdit(undefined); onEdit?.(next); onChange(next); };
  const keys = (event: KeyboardEvent) => {
    const rows = [...list.current!.querySelectorAll<HTMLElement>("[data-page]")].filter((row) => !row.closest("[inert]")), at = rows.indexOf(document.activeElement as HTMLElement);
    if (at < 0) return;
    const id = rows[at].dataset.page!, step = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0;
    if (step) { event.preventDefault(); rows[at + step]?.focus(); }
    if (event.key === "ArrowRight" && !open.has(id) || event.key === "ArrowLeft" && open.has(id)) { event.preventDefault(); setOpen(flip(open, id)); }
    if (event.key === "F2") { event.preventDefault(); setEdit(id); }
  };
  const row = (page: SidePage, deep: number): ReactNode => { const on = open.has(page.id); return (
    <li key={page.id}>
      <div className="bora-pageside__row" data-here={page.id === value || undefined} style={{ "--deep": deep } as CSSProperties}>
        <button type="button" className="bora-pageside__icon" tabIndex={-1} aria-label={`${on ? "Close" : "Open"} ${page.name}`} aria-expanded={on} onClick={() => { feel("tick"); setOpen(flip(open, page.id)); }}><i>{page.icon ?? sheet}</i><svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true"><path d="m7 5 4 4-4 4" /></svg></button>
        {edit === page.id ? <input ref={field} aria-label="Name of the page" defaultValue={page.name} placeholder="Untitled" onBlur={(event) => name_(page, event.target.value)} onKeyDown={(event) => { event.stopPropagation(); if (event.key === "Enter" || event.key === "Escape") event.currentTarget.blur(); }} />
          : <button type="button" className="bora-pageside__name" data-page={page.id} aria-current={page.id === value ? "page" : undefined} onDoubleClick={() => setEdit(page.id)} onClick={() => { feel("tap"); onChange(page); }}>{page.name}</button>}
        <button type="button" className="bora-pageside__add" aria-label={`Add a page inside ${page.name}`} onClick={() => add(page)}>{PLUS}</button>
      </div>
      <div className="bora-pageside__fold" data-shut={!on || undefined} inert={!on}><div>{page.pages?.length ? <ul>{page.pages.map((one) => row(one, deep + 1))}</ul> : <p style={{ "--deep": deep + 1 } as CSSProperties}>No pages inside</p>}</div></div>
    </li>); };
  return (
    <SideFrame className={className ? `bora-pageside ${className}` : "bora-pageside"} label={name} side={<>
      <style href="bora-page-sidebar" precedence="default">
        {css}
      </style>
      <Top name={name} mark={mark} />
      {shortcuts.length > 0 && <div className="bora-pageside__quick">{shortcuts.map((one) => <button key={one.label} type="button" onClick={one.onPress}><i>{one.icon}</i><span>{one.label}</span>{one.count ? <em>{one.count}</em> : null}</button>)}</div>}
      <div ref={list} className="bora-pageside__list" onKeyDown={keys}>{tree.map((one) => <div key={one.title} className="bora-pageside__shelf"><div className="bora-pageside__title"><button type="button" aria-expanded={!shut.has(one.title)} onClick={() => setShut(flip(shut, one.title))}>{one.title}</button><button type="button" className="bora-pageside__add" aria-label={`Add a page to ${one.title}`} onClick={() => add(one)}>{PLUS}</button></div><div className="bora-pageside__fold" data-shut={shut.has(one.title) || undefined} inert={shut.has(one.title)}><div><ul>{one.pages.map((page) => row(page, 0))}</ul></div></div></div>)}</div>
      {foot.length > 0 && <div className="bora-pageside__quick bora-pageside__foot">{foot.map((one) => <button key={one.label} type="button" onClick={one.onPress}><i>{one.icon}</i><span>{one.label}</span></button>)}</div>}
    </>}>{children}</SideFrame>
  );
}

const PLUS = <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M8 3.5v9M3.5 8h9" /></svg>;
const css = `
.bora-pageside { --_page: #fff; --_word: #37352f; --_quiet: #73716b; --_mark: rgb(55 53 47 / 0.06); --_line: rgb(55 53 47 / 0.1); --_ease: cubic-bezier(0.22, 1, 0.36, 1); } :where(.dark, [data-theme="dark"]) .bora-pageside { --_page: #191919; --_word: #dcdad5; --_quiet: #a19f99; --_mark: rgb(255 252 244 / 0.07); --_line: rgb(255 252 244 / 0.09); }
.bora-pageside__top { display: flex; flex: none; align-items: center; gap: 8px; height: 46px; padding: 0 8px 0 14px; } .bora-pageside__top span { display: grid; flex: none; place-items: center; width: 22px; height: 22px; } .bora-pageside__top b { flex: 1; min-width: 0; overflow: hidden; font-weight: 560; text-overflow: ellipsis; white-space: nowrap; } .bora-pageside__top button { display: grid; place-items: center; width: 28px; height: 28px; padding: 0; border: 0; border-radius: 6px; background: none; color: var(--_quiet); cursor: pointer; opacity: 0; transition: opacity 200ms, background 160ms; } .bora-pageside aside:is(:hover, :focus-within) .bora-pageside__top button, .bora-pageside[data-narrow] .bora-pageside__top button { opacity: 1; } .bora-pageside__top button:hover { background: var(--_mark); }
.bora-pageside aside svg { fill: none; stroke: currentColor; stroke-width: 1.4; stroke-linecap: round; stroke-linejoin: round; } .bora-pageside__quick { display: grid; flex: none; gap: 1px; padding: 2px 8px 10px; } .bora-pageside__quick button { display: flex; align-items: center; gap: 8px; height: 30px; padding: 0 8px; border: 0; border-radius: 6px; background: none; color: var(--_quiet); font-weight: 500; text-align: left; cursor: pointer; transition: background 160ms; } .bora-pageside__quick button:hover { background: var(--_mark); } .bora-pageside__quick i { display: grid; place-items: center; width: 22px; } .bora-pageside__quick em { margin-left: auto; min-width: 18px; padding: 0 5px; border-radius: 5px; background: #d44c3a; color: #fff; font-size: 11px; line-height: 17px; font-style: normal; font-weight: 600; text-align: center; } .bora-pageside__foot { padding-top: 8px; border-top: 1px solid var(--_line); }
.bora-pageside__list { flex: 1; min-height: 0; padding: 4px 8px 20px; overflow: hidden auto; scrollbar-width: none; } .bora-pageside__list :is(ul, li) { margin: 0; padding: 0; border: 0; background: none; list-style: none; } .bora-pageside__shelf + .bora-pageside__shelf { margin-top: 16px; } .bora-pageside__title { display: flex; align-items: center; justify-content: space-between; height: 28px; padding-right: 4px; border-radius: 6px; } .bora-pageside__title > button:first-child { padding: 3px 8px; border: 0; border-radius: 5px; background: none; color: var(--_quiet); font-size: 12px; font-weight: 520; cursor: pointer; } .bora-pageside__title > button:first-child:hover { background: var(--_mark); }
.bora-pageside__row { display: flex; align-items: center; height: 30px; padding: 0 4px 0 calc(6px + var(--deep) * 14px); border-radius: 6px; color: var(--_quiet); font-weight: 500; transition: background 140ms; } .bora-pageside__row:hover { background: var(--_mark); } .bora-pageside__row[data-here] { background: var(--_mark); color: var(--_word); font-weight: 560; } .bora-pageside__icon { position: relative; display: grid; flex: none; place-items: center; width: 24px; height: 24px; padding: 0; border: 0; border-radius: 5px; background: none; color: inherit; cursor: pointer; } .bora-pageside__icon:hover { background: var(--_mark); } .bora-pageside__icon > * { grid-area: 1 / 1; display: grid; place-items: center; font-size: 15px; font-style: normal; transition: opacity 140ms, transform 300ms var(--_ease); } .bora-pageside__icon > svg { opacity: 0; } .bora-pageside__row:hover .bora-pageside__icon > i, .bora-pageside__row:focus-within .bora-pageside__icon > i { opacity: 0; } .bora-pageside__row:hover .bora-pageside__icon > svg, .bora-pageside__row:focus-within .bora-pageside__icon > svg { opacity: 1; } .bora-pageside__icon[aria-expanded="true"] > svg { transform: rotate(90deg); }
.bora-pageside__name { flex: 1; min-width: 0; height: 30px; padding: 0 4px; border: 0; border-radius: 5px; background: none; color: inherit; font-weight: inherit !important; text-align: left; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; cursor: pointer; } .bora-pageside__row input { flex: 1; min-width: 0; height: 24px; margin: 0 4px 0 0; padding: 0 5px; border: 0; border-radius: 5px; outline: 0; background: var(--_page); box-shadow: 0 0 0 1px var(--_line), 0 0 0 3px rgb(45 130 215 / 0.24); color: var(--_word); font: inherit; } .bora-pageside__add { display: grid; flex: none; place-items: center; width: 22px; height: 22px; padding: 0; border: 0; border-radius: 5px; background: none; color: var(--_quiet); cursor: pointer; opacity: 0; transition: opacity 140ms; } .bora-pageside__add:hover { background: var(--_mark); } :is(.bora-pageside__row, .bora-pageside__title):is(:hover, :focus-within) .bora-pageside__add { opacity: 1; } @media (hover: none) { .bora-pageside__add { opacity: 0.7; } }
.bora-pageside__fold { display: grid; grid-template-rows: 1fr; transition: grid-template-rows 300ms var(--_ease), visibility 300ms; } .bora-pageside__fold[data-shut] { grid-template-rows: 0fr; visibility: hidden; } .bora-pageside__fold > div { min-height: 0; overflow: hidden; } .bora-pageside__fold p { margin: 0; padding: 5px 0 5px calc(34px + var(--deep) * 14px); color: var(--_quiet); opacity: 0.8; }
@media (prefers-reduced-motion: reduce) { .bora-pageside * { transition-duration: 1ms !important; } }
`;
