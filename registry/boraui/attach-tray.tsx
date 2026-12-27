"use client";

import { useEffect, useRef, useState, type CSSProperties, type DragEvent } from "react";
import { feel } from "./touch-feel";
import { playSound } from "./ui-sound";

export type TrayFile = {
  id: string;
  name: string;
  /** In bytes. */
  size: number;
  /** As browsers say it: "image/png", "audio/mpeg". */
  type?: string;
  /** Where the picture or the sound is, to look at it or hear it. */
  url?: string;
  /** Goes from 0 to 1. Leave it out when it is already up. */
  progress?: number;
  /** What went wrong. It brings a button to try again. */
  error?: string;
};

export type AttachTrayProps = {
  defaultFiles?: TrayFile[];
  /** Sends one file. Call progress as it goes, and reject with a reason people understand. */
  onUpload: (file: File, progress: (done: number) => void) => Promise<void | { url?: string }>;
  /** Tries again with a file that was already here when it failed. */
  onRetry?: (id: string, progress: (done: number) => void) => Promise<void | { url?: string }>;
  onRemove?: (id: string) => void;
  /** Called with every change, once it settles. */
  onChange?: (files: TrayFile[]) => void;
  /** As the accept of an input: "image/*,.pdf". */
  accept?: string;
  max?: number;
  /** The biggest file, in megabytes. */
  maxSize?: number;
  sound?: boolean;
  title?: string;
  className?: string;
};

const weigh = (size: number) => (size < 1e3 ? `${size} B` : size < 1e6 ? `${Math.round(size / 1e3)} KB` : `${(size / 1e6).toFixed(1)} MB`);
const ext = (name: string) => (name.includes(".") ? name.split(".").pop()!.slice(0, 4).toUpperCase() : "FILE");
const line = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const fits = (file: File, accept?: string) => !accept || accept.split(",").some((one) => { const kind = one.trim().toLowerCase(); return kind.startsWith(".") ? file.name.toLowerCase().endsWith(kind) : kind.endsWith("/*") ? file.type.startsWith(kind.slice(0, -1)) : file.type === kind; });
/** The same file always draws the same bars. */
const bars = (id: string) => { let seed = 5; for (const letter of id) seed = (seed * 31 + letter.charCodeAt(0)) >>> 0; return Array.from({ length: 34 }, (_, i) => { seed = (seed * 1103515245 + 12345) >>> 0; return 0.22 + 0.78 * Math.abs(Math.sin(i * 0.42 + (seed % 7))) * (0.45 + ((seed >> 8) % 55) / 100); }); };

function Sound({ file }: { file: TrayFile }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [on, setOn] = useState(false), [at, setAt] = useState(0), [long, setLong] = useState(0);
  const all = bars(file.id), said = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  useEffect(() => {
    if (!on) return;
    let frame = requestAnimationFrame(function step() { const el = audio.current; if (el) setAt(el.duration ? el.currentTime / el.duration : 0); frame = requestAnimationFrame(step); });
    return () => cancelAnimationFrame(frame);
  }, [on]);
  return (
    <span className="bora-tray__sound">
      <audio ref={audio} src={file.url} preload="metadata" onLoadedMetadata={(event) => setLong(event.currentTarget.duration)} onEnded={() => { setOn(false); setAt(0); }} onPause={() => setOn(false)} onPlay={() => setOn(true)} />
      <button type="button" aria-label={`${on ? "Pause" : "Play"} ${file.name}`} onClick={() => { const el = audio.current!; if (on) el.pause(); else void el.play().catch(() => {}); }}><svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">{on ? <path d="M7 5v10M13 5v10" {...line} strokeWidth="2.6" /> : <path d="M7 4.8v10.4L15.2 10Z" fill="currentColor" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />}</svg></button>
      <svg viewBox="0 0 136 26" aria-hidden="true" onClick={(event) => { const el = audio.current!, box = event.currentTarget.getBoundingClientRect(); if (el.duration) { el.currentTime = ((event.clientX - box.left) / box.width) * el.duration; setAt(el.currentTime / el.duration); } }}>{all.map((v, i) => <rect key={i} x={i * 4} y={13 - v * 12} width="2.2" height={v * 24} rx="1.1" opacity={i / all.length <= at && at ? 1 : 0.32} />)}</svg>
      <small>{said(on || at ? at * long : long)}</small>
    </span>
  );
}

/** Files that fall into a tray. Bring them over and it opens; each one goes up inside its own icon, and you can look at it or hear it right there. */
export function AttachTray({ defaultFiles = [], onUpload, onRetry, onRemove, onChange, accept, max = 12, maxSize = 50, sound = true, title = "Drop your files here", className }: AttachTrayProps) {
  const [files, setFiles] = useState(defaultFiles);
  const [over, setOver] = useState(false);
  const [notes, setNotes] = useState<string[]>([]);
  const [leaving, setLeaving] = useState<string[]>([]);
  const [look, setLook] = useState<TrayFile>();
  const raw = useRef(new Map<string, File>());
  const links = useRef<string[]>([]);
  const depth = useRef(0);
  const zone = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const viewer = useRef<HTMLDialogElement>(null);
  const from = useRef<DOMRect | undefined>(undefined);
  const said = useRef(onChange);
  useEffect(() => { said.current = onChange; });
  const steady = files.every((file) => file.progress === undefined);
  useEffect(() => { if (steady) said.current?.(files); }, [files, steady]);
  useEffect(() => { const made = links.current; return () => made.forEach((url) => URL.revokeObjectURL(url)); }, []);
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const change = (id: string, next: Partial<TrayFile>) => setFiles((all) => all.map((file) => (file.id === id ? { ...file, ...next } : file)));

  async function send(id: string) {
    const file = raw.current.get(id);
    if (!file && !onRetry) return;
    change(id, { error: undefined, progress: 0 });
    try {
      const progress = (done: number) => change(id, { progress: Math.min(1, Math.max(0, done)) });
      const got = await (file ? onUpload(file, progress) : onRetry!(id, progress));
      change(id, { progress: undefined, ...(got?.url ? { url: got.url } : {}) });
      feel("done");
    } catch (error) {
      change(id, { progress: undefined, error: error instanceof Error && error.message ? error.message : "It didn’t go up." });
      feel("wrong");
    }
  }
  function take(list: FileList | null) {
    if (!list?.length) return;
    const wrong: string[] = [], good: { file: File; one: TrayFile }[] = [];
    for (const file of list) {
      if (files.length + good.length >= max) { wrong.push(`Only ${max} files fit. ${file.name} stayed out.`); continue; }
      if (!fits(file, accept)) { wrong.push(`${file.name} is not a kind we can take.`); continue; }
      if (file.size > maxSize * 1e6) { wrong.push(`${file.name} is over ${maxSize} MB.`); continue; }
      const id = crypto.randomUUID(), url = /^(image|audio)\//.test(file.type) ? URL.createObjectURL(file) : undefined;
      if (url) links.current.push(url);
      raw.current.set(id, file);
      good.push({ file, one: { id, name: file.name, size: file.size, type: file.type, url, progress: 0 } });
    }
    setNotes(wrong);
    if (wrong.length) feel("wrong");
    if (!good.length) return;
    if (sound) void playSound("put-down", { volume: 0.4 });
    setFiles((all) => [...good.map(({ one }) => one), ...all]);
    good.forEach(({ one }) => void send(one.id));
  }
  function remove(id: string) {
    feel("off");
    if (sound) void playSound("fold", { volume: 0.25 });
    const gone = () => { setFiles((all) => all.filter((file) => file.id !== id)); setLeaving((all) => all.filter((one) => one !== id)); raw.current.delete(id); onRemove?.(id); };
    if (calm()) { gone(); return; }
    setLeaving((all) => [...all, id]);
    setTimeout(gone, 380);
  }
  function drag(event: DragEvent, by: number) {
    event.preventDefault();
    depth.current = Math.max(0, depth.current + by);
    if (by || event.type === "drop") setOver(depth.current > 0);
    const box = zone.current!.getBoundingClientRect();
    zone.current!.style.setProperty("--_lean", String(((event.clientX - box.left) / box.width - 0.5) * 2));
  }
  function show(file: TrayFile, el: HTMLElement) { from.current = el.getBoundingClientRect(); setLook(file); }
  useEffect(() => {
    const box = viewer.current;
    if (!look || !box) return;
    box.showModal();
    const picture = box.querySelector("img")!, start = from.current;
    const grow = () => {
      if (calm() || !start) return;
      const end = picture.getBoundingClientRect(), k = Math.max(start.width / end.width, start.height / end.height);
      const cutX = (end.width - start.width / k) / 2, cutY = (end.height - start.height / k) / 2;
      picture.animate([{ transform: `translate(${start.left + start.width / 2 - end.left - end.width / 2}px, ${start.top + start.height / 2 - end.top - end.height / 2}px) scale(${k})`, clipPath: `inset(${cutY}px ${cutX}px round ${12 / k}px)` }, { transform: "none", clipPath: "inset(0px 0px round 22px)" }], { duration: 480, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
    };
    if (picture.complete) grow(); else picture.addEventListener("load", grow, { once: true });
  }, [look]);

  const full = files.length >= max;
  return (
    <>
      <style href="bora-attach-tray" precedence="default">
        {css}
      </style>
      <section className={className ? `bora-tray ${className}` : "bora-tray"} aria-label="Attachments">
        <div ref={zone} className="bora-tray__zone" data-over={(over && !full) || undefined} data-full={full || undefined} onDragEnter={(event) => drag(event, 1)} onDragOver={(event) => drag(event, 0)} onDragLeave={(event) => drag(event, -1)}
          onDrop={(event) => { depth.current = 0; drag(event, 0); if (!full) take(event.dataTransfer.files); }}>
          <button type="button" disabled={full} onClick={() => input.current!.click()}>
            <span className="bora-tray__box" aria-hidden="true"><i /><i /><i /><svg viewBox="0 0 120 58"><path d="M6 12h27c5 0 6 9 12 9h30c6 0 7-9 12-9h27v32a10 10 0 0 1-10 10H16A10 10 0 0 1 6 44Z" /></svg></span>
            <strong>{full ? "The tray is full" : over ? "Let go" : title}</strong><small>{full ? "Take one out to add another." : `Or press to choose them. Up to ${maxSize} MB each.`}</small>
          </button>
          <input ref={input} type="file" multiple accept={accept} hidden onChange={(event) => { take(event.target.files); event.target.value = ""; }} />
        </div>
        <div role="status">{notes.map((note) => <p key={note} className="bora-tray__note">{note}</p>)}</div>
        <ul>
          {files.map((file) => {
            const up = file.progress !== undefined, picture = file.type?.startsWith("image/") && file.url, hear = file.type?.startsWith("audio/") && file.url && !up && !file.error;
            return (
              <li key={file.id} data-gone={leaving.includes(file.id) || undefined}><div><div>
                {picture && !up ? <button type="button" className="bora-tray__thumb" aria-label={`Look at ${file.name}`} onClick={(event) => show(file, event.currentTarget)}><img src={file.url} alt="" /></button>
                  : <span className="bora-tray__thumb" data-wrong={file.error ? "" : undefined} aria-hidden="true">{picture ? <img src={file.url} alt="" /> : <b>{ext(file.name)}</b>}</span>}
                <p><strong>{file.name}</strong>{hear ? <Sound file={file} /> : <small data-wrong={file.error ? "" : undefined}>{file.error ?? (up ? `${Math.round(file.progress! * 100)}% of ${weigh(file.size)}` : weigh(file.size))}</small>}</p>
                <svg className="bora-tray__ring" data-on={up || undefined} viewBox="0 0 28 28" width="28" height="28" role={up ? "progressbar" : undefined} aria-hidden={!up} aria-label={up ? `Sending ${file.name}` : undefined} aria-valuenow={up ? Math.round(file.progress! * 100) : undefined} style={{ "--_p": file.progress ?? 1 } as CSSProperties}><circle cx="14" cy="14" r="11" /><circle cx="14" cy="14" r="11" pathLength="1" /></svg>
                {file.error && (onRetry || raw.current.has(file.id)) && <button type="button" className="bora-tray__act" aria-label={`Send ${file.name} again`} onClick={() => void send(file.id)}><svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" {...line}><path d="M16 10a6 6 0 1 1-1.8-4.3L16 7.5M16 3.5v4h-4" /></svg></button>}
                <button type="button" className="bora-tray__act" aria-label={`Take out ${file.name}`} onClick={() => remove(file.id)}><svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" {...line}><path d="m6 6 8 8m0-8-8 8" /></svg></button>
              </div></div></li>
            );
          })}
        </ul>
        {look && <dialog ref={viewer} className="bora-tray__look" aria-label={look.name} onClick={() => viewer.current!.close()} onClose={() => setLook(undefined)}><img src={look.url} alt={look.name} /><button type="button">Close</button></dialog>}
      </section>
    </>
  );
}

const css = `
.bora-tray {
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
:where(.dark, [data-theme="dark"]) .bora-tray {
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
.bora-tray { width: 100%; max-width: 520px; color: var(--_ink); font-size: 0.95rem; line-height: 1.4; text-align: left; }
.bora-tray button { margin: 0; padding: 0; border: 0; background: none; color: inherit; font: inherit; cursor: pointer; }
.bora-tray__zone { --_lean: 0; border-radius: 30px; background: var(--_surface); box-shadow: var(--_shadow); transition: scale 460ms var(--_ease), box-shadow 320ms; }
.bora-tray__zone[data-over] { scale: 1.02; box-shadow: 0 0 0 2px var(--_warm), var(--_shadow-float); }
.bora-tray { --_warm: #b5452b; }
:where(.dark, [data-theme="dark"]) .bora-tray { --_warm: #e2a043; }
.bora-tray__zone > button { display: grid; justify-items: center; gap: 2px; width: 100%; padding: 46px 20px 26px; border-radius: inherit; }
.bora-tray__zone > button:disabled { cursor: default; opacity: 0.6; }
.bora-tray__zone strong { font-size: 1.08rem; font-weight: 550; letter-spacing: -0.012em; }
.bora-tray__zone small { color: var(--_muted); font-size: 0.88rem; }
.bora-tray__box { position: relative; display: block; width: 120px; height: 84px; margin-bottom: 14px; }
.bora-tray__box > svg { position: absolute; bottom: 0; left: 0; width: 120px; overflow: visible; fill: color-mix(in srgb, var(--_ink) 9%, var(--_surface)); stroke: color-mix(in srgb, var(--_ink) 24%, var(--_surface)); stroke-width: 1.25; filter: drop-shadow(0 8px 10px rgb(0 0 0 / 0.1)); transition: transform 460ms var(--_ease); }
.bora-tray__box > i { position: absolute; bottom: 14px; left: 30px; width: 60px; height: 62px; border-radius: 8px; background: linear-gradient(var(--_line) 0 0) 10px 13px / 26px 2.5px, linear-gradient(var(--_line) 0 0) 10px 21px / 40px 2.5px, linear-gradient(var(--_line) 0 0) 10px 29px / 34px 2.5px, #f6f2e8; background-repeat: no-repeat; box-shadow: 0 0 0 0.75px rgb(0 0 0 / 0.16), 0 4px 10px -4px rgb(0 0 0 / 0.24); transform-origin: 50% 130%; transition: transform 560ms cubic-bezier(0.3, 1.3, 0.5, 1); }
.bora-tray__box > i:nth-child(1) { background: #e2a043; transform: translateY(5px) rotate(-7deg); }
.bora-tray__box > i:nth-child(2) { background: #b5452b; transform: translateY(6px) rotate(6deg); }
.bora-tray__zone > button:hover:not(:disabled) .bora-tray__box > i:nth-child(1) { transform: translateY(0) rotate(-12deg); }
.bora-tray__zone > button:hover:not(:disabled) .bora-tray__box > i:nth-child(2) { transform: translateY(1px) rotate(11deg); }
.bora-tray__zone > button:hover:not(:disabled) .bora-tray__box > i:nth-child(3) { transform: translateY(-6px); }
.bora-tray__zone[data-over] .bora-tray__box > i:nth-child(1) { transform: translateY(-10px) rotate(calc(-20deg + var(--_lean) * 16deg)); }
.bora-tray__zone[data-over] .bora-tray__box > i:nth-child(2) { transform: translateY(-8px) rotate(calc(20deg + var(--_lean) * 16deg)); }
.bora-tray__zone[data-over] .bora-tray__box > i:nth-child(3) { transform: translateY(-20px) rotate(calc(var(--_lean) * 16deg)); }
.bora-tray__zone[data-over] .bora-tray__box > svg { transform: translateY(5px) scaleX(1.05); }
.bora-tray__note { margin: 12px 6px 0; color: var(--_danger); font-size: 0.88rem; }
.bora-tray > ul { margin: 10px 0 0; padding: 0; list-style: none; }
.bora-tray li { display: grid; grid-template-rows: 1fr; transition: grid-template-rows 380ms var(--_ease), opacity 240ms, transform 380ms var(--_ease); animation: bora-tray-fall 560ms var(--_ease); }
.bora-tray li[data-gone] { grid-template-rows: 0fr; opacity: 0; transform: translateX(34px); }
.bora-tray li > div { min-height: 0; overflow: hidden; margin: 0 -10px; padding: 0 10px; }
.bora-tray li > div > div { display: flex; align-items: center; gap: 13px; min-height: 70px; padding: 0 8px 0 12px; }
.bora-tray__thumb { position: relative; flex: none; display: grid; place-items: center; width: 46px; height: 46px; overflow: hidden; border-radius: 13px; background: #efe9db; box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.07); color: #4c453a; font-size: 0.7rem; letter-spacing: 0.02em; transition: scale 340ms var(--_ease); }
.bora-tray button.bora-tray__thumb { border-radius: 13px; cursor: zoom-in; }
.bora-tray button.bora-tray__thumb:hover { scale: 1.07; }
.bora-tray__thumb > img { width: 100%; height: 100%; object-fit: cover; }
.bora-tray__thumb > b { font-weight: 600; }
.bora-tray li p { display: grid; flex: 1; min-width: 0; margin: 0; }
.bora-tray li p > strong { overflow: hidden; font-weight: 500; text-overflow: ellipsis; white-space: nowrap; }
.bora-tray li small { color: var(--_muted); font-size: 0.86rem; font-variant-numeric: tabular-nums; }
.bora-tray li small[data-wrong] { color: var(--_danger); }
.bora-tray__ring { flex: none; width: 0; fill: none; stroke: var(--_edge); stroke-width: 3; opacity: 0; scale: 0.5; rotate: -90deg; transition: opacity 260ms, scale 360ms var(--_ease), width 360ms var(--_ease); }
.bora-tray__ring[data-on] { width: 28px; opacity: 1; scale: 1; }
.bora-tray__ring > circle + circle { stroke: var(--_warm); stroke-dasharray: 1; stroke-dashoffset: calc(1 - var(--_p)); stroke-linecap: round; transition: stroke-dashoffset 260ms; }
.bora-tray button.bora-tray__act { display: grid; place-items: center; flex: none; width: 38px; height: 38px; border-radius: 50%; color: var(--_muted); transition: background-color 200ms, color 200ms; }
.bora-tray__act + .bora-tray__act { margin-left: -9px; }
.bora-tray__act:hover { background: var(--_subtle); color: var(--_ink); }
.bora-tray__sound { display: flex; align-items: center; gap: 9px; }
.bora-tray__sound > button { display: grid; place-items: center; flex: none; width: 28px; height: 28px; margin-left: -5px; border-radius: 50%; }
.bora-tray__sound > button:hover { background: var(--_subtle); }
.bora-tray__sound > svg { width: min(136px, 40%); height: 26px; fill: var(--_ink); cursor: pointer; }
.bora-tray__look { box-sizing: border-box; width: 100%; max-width: none; height: 100%; max-height: none; margin: 0; padding: 24px; border: 0; background: none; cursor: zoom-out; }
.bora-tray__look[open] { display: grid; place-content: center; justify-items: center; gap: 18px; }
.bora-tray__look::backdrop { background: rgb(18 16 14 / 0.8); -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); animation: bora-tray-in 260ms; }
.bora-tray__look > img { width: auto; min-width: min(100%, 440px); max-width: 100%; max-height: calc(100dvh - 130px); border-radius: 22px; }
.bora-tray__look > button { height: 44px; padding: 0 22px; border-radius: 22px; background: rgb(255 255 255 / 0.16); color: #fff; animation: bora-tray-in 400ms 160ms both; }
.bora-tray button:focus-visible { outline: 2px solid var(--_focus); outline-offset: 2px; }
@keyframes bora-tray-fall { from { grid-template-rows: 0fr; opacity: 0; transform: translateY(-30px); } }
@keyframes bora-tray-in { from { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .bora-tray *, .bora-tray *::backdrop { transition: none !important; animation: none !important; } }
`;
