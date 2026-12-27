"use client";

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { PersonMark } from "./person-mark";

export type InboxMail = {
  id: string;
  from: string;
  address: string;
  /** A company logo instead of the initials. */
  logo?: ReactNode;
  subject: string;
  time: string;
  /** Paragraphs. */
  body: string[];
  /** The id of a label. */
  label?: string;
  unread?: boolean;
  starred?: boolean;
  files?: { name: string; size: string }[];
};

export type InboxPanesProps = {
  mails: InboxMail[];
  /** Colored flags people sort their mail with. */
  labels?: { id: string; name: string; color: string }[];
  /** Takes a message out of the list. Offer a way back. */
  onArchive: (id: string) => void;
  onStar: (id: string, starred: boolean) => void;
  /** Called when a message is opened for the first time. */
  onRead?: (id: string) => void;
  /** Reject to keep the text. */
  onReply: (id: string, text: string) => void | Promise<void>;
  className?: string;
};

const icons = { archive: "M2.5 3.500h11v3h-11zM3.5 6.500v6h9v-6M6.5 9h3", star: "m8 2.6 1.6 3.5 3.8.4-2.8 2.6.8 3.800L8 11l-3.4 1.9.8-3.8-2.8-2.6 3.8-.4Z", back: "M9.5 4 5.5 8l4 4", file: "M4 2.500h5l3 3v8H4zM9 2.500v3h3" };
const Icon = ({ name }: { name: keyof typeof icons }) => <svg viewBox="0 0 16 16" aria-hidden="true"><path d={icons[name]} /></svg>;

/** A mailbox in three panes that the keyboard can run through: open, star, archive, answer. */
export function InboxPanes({ mails, labels = [], onArchive, onStar, onRead, onReply, className }: InboxPanesProps) {
  const [openId, setOpenId] = useState(mails[0]?.id);
  const [reading, setReading] = useState(false);
  const [view, setView] = useState("all");
  const [query, setQuery] = useState("");
  const [leaving, setLeaving] = useState<string[]>([]);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [state, setState] = useState<{ id: string; now: "sending" | "sent" | "failed" }>();
  const root = useRef<HTMLElement>(null);
  const light = useRef<HTMLSpanElement>(null);
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());
  useEffect(() => { const all = timers.current; return () => all.forEach(clearTimeout); }, []);

  const words = query.trim().toLowerCase();
  const shown = mails.filter((mail) => (view === "all" || (view === "unread" ? mail.unread : view === "starred" ? mail.starred : mail.label === view)) && (!words || `${mail.from} ${mail.subject} ${mail.body.join(" ")}`.toLowerCase().includes(words)));
  const mail = mails.find((item) => item.id === openId);
  const flag = (id?: string) => labels.find((label) => label.id === id);

  function open(id: string, focus = false) {
    setOpenId(id);
    setReading(true);
    const next = mails.find((item) => item.id === id);
    if (next?.unread) onRead?.(id);
    if (focus) root.current?.querySelector<HTMLElement>(`[data-mail="${CSS.escape(id)}"]`)?.focus();
  }
  function archive(id: string) {
    if (leaving.includes(id)) return;
    const at = shown.findIndex((item) => item.id === id), next = shown[at + 1] ?? shown[at - 1];
    setLeaving((now) => [...now, id]);
    if (openId === id) { setOpenId(next?.id); setReading(false); if (root.current?.contains(document.activeElement) && next) root.current.querySelector<HTMLElement>(`[data-mail="${CSS.escape(next.id)}"]`)?.focus(); }
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = setTimeout(() => { timers.current.delete(timer); setLeaving((now) => now.filter((item) => item !== id)); onArchive(id); }, calm ? 0 : 420);
    timers.current.add(timer);
  }
  function keys(event: KeyboardEvent) {
    if (/^(INPUT|TEXTAREA)$/.test((event.target as HTMLElement).tagName) || event.metaKey || event.ctrlKey || event.altKey) return;
    const at = shown.findIndex((item) => item.id === openId);
    const by = { j: 1, ArrowDown: 1, k: -1, ArrowUp: -1 }[event.key];
    if (by) { const next = shown[Math.min(shown.length - 1, Math.max(0, at + by))]; if (next) { event.preventDefault(); open(next.id, true); } }
    else if (event.key === "e" && mail) archive(mail.id);
    else if (event.key === "s" && mail) onStar(mail.id, !mail.starred);
    else if (event.key === "r" && mail) { event.preventDefault(); root.current?.querySelector("textarea")?.focus(); }
    else if (event.key === "/") { event.preventDefault(); root.current?.querySelector<HTMLInputElement>("input[type=search]")?.focus(); }
  }
  async function reply(event: FormEvent) {
    event.preventDefault();
    const text = mail && drafts[mail.id]?.trim();
    if (!text || state?.now === "sending") return;
    setState({ id: mail.id, now: "sending" });
    try { await onReply(mail.id, text); setDrafts((all) => ({ ...all, [mail.id]: "" })); setState({ id: mail.id, now: "sent" }); } catch { setState({ id: mail.id, now: "failed" }); }
  }
  const views = [{ id: "all", name: "Inbox", count: mails.filter((item) => item.unread).length }, { id: "unread", name: "Unread", count: 0 }, { id: "starred", name: "Starred", count: 0 }];
  const now = state && state.id === mail?.id ? state.now : undefined;

  return (
    <>
      <style href="bora-inbox-panes" precedence="default">
        {css}
      </style>
      <section ref={root} className={className ? `bora-mailbox ${className}` : "bora-mailbox"} aria-label="Mail" data-reading={reading || undefined} onKeyDown={keys}>
        <nav aria-label="Mailboxes">
          {views.map((item) => <button key={item.id} type="button" aria-pressed={view === item.id} onClick={() => setView(item.id)}>{item.name}{item.count > 0 && <small>{item.count}</small>}</button>)}
          {labels.length > 0 && <hr />}
          {labels.map((label) => <button key={label.id} type="button" aria-pressed={view === label.id} onClick={() => setView(label.id)}><i style={{ background: label.color }} />{label.name}</button>)}
        </nav>
        <div className="bora-mailbox__list">
          <input type="search" aria-label="Search mail" placeholder="Search mail" value={query} onChange={(event) => setQuery(event.target.value)} />
          <div className="bora-mailbox__rows" onPointerLeave={() => { if (light.current) light.current.style.opacity = "0"; }} onPointerMove={(event) => {
            const row = (event.target as HTMLElement).closest<HTMLElement>("article"), el = light.current;
            if (!row || !el) return;
            el.style.opacity = "1"; el.style.transform = `translateY(${row.offsetTop}px)`; el.style.height = `${row.offsetHeight}px`;
          }}>
            <span ref={light} className="bora-mailbox__light" aria-hidden="true" />
            {shown.map((item) => (
              <article key={item.id} data-leaving={leaving.includes(item.id) || undefined} data-unread={item.unread || undefined} data-open={item.id === openId || undefined}><div>
                <button type="button" data-mail={item.id} aria-current={item.id === openId || undefined} onClick={() => open(item.id)}>
                  {item.logo ? <span className="bora-mailbox__logo" aria-hidden="true">{item.logo}</span> : <PersonMark name={item.from} size={34} label={null} />}
                  <span className="bora-mailbox__text"><span><strong>{item.from}</strong><time>{item.time}</time></span><b>{item.unread && <em>Unread. </em>}{item.subject}</b><small>{item.body[0]}</small></span>
                </button>
                <span className="bora-mailbox__quick">
                  <button type="button" aria-label={`${item.starred ? "Remove the star from" : "Star"} ${item.subject}`} aria-pressed={item.starred ?? false} onClick={() => onStar(item.id, !item.starred)}><Icon name="star" /></button>
                  <button type="button" aria-label={`Archive ${item.subject}`} onClick={() => archive(item.id)}><Icon name="archive" /></button>
                </span>
              </div></article>
            ))}
            {!shown.length && <p className="bora-mailbox__none">{mails.length ? "Nothing here." : "All done. Go outside."}</p>}
          </div>
        </div>
        <div className="bora-mailbox__mail">
          {mail ? (
            <>
              <div className="bora-mailbox__bar">
                <button type="button" className="bora-mailbox__back" aria-label="Back to the list" onClick={() => setReading(false)}><Icon name="back" /></button>
                <button type="button" aria-label="Archive" title="Archive, E" onClick={() => archive(mail.id)}><Icon name="archive" /></button>
                <button type="button" aria-label="Star" title="Star, S" aria-pressed={mail.starred ?? false} onClick={() => onStar(mail.id, !mail.starred)}><Icon name="star" /></button>
                <span>{shown.findIndex((item) => item.id === mail.id) + 1 || 1} of {shown.length || 1}</span>
              </div>
              <div key={mail.id} className="bora-mailbox__body" tabIndex={0} role="group" aria-label={mail.subject}>
                <h3>{mail.subject}</h3>
                {flag(mail.label) && <p className="bora-mailbox__flag"><i style={{ background: flag(mail.label)!.color }} />{flag(mail.label)!.name}</p>}
                <div className="bora-mailbox__from">{mail.logo ? <span className="bora-mailbox__logo" aria-hidden="true">{mail.logo}</span> : <PersonMark name={mail.from} size={38} label={null} />}<div><strong>{mail.from}</strong><small>{mail.address}</small></div><time>{mail.time}</time></div>
                {mail.body.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                {mail.files?.map((file) => <div key={file.name} className="bora-mailbox__file"><Icon name="file" /><strong>{file.name}</strong><small>{file.size}</small></div>)}
              </div>
              <form onSubmit={reply}>
                <textarea rows={2} aria-label={`Reply to ${mail.from}`} placeholder={`Reply to ${mail.from.split(" ")[0]}`} value={drafts[mail.id] ?? ""} onChange={(event) => { setState(undefined); setDrafts((all) => ({ ...all, [mail.id]: event.target.value })); }} onKeyDown={(event) => { if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) void reply(event); }} />
                <div><span role={now === "failed" ? "alert" : "status"}>{now === "sent" ? "Sent" : now === "failed" ? "It wasn’t sent. Your text is still here." : ""}</span><button type="submit" disabled={!drafts[mail.id]?.trim() || now === "sending"}>{now === "sending" ? "Sending" : "Send"}</button></div>
              </form>
            </>
          ) : <p className="bora-mailbox__none">Choose a message to read it.</p>}
        </div>
      </section>
    </>
  );
}

const css = `
.bora-mailbox {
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
:where(.dark, [data-theme="dark"]) .bora-mailbox {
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
.bora-mailbox { box-sizing: border-box; display: grid; grid-template-columns: 148px minmax(0, 300px) minmax(0, 1fr); width: 100%; height: 560px; overflow: hidden; border-radius: 26px; background: var(--_surface); color: var(--_ink); box-shadow: var(--_shadow); font-size: 14px; line-height: 1.45; }
.bora-mailbox :is(h3, p) { margin: 0; }
.bora-mailbox button { font: inherit; color: inherit; cursor: pointer; }
.bora-mailbox svg:not([viewBox="0 0 64 64"]) { flex: none; }
.bora-mailbox :is(button, .bora-mailbox__file) > svg[viewBox="0 0 16 16"] { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 1.4; stroke-linecap: round; stroke-linejoin: round; }
.bora-mailbox small, .bora-mailbox time { color: var(--_muted); font-size: 12.500px; }
.bora-mailbox strong { font-weight: 550; }
.bora-mailbox nav { display: flex; flex-direction: column; gap: 1px; padding: 16px 10px; }
.bora-mailbox nav button { display: flex; align-items: center; gap: 9px; height: 36px; padding: 0 11px; border: 0; border-radius: 12px; background: none; color: var(--_muted); text-align: start; transition: background-color 260ms, color 260ms; }
.bora-mailbox nav button:hover { color: var(--_ink); }
.bora-mailbox nav button[aria-pressed="true"] { background: var(--_subtle); color: var(--_ink); }
.bora-mailbox nav small { margin-inline-start: auto; font-variant-numeric: tabular-nums; }
.bora-mailbox nav hr { width: calc(100% - 22px); margin: 9px 11px; border: 0; border-top: 1px solid var(--_edge); }
.bora-mailbox i { flex: none; width: 9px; height: 9px; border-radius: 4px 1.500px 4px 1.500px; }
.bora-mailbox__list { display: flex; flex-direction: column; min-width: 0; min-height: 0; border-inline: 1px solid var(--_edge); }
.bora-mailbox__list > input { box-sizing: border-box; height: 38px; margin: 14px 12px 8px; padding: 0 14px; border: 0; border-radius: 14px; background: var(--_subtle); color: inherit; font: inherit; }
.bora-mailbox input::placeholder, .bora-mailbox textarea::placeholder { color: var(--_muted); opacity: 1; }
.bora-mailbox__rows { position: relative; isolation: isolate; flex: 1; min-height: 0; padding: 0 6px 10px; overflow-y: auto; scrollbar-width: thin; scrollbar-color: var(--_edge) transparent; }
.bora-mailbox__light { position: absolute; top: 0; left: 6px; right: 6px; z-index: -1; border-radius: 16px; background: var(--_subtle); opacity: 0; transition: transform 320ms var(--_ease), height 320ms var(--_ease), opacity 240ms; }
.bora-mailbox article { position: relative; display: grid; grid-template-rows: 1fr; border-radius: 16px; transition: grid-template-rows 420ms var(--_ease), opacity 260ms, transform 420ms var(--_ease), background-color 320ms; }
.bora-mailbox article[data-open] { background: color-mix(in srgb, #3a3a37 11%, transparent); }
.bora-mailbox article[data-leaving] { grid-template-rows: 0fr; opacity: 0; transform: translateX(46px); }
.bora-mailbox article > div { min-height: 0; overflow: hidden; }
.bora-mailbox [data-mail] { display: flex; gap: 12px; width: 100%; padding: 11px 12px; border: 0; background: none; text-align: start; }
.bora-mailbox__logo { display: grid; flex: none; place-items: center; width: 34px; height: 34px; border-radius: 12px 4px 12px 4px; background: var(--_subtle); }
.bora-mailbox__text { display: grid; flex: 1; min-width: 0; }
.bora-mailbox__text > span { display: flex; justify-content: space-between; gap: 8px; }
.bora-mailbox__text :is(b, small, strong) { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bora-mailbox__text b { font-weight: 400; }
.bora-mailbox__text strong { font-weight: 450; }
.bora-mailbox__text em { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.bora-mailbox [data-unread] :is(strong, b) { font-weight: 600; }
.bora-mailbox [data-unread]::before { content: ""; position: absolute; top: 16px; left: 3px; width: 6px; height: 6px; border-radius: 3px 1px 3px 1px; background: #c4822a; }
.bora-mailbox__quick { position: absolute; top: 7px; right: 8px; display: flex; padding: 2px; border-radius: 11px; background: var(--_surface); box-shadow: 0 0 0 1px var(--_edge), 0 4px 12px -6px rgb(0 0 0 / 0.3); opacity: 0; translate: 6px 0; pointer-events: none; transition: opacity 220ms, translate 380ms var(--_ease); }
.bora-mailbox article:is(:hover, :focus-within:has(.bora-mailbox__quick :focus-visible)) .bora-mailbox__quick { opacity: 1; translate: 0; pointer-events: auto; }
.bora-mailbox :is(.bora-mailbox__quick, .bora-mailbox__bar) button { display: grid; place-items: center; width: 32px; height: 32px; padding: 0; border: 0; border-radius: 10px; background: none; transition: background-color 220ms; }
.bora-mailbox__quick button { width: 28px !important; height: 28px !important; }
.bora-mailbox :is(.bora-mailbox__quick, .bora-mailbox__bar) button:hover { background: var(--_subtle); }
.bora-mailbox [aria-label][aria-pressed="true"] > svg { fill: #d9973a !important; stroke: #b47420 !important; }
.bora-mailbox__mail { display: flex; flex-direction: column; min-width: 0; min-height: 0; }
.bora-mailbox__bar { display: flex; align-items: center; gap: 4px; height: 56px; padding: 0 18px; }
.bora-mailbox__bar span { margin-inline-start: auto; color: var(--_muted); font-size: 13px; font-variant-numeric: tabular-nums; }
.bora-mailbox .bora-mailbox__back { display: none; }
.bora-mailbox__body { flex: 1; min-height: 0; padding: 4px 26px 20px; overflow-y: auto; scrollbar-width: thin; scrollbar-color: var(--_edge) transparent; animation: bora-mailbox-in 480ms var(--_ease); }
.bora-mailbox h3 { font-size: 21px; font-weight: 550; line-height: 1.2; letter-spacing: -0.03em; text-wrap: balance; }
.bora-mailbox__flag { display: flex; align-items: center; gap: 7px; margin-top: 7px !important; color: var(--_muted); font-size: 13px; }
.bora-mailbox__from { display: flex; align-items: center; gap: 12px; margin: 20px 0 16px; }
.bora-mailbox__from > div { display: grid; flex: 1; min-width: 0; }
.bora-mailbox__from small { overflow: hidden; text-overflow: ellipsis; }
.bora-mailbox__body > p:not(.bora-mailbox__flag) { max-width: 60ch; margin-top: 11px; line-height: 1.6; }
.bora-mailbox__file { display: flex; align-items: center; gap: 10px; width: fit-content; max-width: 100%; margin-top: 18px; padding: 11px 16px 11px 13px; border-radius: 16px 6px 16px 6px; background: var(--_subtle); }
.bora-mailbox form { margin: 0 14px 14px; padding: 13px 10px 10px 16px; border-radius: 20px; background: var(--_subtle); }
.bora-mailbox textarea { display: block; box-sizing: border-box; width: 100%; padding: 0; border: 0; background: none; color: inherit; font: inherit; line-height: 1.5; resize: none; }
.bora-mailbox textarea:focus { outline: 0; }
.bora-mailbox form:has(textarea:focus-visible) { box-shadow: inset 0 0 0 1.500px var(--_line); }
.bora-mailbox form > div { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.bora-mailbox form [role="alert"] { color: var(--_danger); font-size: 13px; }
.bora-mailbox form [role="status"] { color: var(--_success); font-size: 13px; }
.bora-mailbox form button { height: 34px; padding: 0 16px; border: 0; border-radius: 13px; background: var(--_primary); color: var(--_on-primary); font-weight: 500; transition: opacity 260ms; }
.bora-mailbox form button:disabled { opacity: 0.4; cursor: default; }
.bora-mailbox__none { margin: auto !important; padding: 40px 20px; color: var(--_muted); text-align: center; }
.bora-mailbox :is(button, input, .bora-mailbox__body):focus-visible { outline: 2px solid var(--_focus); outline-offset: -2px; }
@keyframes bora-mailbox-in { from { opacity: 0; transform: translateY(8px); } }
@media (max-width: 860px) { .bora-mailbox { grid-template-columns: minmax(0, 260px) minmax(0, 1fr); } .bora-mailbox nav { grid-column: 1 / -1; flex-direction: row; align-items: center; padding: 8px 10px; border-bottom: 1px solid var(--_edge); overflow-x: auto; scrollbar-width: none; } .bora-mailbox nav button { flex: none; } .bora-mailbox nav hr { display: none; } .bora-mailbox { grid-template-rows: auto minmax(0, 1fr); } }
@media (max-width: 600px) {
  .bora-mailbox { grid-template-columns: minmax(0, 1fr); }
  .bora-mailbox > :is(.bora-mailbox__list, .bora-mailbox__mail) { grid-row: 2; grid-column: 1; border: 0; }
  .bora-mailbox > .bora-mailbox__mail, .bora-mailbox[data-reading] > .bora-mailbox__list { visibility: hidden; opacity: 0; }
  .bora-mailbox[data-reading] > .bora-mailbox__mail { visibility: visible; opacity: 1; }
  .bora-mailbox .bora-mailbox__back { display: grid; }
}
@media (prefers-reduced-motion: reduce) { .bora-mailbox * { animation: none !important; transition: none !important; } }
`;
