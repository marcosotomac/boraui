"use client";

import { useRef, useState } from "react";
import { AgentIcon } from "./agent-icon";
import { Button } from "./button";
import { SignalTrace } from "./signal-trace";
import { SmoothHeight } from "./smooth-height";
import { SourceDropzone, type SourceDropzoneProps } from "./source-dropzone";

export type SourceImportProps = {
  /** The agent that will be allowed to retrieve these documents. */
  agent: string;
  /** Resolve when the entire batch has been accepted. Reject to keep it for retry. */
  onImport: (files: File[]) => Promise<void> | void;
  extensions?: SourceDropzoneProps["extensions"];
  className?: string;
};

export function SourceImport({ agent, onImport, extensions, className }: SourceImportProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [state, setState] = useState<"idle" | "saving" | "failed" | "done">("idle");
  const lock = useRef(false);
  const saving = state === "saving";

  async function submit() {
    if (lock.current || !files.length) return;
    lock.current = true;
    setState("saving");
    try {
      await onImport(files);
      setFiles([]);
      setState("done");
    } catch {
      setState("failed");
    } finally {
      lock.current = false;
    }
  }

  return (
    <section className={className ? `bora-import ${className}` : "bora-import"} aria-label={`Add sources for ${agent}`}>
      <style href="bora-import" precedence="default">{css}</style>
      <strong>Add sources for {agent}</strong>
      <p>Only add files this agent may use in its answers.</p>
      <SmoothHeight>
        <SourceDropzone extensions={extensions} limit={8 - files.length} disabled={saving} onFiles={(added) => {
          setFiles((current) => [...current, ...added]);
          setState("idle");
        }} />
        {files.map((file, index) => (
          <div className="bora-import__file" key={`${file.name}-${index}`}>
            <AgentIcon name="source" />
            <span title={file.name}>{file.name}</span>
            <Button size="sm" variant="ghost" disabled={saving} aria-label={`Remove ${file.name}`}
              onClick={() => { setFiles(files.filter((_, i) => index !== i)); setState("idle"); }}>Remove</Button>
          </div>
        ))}
        {state === "failed" && <p role="alert">Couldn’t add these sources. Try again.</p>}
      </SmoothHeight>
      <div className="bora-import__actions">
        <span role="status">{saving ? <SignalTrace label="Adding sources" /> : state === "done" ? "Sources added" : `${files.length} of 8 files`}</span>
        <Button loading={saving} disabled={!files.length} onClick={submit}>{state === "failed" ? "Try again" : "Add sources"}</Button>
      </div>
    </section>
  );
}

const css = `
.bora-import {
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
:where(.dark, [data-theme="dark"]) .bora-import {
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
.bora-import { width: 100%; max-width: 480px; padding: 20px; border-radius: var(--_radius-card); box-sizing: border-box; box-shadow: var(--_shadow); background: var(--_surface); color: var(--_ink); font-size: 14px; line-height: 1.5; overflow-wrap: anywhere; }
.bora-import strong { font-weight: 550; font-size: 16px; }
.bora-import > p { margin: 4px 0 18px; color: var(--_muted); }
.bora-import [role=alert] { color: var(--_danger); margin: 8px 0 0; }
.bora-import__actions, .bora-import__file { display: flex; align-items: center; gap: 10px; }
.bora-import__actions { margin-top: 18px; justify-content: space-between; flex-wrap: wrap; font-size: 13px; color: var(--_muted); }
.bora-import__actions .bora-signal { width: 76px; }
.bora-import__file { margin-top: 8px; }
.bora-import__file > span { flex: 1; text-overflow: ellipsis; white-space: nowrap; overflow: hidden; }
@media (prefers-reduced-motion: no-preference) {
  .bora-import__file { animation: bora-file-in 300ms var(--_ease); }
  @keyframes bora-file-in { from { opacity: 0; transform: translateY(-4px); } }
}
`;
