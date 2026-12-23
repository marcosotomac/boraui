"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";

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
  /** Controls on the left of the bar, for example a model menu. */
  tools?: ReactNode;
  autoFocus?: boolean;
  className?: string;
};

export function Composer({ onSend, busy = false, onStop, placeholder = "Ask anything", label = "Message", accept, maxFiles = 10, tools, autoFocus, className }: ComposerProps) {
  const [text, setText] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [problem, setProblem] = useState("");
  const [dragging, setDragging] = useState(false);
  const dragDepth = useRef(0);
  const field = useRef<HTMLTextAreaElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const revision = useRef(0);
  const problemId = useId();
  const canSend = !busy && (text.trim() !== "" || files.length > 0);

  // Grows with the text up to the CSS max-height
  useLayoutEffect(() => {
    const el = field.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [text]);

  async function send() {
    if (!canSend) return;
    const sent = { text: text.trim(), files };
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
        setText(text);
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

  return (
    <>
      <style href="bora-composer" precedence="default">
        {css}
      </style>
      <form
        className={className ? `bora-composer ${className}` : "bora-composer"}
        data-dragging={dragging || undefined}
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
        <textarea
          ref={field}
          rows={1}
          value={text}
          placeholder={placeholder}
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
        {problem && (
          <p id={problemId} className="bora-composer__problem" role="alert">
            {problem}
          </p>
        )}
        <div className="bora-composer__bar">
          {accept && (
            <>
              <input ref={picker} type="file" hidden multiple accept={accept} onChange={(event) => { addFiles(event.target.files ?? []); event.target.value = ""; }} />
              <button type="button" className="bora-composer__round" aria-label="Attach files" onClick={() => picker.current?.click()}>
                <svg viewBox="0 0 16 16" {...line}><path d="M8 2.8c-1 1.8 1 3.4 0 5.2s1 3.4 0 5.2M2.8 8c1.8 1 3.4-1 5.2 0s3.4-1 5.2 0" /></svg>
              </button>
            </>
          )}
          {tools}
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
        </div>
        {dragging && <div className="bora-composer__drop" aria-hidden="true">Drop files to attach them</div>}
      </form>
    </>
  );
}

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
.bora-composer { position: relative; box-sizing: border-box; width: 100%; padding: 6px; border-radius: 20px; background: var(--_surface); color: var(--_ink); box-shadow: var(--_shadow); font-size: 14px; transition: box-shadow 150ms; }
.bora-composer:has(textarea:focus-visible) { box-shadow: 0 0 0 1.5px var(--_focus), 0 8px 24px -12px rgb(0 0 0 / 0.14); }
.bora-composer textarea { display: block; box-sizing: border-box; width: 100%; max-height: 180px; margin: 0; padding: 8px 10px; border: 0; outline: 0; resize: none; background: none; color: inherit; font: inherit; line-height: 22px; overscroll-behavior: contain; }
.bora-composer textarea::placeholder { color: var(--_muted); opacity: 1; }
.bora-composer__bar { display: flex; align-items: center; gap: 4px; min-width: 0; }
.bora-composer__round { position: relative; display: grid; flex: none; place-items: center; width: 32px; height: 32px; margin: 0; padding: 0; border: 0; border-radius: 50%; background: none; color: var(--_ink); cursor: pointer; transition: background-color 150ms, color 150ms, transform 120ms var(--_ease); }
.bora-composer__round:focus-visible, .bora-composer__files button:focus-visible { outline: 2px solid var(--_focus); outline-offset: 2px; }
.bora-composer__round:active:not(:disabled) { transform: scale(0.95); }
.bora-composer__round svg { width: 18px; height: 18px; animation: bora-composer-icon 180ms var(--_ease); }
.bora-composer__send { margin-inline-start: auto; background: var(--_primary); color: var(--_on-primary); }
.bora-composer__send:disabled { background: var(--_subtle); color: var(--_muted); cursor: default; }
.bora-composer__files { display: flex; gap: 6px; margin: 0; padding: 4px 4px 2px; overflow-x: auto; list-style: none; }
.bora-composer__files li { display: flex; flex: none; align-items: center; gap: 6px; max-width: 200px; height: 36px; padding: 0 4px 0 6px; border-radius: 12px; background: var(--_subtle); font-size: 13px; }
.bora-composer__files li > span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bora-composer__files img { width: 24px; height: 24px; border-radius: 6px; object-fit: cover; }
.bora-composer__files svg { flex: none; width: 16px; height: 16px; }
.bora-composer__files button { display: grid; flex: none; place-items: center; width: 24px; height: 24px; margin: 0; padding: 0; border: 0; border-radius: 50%; background: none; color: var(--_muted); cursor: pointer; }
.bora-composer__problem { margin: 0; padding: 2px 10px 8px; color: var(--_danger); font-size: 13px; }
.bora-composer__drop { position: absolute; inset: 0; display: grid; place-items: center; border: 1.5px dashed var(--_focus); border-radius: inherit; background: color-mix(in srgb, var(--_surface) 94%, var(--_focus)); font-weight: 500; pointer-events: none; }
@media (hover: hover) {
  .bora-composer__round:not(.bora-composer__send):hover { background: var(--_subtle); }
  .bora-composer__send:hover:not(:disabled) { background: color-mix(in srgb, var(--_primary) 86%, var(--_surface)); }
  .bora-composer__files button:hover { color: var(--_ink); }
}
@media (pointer: coarse) {
  .bora-composer textarea { font-size: 16px; } /* iOS zooms into anything smaller */
  .bora-composer__round { width: 44px; height: 44px; }
}
@keyframes bora-composer-icon { from { opacity: 0; transform: scale(0.8); } }
@media (prefers-reduced-motion: reduce) { .bora-composer__round svg { animation: none; } }
`;
