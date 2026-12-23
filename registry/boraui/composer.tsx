"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Menu, type MenuItem } from "./menu";

export type ComposerChoice = {
  id: string;
  name: string;
  description?: string;
  /** A logo or an icon, 16 to 18 pixels wide. */
  logo?: ReactNode;
};

export type ComposerProps = {
  /** Return a promise that settles once the message is accepted. If it rejects, an untouched draft comes back. */
  onSend: (message: { text: string; files: File[] }) => void | Promise<void>;
  /** An answer is being written: Send becomes Stop. Typing the next message still works. */
  busy?: boolean;
  onStop?: () => void;
  placeholder?: string;
  /** Accessible name of the text field. */
  label?: string;
  /** Turns on attachments by button, paste and drop. Same syntax as an input: "image/*,.pdf". */
  accept?: string;
  maxFiles?: number;
  /** More entries for the plus button, after files. */
  actions?: MenuItem[];
  /** How far the agent may go alone, from asking always to full freedom. Drawn as one, two or three gusts. */
  autonomy?: { options: ComposerChoice[]; value: string; onChange: (id: string) => void };
  /** Who answers. Give each model its real logo. */
  models?: { options: ComposerChoice[]; value: string; onChange: (id: string) => void };
  /** Starts your speech to text and returns how to stop it. Call `heard` with each result: partial words show in gray until one is final. */
  onDictate?: (heard: (text: string, final: boolean) => void) => () => void;
  /** Where the agent works, under the message. */
  folders?: { options: ComposerChoice[]; value?: string; onChange: (id: string | undefined) => void; label?: string };
  /** Logos of the connected apps, under the message. */
  apps?: { logos: ReactNode[]; label?: string; onClick: () => void };
  /** Your own controls on the left of the bar. */
  tools?: ReactNode;
  autoFocus?: boolean;
  className?: string;
};

/** Where people ask. It can carry the model, the freedom of the agent, the voice, the folder and the apps without getting in the way. */
export function Composer({ onSend, busy = false, onStop, placeholder = "Ask anything", label = "Message", accept, maxFiles = 10, actions, autonomy, models, onDictate, folders, apps, tools, autoFocus, className }: ComposerProps) {
  const [text, setText] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [problem, setProblem] = useState("");
  const [dragging, setDragging] = useState(false);
  const dragDepth = useRef(0);
  const field = useRef<HTMLTextAreaElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const revision = useRef(0);
  const problemId = useId();
  const [partial, setPartial] = useState("");
  const stopListening = useRef<() => void>(undefined);
  const [listening, setListening] = useState(false);
  const leaving = useRef<HTMLDivElement>(null);
  const spoken = partial ? `${text}${text && !/\s$/.test(text) ? " " : ""}${partial}` : text;
  const canSend = !busy && (spoken.trim() !== "" || files.length > 0);

  // Grows with the text up to the CSS max-height
  useLayoutEffect(() => {
    const el = field.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [spoken]);
  useEffect(() => () => stopListening.current?.(), []);

  function hush() {
    stopListening.current?.();
    stopListening.current = undefined;
    setListening(false);
    setText(spoken);
    setPartial("");
    field.current?.focus();
  }
  function listen() {
    if (!onDictate) return;
    let open = true;
    setListening(true);
    const stop = onDictate((words, final) => {
      if (!open) return;
      revision.current++;
      if (final) setText((before) => `${before}${before && !/\s$/.test(before) ? " " : ""}${words.trim()}`);
      setPartial(final ? "" : words);
    });
    stopListening.current = () => { open = false; stop(); };
  }

  /** The words that left, blown upwards. */
  function blow(words: string) {
    const layer = leaving.current;
    if (!layer?.animate || !words || typeof matchMedia !== "function" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    layer.textContent = words;
    layer.animate([{ opacity: 1, transform: "none", filter: "none" }, { opacity: 0, transform: "translateY(-46px) skewX(-5deg)", filter: "blur(3px)" }], { duration: 420, easing: "cubic-bezier(0.4, 0, 0.6, 1)" }).onfinish = () => { layer.textContent = ""; };
  }

  async function send() {
    if (!canSend) return;
    if (listening) hush();
    const sent = { text: spoken.trim(), files };
    blow(sent.text);
    const sentAt = ++revision.current;
    setText("");
    setFiles([]);
    setProblem("");
    field.current?.focus();
    try {
      await onSend(sent);
    } catch {
      // Restore a draft as a unit. Never put a private file on a later message.
      if (revision.current === sentAt) {
        setText(spoken);
        setFiles(files);
        setProblem("Your message wasn’t sent. Try again.");
      } else {
        setProblem("An earlier message wasn’t sent. Your current draft is unchanged.");
      }
    }
  }

  function addFiles(list: FileList | File[]) {
    if (!accept) return;
    const added = [...list];
    if (!added.length) return;
    const allowed = added.filter((file) => accepts(file, accept));
    const next = [...files, ...allowed];
    if (allowed.length && files.length < maxFiles) revision.current++;
    setFiles(next.slice(0, maxFiles));
    setProblem(allowed.length < added.length ? "Some files were left out: that type isn’t supported." : next.length > maxFiles ? `You can attach up to ${maxFiles} files.` : "");
  }

  const level = autonomy ? Math.max(0, autonomy.options.findIndex((option) => option.id === autonomy.value)) : 0;
  const model = models?.options.find((option) => option.id === models.value);
  const folder = folders?.options.find((option) => option.id === folders.value);
  const attach = () => picker.current?.click();
  const plus = <svg viewBox="0 0 16 16" {...line}><path d="M8 2.8c-1 1.8 1 3.4 0 5.2s1 3.4 0 5.2M2.8 8c1.8 1 3.4-1 5.2 0s3.4-1 5.2 0" /></svg>;

  return (
    <>
      <style href="bora-composer" precedence="default">
        {css}
      </style>
      <form
        className={className ? `bora-composer ${className}` : "bora-composer"}
        data-dragging={dragging || undefined}
        data-listening={listening || undefined}
        data-roomy={Boolean(models || autonomy || folders || apps) || undefined}
        onSubmit={(event) => {
          event.preventDefault();
          send();
        }}
        onDragEnter={(event) => {
          if (!accept || !event.dataTransfer.types.includes("Files")) return;
          dragDepth.current++;
          setDragging(true);
        }}
        onDragLeave={() => {
          dragDepth.current = Math.max(0, dragDepth.current - 1);
          if (dragDepth.current === 0) setDragging(false);
        }}
        onDragOver={(event) => accept && event.preventDefault()}
        onDrop={(event) => {
          if (!accept || !event.dataTransfer.files.length) return;
          event.preventDefault();
          dragDepth.current = 0;
          setDragging(false);
          addFiles(event.dataTransfer.files);
        }}
      >
        <div className="bora-composer__sheet">
          {files.length > 0 && (
            <ul className="bora-composer__files" aria-label="Attached files">
              {files.map((file, index) => (
                <li key={`${file.name}-${file.lastModified}-${index}`}>
                  <Thumbnail file={file} />
                  <span title={file.name}>{file.name}</span>
                  <button type="button" aria-label={`Remove ${file.name}`} onClick={() => { revision.current++; setFiles(files.filter((_, i) => i !== index)); field.current?.focus(); }}>
                    <svg viewBox="0 0 16 16" {...line}><path d="M4.4 3.8c.3 3.7 3.9 4.7 7.2 8.4M11.6 3.8c-.6 1.7-1.5 2.7-2.6 3.5M4.4 12.2c.4-1.3 1.1-2.2 2-2.9" /></svg>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="bora-composer__field">
            <textarea
              ref={field}
              rows={1}
              value={spoken}
              readOnly={listening}
              placeholder={listening ? "Go on, I’m listening" : placeholder}
              aria-label={label}
              aria-describedby={problem ? problemId : undefined}
              autoFocus={autoFocus}
              onChange={(event) => { revision.current++; setText(event.target.value); }}
              onKeyDown={(event) => {
                // isComposing: Enter confirms a word in Japanese, Chinese and Korean keyboards
                if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  send();
                }
              }}
              onPaste={(event) => {
                if (accept && event.clipboardData.files.length) {
                  event.preventDefault();
                  addFiles(event.clipboardData.files);
                }
              }}
            />
            {partial && <div className="bora-composer__heard" aria-hidden="true">{spoken.slice(0, spoken.length - partial.length)}<i>{partial}</i></div>}
            <div ref={leaving} className="bora-composer__leaving" aria-hidden="true" />
          </div>
          {problem && (
            <p id={problemId} className="bora-composer__problem" role="alert">
              {problem}
            </p>
          )}
          <div className="bora-composer__bar">
            {accept && <input ref={picker} type="file" hidden multiple accept={accept} onChange={(event) => { addFiles(event.target.files ?? []); event.target.value = ""; }} />}
            {actions?.length ? (
              <Menu className="bora-composer__plus" hideArrow trigger={plus} label="Add" items={[...(accept ? [{ label: "Files and photos", icon: <svg viewBox="0 0 16 16" {...line}><path d="M7.5 2H13a1 1 0 0 1 1 1v5.5A5.5 5.5 0 0 1 8.5 14H3a1 1 0 0 1-1-1V7.5A5.5 5.5 0 0 1 7.500 2Z" /></svg>, onSelect: attach }] : []), ...actions]} />
            ) : accept && <button type="button" className="bora-composer__round" aria-label="Attach files" onClick={attach}>{plus}</button>}
            {autonomy && !listening && (
              <Menu
                className="bora-composer__freedom"
                hideArrow
                label={`Freedom: ${autonomy.options[level]?.name}`}
                trigger={<><Gusts level={level} /><span>{autonomy.options[level]?.name}</span></>}
                items={autonomy.options.map((option, index) => ({ label: option.name, description: option.description, icon: <Gusts level={index} />, checked: index === level, onSelect: () => autonomy.onChange(option.id) }))}
              />
            )}
            {!listening && tools}
            {listening && (
              <span className="bora-composer__wind" role="status">
                <span>Listening</span>
                <svg viewBox="0 0 240 24" preserveAspectRatio="none" {...line}><path d="M-40 12q10-9 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0" /><path d="M-40 12q20-13 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0" /></svg>
              </span>
            )}
            <span className="bora-composer__end">
              {models && !listening && (
                <Menu
                  className="bora-composer__model"
                  align="end"
                  label={`Model: ${model?.name ?? "none"}`}
                  trigger={<>{model?.logo}<span>{model?.name ?? "Choose a model"}</span></>}
                  items={models.options.map((option) => ({ label: option.name, description: option.description, icon: option.logo, checked: option.id === models.value, onSelect: () => models.onChange(option.id) }))}
                />
              )}
              {onDictate && (
                <button type="button" className="bora-composer__round" aria-label={listening ? "Stop dictating" : "Dictate"} aria-pressed={listening} onClick={listening ? hush : listen}>
                  {listening ? <svg viewBox="0 0 16 16" {...line}><path d="M3 8.6c1.9.3 2.900 1.500 3.500 3.400C7.600 7.900 9.700 5.200 13 3.800" /></svg> : <svg viewBox="0 0 16 16" {...line}><path d="M8 1.800c1.700 0 2.600 1.200 2.500 3l-.2 2.400C10.200 8.900 9.300 10 8 10S5.800 8.900 5.700 7.200l-.2-2.400c-.1-1.800.8-3 2.500-3ZM3 7.400c.2 3 2 5 5 5s4.800-2 5-5M8 12.400c-.3.8.3 1.200 0 2" /></svg>}
                </button>
              )}
              <button
                type={busy && onStop ? "button" : "submit"}
                className="bora-composer__round bora-composer__send"
                aria-label={busy && onStop ? "Stop" : "Send"}
                disabled={busy ? !onStop : !canSend}
                onClick={busy && onStop ? (event) => { event.preventDefault(); onStop(); field.current?.focus(); } : undefined}
              >
                {busy && onStop ? (
                  <svg key="stop" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="4.5" y="4.5" width="7" height="7" rx="1.5" /></svg>
                ) : (
                  <svg key="send" viewBox="0 0 16 16" {...line} strokeWidth={1.75}><path d="M8 13.2c-1.5-3 1.3-5.5 0-10M3.6 7.6C6.2 7 7.6 5.8 8 3.2c.4 2.6 1.8 3.8 4.4 4.4" /></svg>
                )}
              </button>
            </span>
          </div>
        </div>
        {(folders || apps) && (
          <div className="bora-composer__tray">
            {folders && (
              <Menu
                hideArrow
                label={folder ? `Folder: ${folder.name}` : folders.label ?? "Work in a folder"}
                trigger={<><svg viewBox="0 0 18 16" {...line} className="bora-composer__folder" data-on={folder ? true : undefined}><path d="M1.500 12.500 2 4.200C2 3 2.700 2.500 3.800 2.500h2.700c1.300 0 1.500 1.800 2.900 1.800h4.300c1.200 0 1.900.6 1.900 1.700" /><path d="M1.500 12.900 3.900 7.300c.3-.8.8-1.100 1.600-1.100h9.900c1 0 1.500.7 1.100 1.600l-1.900 4.800c-.3.700-.8 1-1.600 1H2.300c-.7 0-1-.2-.8-.7Z" /></svg><span>{folder?.name ?? folders.label ?? "Work in a folder"}</span></>}
                items={[...folders.options.map((option) => ({ label: option.name, description: option.description, icon: option.logo, checked: option.id === folders.value, onSelect: () => folders.onChange(option.id) })), ...(folder ? ["separator" as const, { label: "Leave this folder", onSelect: () => folders.onChange(undefined) }] : [])]}
              />
            )}
            {apps && <button type="button" onClick={apps.onClick}><span>{apps.label ?? "Connect apps"}</span><span className="bora-composer__apps">{apps.logos.map((logo, index) => <span key={index}>{logo}</span>)}</span></button>}
          </div>
        )}
        {dragging && <div className="bora-composer__drop" aria-hidden="true">Drop files to attach them</div>}
      </form>
    </>
  );
}

/** One, two or three gusts: the more wind, the further it goes alone. */
const Gusts = ({ level }: { level: number }) => (
  <svg viewBox="0 0 18 16" {...line} className="bora-composer__gusts" data-level={level}>
    {["M2 8c2.300-2.600 4.600-2.600 7 0s4.700 2.600 7 0", "M2 3.600C4.300 1 6.600 1 9 3.600s4.700 2.600 7 0", "M2 12.400c2.300-2.600 4.600-2.600 7 0s4.700 2.600 7 0"].map((d, index) => <path key={d} d={d} opacity={index <= level ? 1 : 0.22} />)}
  </svg>
);

const line = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

function Thumbnail({ file }: { file: File }) {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    if (!file.type.startsWith("image/")) return;
    const next = URL.createObjectURL(file);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [file]);
  if (url) return <img src={url} alt="" />;
  return <svg viewBox="0 0 16 16" {...line}><path d="M7.5 2H13a1 1 0 0 1 1 1v5.5A5.5 5.5 0 0 1 8.5 14H3a1 1 0 0 1-1-1V7.5A5.5 5.5 0 0 1 7.5 2ZM5.4 8.4c1.7-1.3 3.5 1.2 5.2 0" /></svg>;
}

function accepts(file: File, accept: string) {
  return accept.split(",").some((entry) => {
    const rule = entry.trim().toLowerCase();
    if (rule.startsWith(".")) return file.name.toLowerCase().endsWith(rule);
    if (rule.endsWith("/*")) return file.type.startsWith(rule.slice(0, -1));
    return rule === "*" || file.type === rule;
  });
}

const css = `
.bora-composer {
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
:where(.dark, [data-theme="dark"]) .bora-composer {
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
.bora-composer { position: relative; box-sizing: border-box; width: 100%; border-radius: 22px; color: var(--_ink); font-size: 14px; container-type: inline-size; }
.bora-composer__sheet { position: relative; z-index: 1; padding: 6px; border-radius: inherit; background: var(--_surface); box-shadow: var(--_shadow); transition: box-shadow 260ms; }
.bora-composer:has(textarea:focus-visible) .bora-composer__sheet { box-shadow: 0 0 0 1px color-mix(in oklab, var(--_ink) 34%, transparent), 0 14px 34px -18px rgb(0 0 0 / 0.28); }
.bora-composer__field { position: relative; }
.bora-composer textarea, .bora-composer__heard, .bora-composer__leaving { display: block; box-sizing: border-box; width: 100%; max-height: 180px; margin: 0; padding: 8px 10px; border: 0; outline: 0; resize: none; background: none; color: inherit; font: inherit; line-height: 22px; overscroll-behavior: contain; }
.bora-composer__heard, .bora-composer__leaving { position: absolute; inset: 0 0 auto; overflow: hidden; white-space: pre-wrap; overflow-wrap: break-word; pointer-events: none; }
.bora-composer__heard { background: var(--_surface); }
.bora-composer__heard i { color: var(--_muted); font-style: normal; }
.bora-composer[data-roomy] { border-radius: 30px 12px 30px 12px; }
.bora-composer[data-roomy] .bora-composer__sheet { padding: 10px; }
.bora-composer[data-roomy] :is(textarea, .bora-composer__heard, .bora-composer__leaving) { max-height: 240px; padding: 10px 12px; font-size: 16px; line-height: 25px; }
.bora-composer[data-roomy] textarea { min-height: 78px; }
.bora-composer .bora-menu__trigger { height: 36px; border-radius: 15px 6px 15px 6px; color: var(--_muted); font-size: 14px; font-weight: 400; transition: color 220ms, background-color 220ms, border-radius 420ms var(--_ease); }
.bora-composer .bora-menu__trigger[aria-expanded="true"] { color: var(--_ink); border-radius: 18px; }
.bora-composer .bora-composer__plus { width: 36px; justify-content: center; padding: 0; border-radius: 50%; color: var(--_ink); }
.bora-composer .bora-composer__plus svg { width: 18px; height: 18px; transition: rotate 420ms var(--_ease); }
.bora-composer .bora-composer__plus[aria-expanded="true"] svg { rotate: 45deg; }
.bora-composer .bora-composer__model { color: var(--_ink); font-weight: 500; }
.bora-composer .bora-composer__model .bora-menu__value > svg { width: 17px; height: 17px; }
.bora-composer__end { display: flex; align-items: center; gap: 4px; min-width: 0; margin-inline-start: auto; }
.bora-composer .bora-composer__gusts { width: 19px; height: 17px; }
.bora-composer__gusts path { transition: opacity 320ms; }
.bora-composer__freedom .bora-composer__gusts[data-level="2"] { color: var(--_warning); }
.bora-composer__wind { display: flex; flex: 1; align-items: center; gap: 12px; min-width: 0; padding-inline-start: 8px; color: var(--_muted); }
.bora-composer__wind svg { flex: 1; min-width: 0; height: 24px; overflow: hidden; -webkit-mask: linear-gradient(90deg, transparent, #000 18% 82%, transparent); mask: linear-gradient(90deg, transparent, #000 18% 82%, transparent); }
.bora-composer__wind path { vector-effect: non-scaling-stroke; animation: bora-composer-wind 900ms linear infinite; }
.bora-composer__wind path + path { opacity: 0.4; animation: bora-composer-wind-slow 2.4s linear infinite; }
.bora-composer__tray { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: -22px; padding: 27px 8px 5px; border-radius: 0 0 30px 12px; background: var(--_subtle); }
.bora-composer__tray > button:not(.bora-menu__trigger) { display: inline-flex; align-items: center; gap: 12px; min-width: 0; height: 36px; margin: 0 0 0 auto; padding: 0 12px; border: 0; border-radius: 15px 6px 15px 6px; background: none; color: var(--_muted); font: inherit; cursor: pointer; transition: color 220ms; }
.bora-composer__tray > button:focus-visible { outline: 2px solid var(--_focus); }
.bora-composer__folder { overflow: visible; transition: color 260ms; }
.bora-composer__folder path:last-child { transform-origin: 2px 13px; transition: transform 460ms var(--_ease); }
.bora-composer__folder[data-on] { color: var(--_info); }
.bora-composer__tray [aria-expanded="true"] .bora-composer__folder path:last-child { transform: skewX(-14deg) scaleY(0.82); }
.bora-composer__apps { display: flex; gap: 9px; }
.bora-composer__apps > span { display: grid; transition: translate 420ms var(--_ease); }
.bora-composer textarea::placeholder { color: var(--_muted); opacity: 1; transition: opacity 260ms; }
.bora-composer__field:has(> .bora-composer__leaving:not(:empty)) textarea::placeholder { opacity: 0; transition: none; }
.bora-composer .bora-menu__value > span { overflow: hidden; text-overflow: ellipsis; }
.bora-composer__tray > button:not(.bora-menu__trigger) { flex: none; white-space: nowrap; }
.bora-composer__bar { display: flex; align-items: center; gap: 4px; min-width: 0; }
.bora-composer[data-roomy] .bora-composer__round { width: 36px; height: 36px; }
.bora-composer[data-roomy] .bora-composer__send { width: 42px; border-radius: 17px 7px 17px 7px; transition: background-color 260ms, color 260ms, border-radius 420ms var(--_ease); }
.bora-composer[data-roomy] .bora-composer__send:not(:disabled) { border-radius: 18px; }
.bora-composer__round { position: relative; display: grid; flex: none; place-items: center; width: 32px; height: 32px; margin: 0; padding: 0; border: 0; border-radius: 50%; background: none; color: var(--_ink); cursor: pointer; transition: background-color 150ms, color 150ms, transform 120ms var(--_ease); }
.bora-composer__round:focus-visible, .bora-composer__files button:focus-visible { outline: 2px solid var(--_focus); outline-offset: 2px; }
.bora-composer__round:active:not(:disabled) { transform: scale(0.95); }
.bora-composer__round svg { width: 18px; height: 18px; animation: bora-composer-icon 180ms var(--_ease); }
.bora-composer__send { background: var(--_primary); color: var(--_on-primary); }
.bora-composer__send:disabled { background: var(--_subtle); color: var(--_muted); cursor: default; }
.bora-composer__files { display: flex; gap: 6px; margin: 0; padding: 4px 4px 2px; overflow-x: auto; list-style: none; }
.bora-composer__files li { display: flex; flex: none; align-items: center; gap: 6px; max-width: 200px; height: 36px; padding: 0 4px 0 6px; border-radius: 12px; background: var(--_subtle); font-size: 13px; }
.bora-composer__files li > span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bora-composer__files img { width: 24px; height: 24px; border-radius: 6px; object-fit: cover; }
.bora-composer__files svg { flex: none; width: 16px; height: 16px; }
.bora-composer__files button { display: grid; flex: none; place-items: center; width: 24px; height: 24px; margin: 0; padding: 0; border: 0; border-radius: 50%; background: none; color: var(--_muted); cursor: pointer; }
.bora-composer__problem { margin: 0; padding: 2px 10px 8px; color: var(--_danger); font-size: 13px; }
.bora-composer__drop { position: absolute; z-index: 2; inset: 0; display: grid; place-items: center; border: 1.5px dashed var(--_focus); border-radius: inherit; background: color-mix(in srgb, var(--_surface) 94%, var(--_focus)); font-weight: 500; pointer-events: none; }
@media (hover: hover) {
  .bora-composer__round:not(.bora-composer__send):hover { background: var(--_subtle); }
  .bora-composer__send:hover:not(:disabled) { background: color-mix(in srgb, var(--_primary) 86%, var(--_surface)); }
  .bora-composer__files button:hover { color: var(--_ink); }
  .bora-composer :is(.bora-menu__trigger, .bora-composer__tray > button):hover { color: var(--_ink); }
  .bora-composer__tray > button:hover .bora-composer__apps > span:nth-child(odd) { translate: 0 -3px; }
  .bora-composer__tray > button:hover .bora-composer__apps > span:nth-child(even) { translate: 0 2px; }
}
@container (max-width: 340px) { .bora-composer__tray > button > span:first-child:not(:only-child, .bora-menu__value) { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); } }
@container (max-width: 290px) { .bora-composer .bora-composer__model > svg { display: none; } .bora-composer .bora-composer__model { padding-inline: 6px; } }
@container (max-width: 430px) { .bora-composer__freedom .bora-menu__value > span { display: none; } .bora-composer .bora-composer__tray > button { gap: 9px; padding-inline: 8px; font-size: 13px; } }
@media (pointer: coarse) {
  .bora-composer textarea { font-size: 16px; } /* iOS zooms into anything smaller */
  .bora-composer__round { width: 44px; height: 44px; }
}
@keyframes bora-composer-wind { to { transform: translateX(40px); } }
@keyframes bora-composer-wind-slow { from { transform: translateX(80px); } to { transform: none; } }
@keyframes bora-composer-icon { from { opacity: 0; transform: scale(0.8); } }
@media (prefers-reduced-motion: reduce) { .bora-composer *, .bora-composer__round svg { animation: none !important; transition: none !important; } }
`;
