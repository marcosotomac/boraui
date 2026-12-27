"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import { PersonMark } from "./person-mark";

export type TalkMessage = {
  id: string;
  /** Leave it out when it is yours. */
  from?: string;
  text: string;
  time: string;
  /** Up to four. They stay in a pile until someone comes near. */
  photos?: { src: string; alt: string }[];
};
export type TalkRoom = {
  id: string;
  name: string;
  /** Instead of the initials. */
  mark?: ReactNode;
  /** The names in a group. */
  people?: string[];
  online?: boolean;
  unread?: number;
  time: string;
  messages: TalkMessage[];
  /** Who is writing right now. */
  typing?: string;
};
export type TalkRoomsProps = {
  rooms: TalkRoom[];
  /** Reject to give the text back. */
  onSend: (room: string, text: string) => void | Promise<void>;
  /** Called when a room is opened, to clear its count. */
  onOpen?: (room: string) => void;
  onNew?: () => void;
  defaultRoom?: string;
  className?: string;
};

const useLayout = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** Talks between people. The message you send leaves from where you wrote it. */
export function TalkRooms({ rooms, onSend, onOpen, onNew, defaultRoom, className }: TalkRoomsProps) {
  const [at, setAt] = useState(defaultRoom ?? rooms[0]?.id);
  const [kind, setKind] = useState<"all" | "people" | "groups">("all");
  const [query, setQuery] = useState("");
  /** On narrow screens, whether the talk covers the list. */
  const [inside, setInside] = useState(false);
  const [text, setText] = useState("");
  const [failed, setFailed] = useState(false);
  const thread = useRef<HTMLDivElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const seen = useRef({ room: "", count: 0 });
  const room = rooms.find((item) => item.id === at) ?? rooms[0];
  const words = query.trim().toLowerCase();
  const shown = rooms.filter((item) => (kind === "all" || (kind === "groups") === Boolean(item.people)) && (!words || `${item.name} ${item.messages.map((message) => message.text).join(" ")}`.toLowerCase().includes(words)));
  const waiting = rooms.filter((item) => item.unread).length;

  // The thread follows new messages, and a room opens at its end
  useLayout(() => {
    const box = thread.current;
    if (!box || !room) return;
    const same = seen.current.room === room.id;
    if (same && seen.current.count === room.messages.length && !room.typing) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    box.scrollTo({ top: box.scrollHeight, behavior: same && !calm ? "smooth" : "auto" });
    seen.current = { room: room.id, count: room.messages.length };
  }, [room?.id, room?.messages.length, room?.typing]);

  function open(id: string) {
    setAt(id);
    setInside(true);
    setFailed(false);
    onOpen?.(id);
  }
  async function send(event: FormEvent) {
    event.preventDefault();
    const words = text.trim();
    if (!words) return;
    setText("");
    setFailed(false);
    try { await onSend(room.id, words); } catch { setText(words); setFailed(true); }
  }
  const face = (item: TalkRoom, size: number) => item.mark ?? (item.people
    ? <span className="bora-rooms__pair">{item.people.slice(0, 2).map((name) => <PersonMark key={name} name={name} size={Math.round(size * 0.68)} label={null} />)}</span>
    : <PersonMark name={item.name} size={size} label={null} />);
  if (!room) return null;

  return (
    <>
      <style href="bora-talk-rooms" precedence="default">
        {css}
      </style>
      <section className={className ? `bora-rooms ${className}` : "bora-rooms"} aria-label="Messages" data-inside={inside || undefined}>
        <div className="bora-rooms__side">
          <header><h3>Messages {waiting > 0 && <span aria-label={`${waiting} unread`}>{waiting}</span>}</h3>{onNew && <button type="button" onClick={onNew}>New</button>}</header>
          <input ref={search} type="search" aria-label="Search messages" placeholder="Search" value={query} onChange={(event) => setQuery(event.target.value)} />
          <div className="bora-rooms__kinds" role="group" aria-label="Show">
            {(["all", "people", "groups"] as const).map((item) => <button key={item} type="button" aria-pressed={kind === item} onClick={() => setKind(item)}>{item[0].toUpperCase() + item.slice(1)}</button>)}
          </div>
          <ul>
            {shown.map((item) => {
              const last = item.messages.at(-1);
              return (
                <li key={item.id}>
                  <button type="button" aria-current={item.id === room.id ? "true" : undefined} data-unread={item.unread || undefined} onClick={() => open(item.id)}>
                    <span className="bora-rooms__face" data-online={item.online || undefined}>{face(item, 40)}</span>
                    <span><strong>{item.name}</strong><small>{item.typing ? <em>{item.people ? `${item.typing.split(" ")[0]} is writing` : "Writing"}</em> : last && <>{!last.from ? "You: " : item.people ? `${last.from.split(" ")[0]}: ` : ""}{last.text}</>}</small></span>
                    <span><time>{item.time}</time>{Boolean(item.unread) && <b aria-label={`${item.unread} unread`}>{item.unread}</b>}</span>
                  </button>
                </li>
              );
            })}
            {!shown.length && <li className="bora-rooms__none">Nobody by that name, and nothing they said.</li>}
          </ul>
        </div>

        <div className="bora-rooms__talk">
          <header>
            <button type="button" aria-label="Back to messages" onClick={() => setInside(false)}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12 4.500C10.5 7 9 8.5 7 10c2 1.5 3.5 3 5 5.5" /></svg></button>
            <span className="bora-rooms__face">{face(room, 38)}</span>
            <div><strong>{room.name}</strong><small>{room.people ? room.people.map((name) => name.split(" ")[0]).join(", ") : room.online ? "Here now" : "Away"}</small></div>
          </header>
          <div key={room.id} ref={thread} className="bora-rooms__thread" role="log" aria-label={`Talk with ${room.name}`} tabIndex={0}>
            {room.messages.map((message, i) => {
              const joined = room.messages[i + 1]?.from === message.from && i < room.messages.length - 1;
              return (
                <article key={message.id} data-mine={!message.from || undefined} data-joined={joined || undefined}>
                  {message.photos && <Pile photos={message.photos} />}
                  {room.people && message.from && room.messages[i - 1]?.from !== message.from && <small>{message.from}</small>}
                  <p>{message.text}</p>
                  {!joined && <time>{message.time}</time>}
                </article>
              );
            })}
            {room.typing && <article className="bora-rooms__typing" role="status" aria-label={`${room.typing} is writing`}><p><i /><i /><i /></p></article>}
          </div>
          <form onSubmit={send}>
            {failed && <p role="alert">It wasn’t sent. Your text is still here.</p>}
            <input aria-label={`Write to ${room.name}`} placeholder={`Write to ${room.people ? room.name : room.name.split(" ")[0]}`} value={text} onChange={(event) => setText(event.target.value)} />
            <button type="submit" aria-label="Send" disabled={!text.trim()}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 15.500V5M5.5 9.300C7.3 8 8.7 6.6 10 4.700c1.3 1.9 2.7 3.3 4.5 4.6" /></svg></button>
          </form>
        </div>
      </section>
    </>
  );
}

/** Prints in a pile. They open like a hand of cards, and the one you press comes to the front. */
function Pile({ photos }: { photos: { src: string; alt: string }[] }) {
  const [front, setFront] = useState(photos.length - 1);
  const middle = (photos.length - 1) / 2;
  return (
    <div className="bora-rooms__pile">
      {photos.map((photo, i) => (
        <button key={photo.src} type="button" aria-label={photo.alt} aria-pressed={front === i} onClick={() => setFront(i)} style={{ "--from": i - middle, zIndex: front === i ? 9 : 5 - Math.abs(front - i) } as CSSProperties}>
          <img src={photo.src} alt="" draggable={false} />
        </button>
      ))}
    </div>
  );
}

const css = `
.bora-rooms {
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
:where(.dark, [data-theme="dark"]) .bora-rooms {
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
.bora-rooms { container: bora-rooms / inline-size; display: grid; grid-template-columns: minmax(230px, 300px) minmax(0, 1fr); box-sizing: border-box; width: 100%; height: 620px; overflow: hidden; border-radius: 32px 32px 32px 12px; background: var(--_surface); color: var(--_ink); box-shadow: var(--_shadow); font-size: 14px; line-height: 1.45; }
.bora-rooms :is(h3, p, ul) { margin: 0; padding: 0; }
.bora-rooms :is(button, input) { border: 0; color: inherit; font: inherit; }
.bora-rooms button { background: none; cursor: pointer; }
.bora-rooms :is(button, input, [role="log"]):focus-visible { outline: 2px solid var(--_focus); outline-offset: -2px; }
.bora-rooms button > svg { width: 20px; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
.bora-rooms__side { display: flex; flex-direction: column; min-width: 0; min-height: 0; border-inline-end: 1px solid var(--_edge); }
.bora-rooms__side > header { display: flex; align-items: center; justify-content: space-between; padding: 20px 14px 10px 22px; }
.bora-rooms h3 { font-size: 22px; font-weight: 500; letter-spacing: -0.04em; }
.bora-rooms h3 span { margin-inline-start: 3px; color: var(--_muted); font-weight: 400; }
.bora-rooms__side header button { padding: 7px 13px; border-radius: 13px; font-weight: 500; transition: background-color 300ms; }
.bora-rooms__side header button:hover { background: var(--_subtle); }
.bora-rooms__side > input { height: 40px; margin: 0 14px; padding: 0 15px; border-radius: 15px; background: var(--_subtle); font-size: 14px; }
.bora-rooms input::placeholder { color: var(--_muted); opacity: 1; }
.bora-rooms__kinds { display: flex; gap: 2px; padding: 10px 14px 6px; }
.bora-rooms__kinds button { padding: 5px 11px; border-radius: 12px; color: var(--_muted); transition: background-color 320ms, color 320ms; }
.bora-rooms__kinds [aria-pressed="true"] { background: var(--_subtle); color: var(--_ink); font-weight: 500; }
.bora-rooms ul { flex: 1; overflow-y: auto; padding: 0 8px 10px; list-style: none; scrollbar-width: none; }
.bora-rooms li button { display: grid; grid-template-columns: 42px minmax(0, 1fr) auto; align-items: center; gap: 11px; width: 100%; padding: 9px 11px; border-radius: 19px 19px 19px 8px; text-align: start; transition: background-color 300ms; }
.bora-rooms li button:hover { background: color-mix(in srgb, var(--_ink) 3.5%, transparent); }
.bora-rooms li button[aria-current] { background: var(--_subtle); }
.bora-rooms__face { position: relative; display: grid; place-items: center; flex: none; min-width: 40px; }
.bora-rooms__face[data-online]::after { content: ""; position: absolute; right: -2px; bottom: -1px; width: 9px; height: 9px; border: 2px solid var(--_surface); border-radius: 50%; background: #3f8a5f; }
.bora-rooms__pair { position: relative; display: block; width: 40px; height: 40px; }
.bora-rooms__pair > * { position: absolute; top: 0; left: 0; }
.bora-rooms__pair > :last-child { top: auto; right: 0; bottom: 0; left: auto; box-shadow: 0 0 0 2px var(--_surface); border-radius: 9px; }
.bora-rooms li button > span:nth-child(2) { display: grid; min-width: 0; }
.bora-rooms strong { overflow: hidden; font-weight: 500; text-overflow: ellipsis; white-space: nowrap; }
.bora-rooms small { overflow: hidden; color: var(--_muted); font-size: 13px; text-overflow: ellipsis; white-space: nowrap; }
.bora-rooms small em { color: #2f7a54; font-style: normal; }
.dark .bora-rooms small em { color: #74c598; }
.bora-rooms [data-unread] small { color: var(--_ink); }
.bora-rooms li button > span:last-child { display: grid; justify-items: end; align-self: start; gap: 4px; padding-top: 1px; }
.bora-rooms time { color: var(--_muted); font-size: 12px; font-variant-numeric: tabular-nums; }
.bora-rooms li b { display: grid; place-items: center; min-width: 19px; height: 19px; padding: 0 5px; box-sizing: border-box; border-radius: 8px 8px 8px 3px; background: #262624; color: #fff; font-size: 12px; font-weight: 500; animation: bora-rooms-in 480ms var(--_ease); }
.bora-rooms__none { padding: 18px 14px; color: var(--_muted); }
.bora-rooms__talk { display: flex; flex-direction: column; min-width: 0; min-height: 0; }
.bora-rooms__talk > header { display: flex; align-items: center; gap: 12px; padding: 15px 22px; border-bottom: 1px solid var(--_edge); }
.bora-rooms__talk > header > button { display: none; width: 34px; height: 34px; padding: 0; margin-inline-start: -8px; }
.bora-rooms__talk > header > div { display: grid; min-width: 0; }
.bora-rooms__thread { flex: 1; display: flex; flex-direction: column; min-height: 0; overflow-y: auto; overflow-x: hidden; padding: 22px 24px 10px; animation: bora-rooms-in 460ms var(--_ease); scrollbar-width: thin; scrollbar-color: color-mix(in srgb, var(--_ink) 14%, transparent) transparent; }
.bora-rooms__thread > :first-child { margin-top: auto; }
.bora-rooms article { display: grid; flex: none; justify-items: start; max-width: 78%; margin-bottom: 15px; animation: bora-rooms-theirs 620ms var(--_ease); transform-origin: 0 100%; }
.bora-rooms article[data-joined] { margin-bottom: 4px; }
.bora-rooms article[data-mine] { justify-items: end; align-self: end; animation-name: bora-rooms-mine; transform-origin: 100% 100%; }
.bora-rooms article > p { padding: 9px 15px; border-radius: 19px 19px 19px 6px; background: var(--_subtle); text-wrap: pretty; overflow-wrap: anywhere; }
.bora-rooms article[data-mine] > p { border-radius: 19px 19px 6px 19px; background: #262624; color: #fff; }
.dark .bora-rooms article[data-mine] > p { background: #454542; }
.bora-rooms article > small { margin: 0 0 4px 4px; }
.bora-rooms article > time { margin: 5px 5px 0; }
.bora-rooms__typing p { display: flex; align-items: center; gap: 4px; height: 21px; }
.bora-rooms__typing i { width: 6px; height: 6px; border-radius: 50%; background: var(--_muted); animation: bora-rooms-dot 1.200s infinite ease-in-out; }
.bora-rooms__typing i:nth-child(2) { animation-delay: 140ms; }
.bora-rooms__typing i:nth-child(3) { animation-delay: 280ms; }
.bora-rooms__pile { position: relative; z-index: 1; width: 236px; max-width: 100%; height: 164px; margin: 6px 0 -12px; }
.bora-rooms__pile button { position: absolute; top: 12px; left: calc(50% - 54px); width: 108px; height: 138px; padding: 5px; border-radius: 17px 17px 17px 6px; background: #fbfaf6; box-shadow: 0 1px 2px rgb(8 20 32 / 0.2), 0 12px 22px -12px rgb(8 20 32 / 0.6); transform: translateX(calc(var(--from) * 38px)) translateY(calc(var(--from) * var(--from) * 5px)) rotate(calc(var(--from) * 7deg)); transform-origin: 50% 120%; transition: transform 680ms var(--_ease); }
.bora-rooms__pile:is(:hover, :focus-within) button { transform: translateX(calc(var(--from) * 63px)) translateY(calc(var(--from) * var(--from) * 7px)) rotate(calc(var(--from) * 10deg)); }
.bora-rooms__pile:is(:hover, :focus-within) button:hover { transform: translateX(calc(var(--from) * 63px)) translateY(-11px) rotate(calc(var(--from) * 4deg)) scale(1.05); }
.bora-rooms__pile img { display: block; width: 100%; height: 100%; border-radius: 12px 12px 12px 3px; object-fit: cover; }
.bora-rooms form { position: relative; padding: 8px 16px 16px; }
.bora-rooms form > p { padding: 0 6px 7px; color: var(--_danger); font-size: 13px; }
.bora-rooms form input { box-sizing: border-box; width: 100%; height: 50px; padding: 0 58px 0 20px; border-radius: 21px 21px 21px 8px; background: var(--_subtle); font-size: 15px; }
.bora-rooms form button { position: absolute; right: 22px; bottom: 22px; display: grid; place-items: center; width: 38px; height: 38px; padding: 0; border-radius: 15px 15px 15px 6px; background: #262624; color: #fff; transition: opacity 320ms, scale 460ms var(--_ease); }
.bora-rooms form button:disabled { opacity: 0.35; scale: 0.9; cursor: default; }
.bora-rooms form button:active { scale: 0.9; }
@keyframes bora-rooms-in { from { opacity: 0; } }
@keyframes bora-rooms-mine { from { opacity: 0; transform: translateY(46px) scale(1.06); } }
@keyframes bora-rooms-theirs { from { opacity: 0; transform: translateY(12px) scale(0.96); } }
@keyframes bora-rooms-dot { 0%, 60%, 100% { transform: none; opacity: 0.45; } 30% { transform: translateY(-4px); opacity: 1; } }
@media (max-width: 700px) {
  .bora-rooms { position: relative; display: block; border-radius: 26px; }
  .bora-rooms > div { position: absolute; inset: 0; background: var(--_surface); transition: transform 520ms var(--_ease), visibility 520ms; }
  .bora-rooms__side { border: 0; }
  .bora-rooms__talk { visibility: hidden; transform: translateX(100%); }
  .bora-rooms[data-inside] .bora-rooms__talk { visibility: visible; transform: none; }
  .bora-rooms[data-inside] .bora-rooms__side { visibility: hidden; transform: translateX(-24%); }
  .bora-rooms__talk > header > button { display: grid; place-items: center; }
  .bora-rooms__thread { padding-inline: 16px; }
}
@media (prefers-reduced-motion: reduce) { .bora-rooms, .bora-rooms * { animation: none !important; transition: none !important; } }
`;
