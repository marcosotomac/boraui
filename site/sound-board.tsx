"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { AgentIcon } from "../registry/boraui/agent-icon";
import { Switch } from "../registry/boraui/switch";
import { muteSounds, playSound, renderSound, soundInfo, soundNames, soundsMuted, type SoundName } from "../registry/boraui/ui-sound";
import { CopyCommand } from "./copy-command";
import { wav } from "./wav";

const all = soundNames.map((name) => ({ name, title: name[0].toUpperCase() + name.slice(1).replace("-", " "), ...soundInfo(name) })).sort((a, b) => b.long - a.long);
const families = [...new Set(soundNames.map((name) => soundInfo(name).family))];
type Sound = (typeof all)[number];

export function SoundBoard() {
  const [query, search] = useState("");
  const [family, pick] = useState("");
  const [passing, setPassing] = useState(false);
  const [on, setOn] = useState(true);
  useEffect(() => setOn(!soundsMuted()), []);
  const words = query.trim().toLowerCase().split(/\s+/);
  const matches = all.filter((sound) => (!family || sound.family === family) && words.every((word) => `${sound.title} ${sound.use} ${sound.family}`.toLowerCase().includes(word)));

  function choose(next: string) {
    void playSound("notch", { volume: 0.4 });
    pick(next);
  }
  return (
    <>
      <Typewriter />
      <div className="sound-tools">
        <label className="catalog-search"><AgentIcon name="retrieve" /><input type="search" aria-label="Search sounds" placeholder="Search: send, wood, error" value={query} onChange={(event) => search(event.target.value)} /></label>
        <Switch label="Sounds" checked={on} onChange={(event) => { muteSounds(!event.target.checked); setOn(event.target.checked); void playSound("switch-on"); }} />
        <Switch label="Play as I pass" checked={passing} onChange={(event) => { void playSound(event.target.checked ? "switch-on" : "switch-off"); setPassing(event.target.checked); }} />
      </div>
      <div className="catalog-tools">
        <div role="group" aria-label="Filter by family">
          <button type="button" aria-pressed={!family} onClick={() => choose("")}>All</button>
          {families.map((name) => <button key={name} type="button" aria-pressed={family === name} onClick={() => choose(name)}>{name}</button>)}
        </div>
        <span role="status">{matches.length} {matches.length === 1 ? "sound" : "sounds"}</span>
      </div>
      {matches.length
        ? families.map((name) => {
          const bars = matches.filter((sound) => sound.family === name);
          return bars.length > 0 && (
            <section key={name} className="marimba" data-family={name} style={{ "--bars": bars.length } as CSSProperties}>
              <h2>{name}</h2>
              <div>{bars.map((sound, i) => <SoundBar key={sound.name} sound={sound} passing={passing} short={bars.length > 1 ? i / (bars.length - 1) : 0} />)}</div>
            </section>
          );
        })
        : <div className="catalog-empty"><p>No sound like that yet.</p><button type="button" onClick={() => { search(""); pick(""); }}>See them all</button></div>}
    </>
  );
}

const BARS = 26;
/** One bar of the instrument. The long ones ring for longer. */
function SoundBar({ sound, passing, short }: { sound: Sound; passing: boolean; short: number }) {
  const card = useRef<HTMLElement>(null);
  const wave = useRef<HTMLSpanElement>(null);
  const [heights, setHeights] = useState<number[]>([]);

  useEffect(() => {
    let alive = true;
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      watch.disconnect();
      void renderSound(sound.name).then((buffer) => {
        if (!alive) return;
        const data = buffer.getChannelData(0), part = Math.floor(data.length / BARS);
        setHeights(Array.from({ length: BARS }, (_, i) => {
          let top = 0;
          for (let at = i * part; at < (i + 1) * part; at += 3) top = Math.max(top, Math.abs(data[at]));
          return Math.max(0.035, top ** 0.7);
        }));
      });
    }, { rootMargin: "300px" });
    watch.observe(card.current!);
    return () => { alive = false; watch.disconnect(); };
  }, [sound.name]);

  async function play() {
    const lasts = await playSound(sound.name);
    if (lasts && !matchMedia("(prefers-reduced-motion: reduce)").matches) card.current?.animate([{ transform: "none" }, { transform: "translateY(5px) rotate(-0.5deg)", offset: 0.12 }, { transform: "translateY(-2.5px) rotate(0.35deg)", offset: 0.36 }, { transform: "translateY(1px) rotate(-0.12deg)", offset: 0.62 }, { transform: "none" }], { duration: 620, easing: "ease-out" });
    if (!lasts || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    wave.current?.childNodes.forEach((bar, i) => (bar as HTMLElement).animate(
      [{ scale: "1 1", opacity: 0.55 }, { scale: "1 1.8", opacity: 1, offset: 0.22 }, { scale: "1 1", opacity: 0.55 }],
      { duration: 460, delay: (i / BARS) * lasts * 1000, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    ));
  }
  async function save() {
    const link = document.createElement("a"), url = URL.createObjectURL(wav(await renderSound(sound.name)));
    link.href = url;
    link.download = `bora-${sound.name}.wav`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <article ref={card} className="bar" style={{ "--short": short } as CSSProperties}>
      <button type="button" className="bar__play" aria-label={`Play ${sound.title}`} onClick={play} onPointerEnter={(event) => { if (passing && event.pointerType === "mouse") void play(); }} />
      <h3>{sound.title}</h3>
      <p>{sound.use}</p>
      <span ref={wave} className="bar__wave" aria-hidden="true">
        {(heights.length ? heights : Array<number>(BARS).fill(0.035)).map((height, i) => <i key={i} style={{ height: `${height * 100}%`, transitionDelay: `${i * 9}ms` }} />)}
      </span>
      <div className="bar__tools">
        <button type="button" className="tile-action" aria-label={`Save ${sound.title} as a file`} title="Save as WAV" onClick={save}><AgentIcon name="ingest" size={18} /></button>
        <CopyCommand compact label={`Copy the code of ${sound.title}`} command={`playSound("${sound.name}");`} />
      </div>
    </article>
  );
}

const rows = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
/** The first thing people can touch: a keyboard where every key sounds a little different. */
function Typewriter() {
  const [text, setText] = useState("");
  const [down, setDown] = useState("");
  const field = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => { for (const name of ["type", "type-space", "type-enter", "send"] as const) void renderSound(name); return () => clearTimeout(timer.current); }, []);
  function strike(key: string) {
    clearTimeout(timer.current);
    setDown(key);
    timer.current = setTimeout(() => setDown(""), 130);
    if (key === "enter") void playSound("send");
    else void playSound(key === " " ? "type-space" : "type", { volume: 0.55, pitch: key === "back" ? 0.8 : 0.93 + ((key.charCodeAt(0) * 7) % 13) / 90 });
  }
  function press(key: string) {
    strike(key);
    if (key === "enter") setText("");
    else setText((now) => (now + key).slice(0, 34));
  }
  function keys(event: KeyboardEvent) {
    if (event.metaKey || event.ctrlKey || event.repeat) return;
    if (event.key === "Enter") press("enter");
    else if (event.key === "Backspace") strike("back");
    else if (event.key.length === 1) strike(event.key.toLowerCase());
  }
  return (
    <section className="typer" aria-label="Try the keyboard">
      <input ref={field} value={text} maxLength={34} placeholder="Type something" aria-label="Type something and listen" autoComplete="off" spellCheck={false} onKeyDown={keys} onChange={(event) => setText(event.target.value)} />
      <div className="typer__keys" aria-hidden="true">
        {rows.map((row, i) => (
          <div key={row}>
            {[...row].map((key) => <button key={key} type="button" tabIndex={-1} data-down={down === key || undefined} onPointerDown={(event) => { event.preventDefault(); press(key); }}>{key}</button>)}
            {i === 2 && <button type="button" tabIndex={-1} data-key="send" data-down={down === "enter" || undefined} onPointerDown={(event) => { event.preventDefault(); press("enter"); }}>Send</button>}
          </div>
        ))}
        <div><button type="button" tabIndex={-1} data-key="space" data-down={down === " " || undefined} onPointerDown={(event) => { event.preventDefault(); press(" "); }} /></div>
      </div>
    </section>
  );
}
