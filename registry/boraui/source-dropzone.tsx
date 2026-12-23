"use client";

import { useId, useRef, useState } from "react";
import { AgentIcon } from "./agent-icon";

export type SourceDropzoneProps = {
  /** Receives the accepted documents. File contents stay local. */
  onFiles: (files: File[]) => void;
  /** Extensions including the leading dot. */
  extensions?: string[];
  /** Remaining slots in the current batch. */
  limit?: number;
  disabled?: boolean;
  className?: string;
};

export function SourceDropzone({ onFiles, extensions = [".pdf", ".md", ".txt"], limit = 8, disabled, className }: SourceDropzoneProps) {
  const picker = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [error, setError] = useState("");
  const hint = useId();
  const types = extensions.map((s) => s.trim().toLowerCase()).filter((s) => s.startsWith(".") && s.length > 1);
  const capacity = Number.isFinite(limit) ? Math.max(0, Math.floor(limit)) : 0;

  function add(list: FileList | null) {
    setOver(false);
    if (disabled || !list?.length) return;
    const files = Array.from(list).filter((file) => types.some((type) => file.name.toLowerCase().endsWith(type)));
    const issues = [];
    if (files.length < list.length) issues.push("Unsupported files were left out.");
    if (files.length > capacity) issues.push("The batch is full. Extra files were left out.");
    setError(issues.join(" "));
    if (files.length && capacity) onFiles(files.slice(0, capacity));
  }

  return (
    <div className={className ? `bora-drop ${className}` : "bora-drop"}>
      <style href="bora-drop" precedence="default">{css}</style>
      <input hidden type="file" multiple ref={picker} accept={types.join(",")} disabled={disabled || !capacity}
        onChange={(e) => { add(e.currentTarget.files); e.currentTarget.value = ""; }} />
      <button type="button" aria-describedby={hint} data-over={over || undefined} disabled={disabled || !capacity}
        onClick={() => picker.current?.click()}
        onDragOver={(e) => {
          if (!e.dataTransfer.types.includes("Files")) return;
          e.preventDefault();
          setOver(!disabled && capacity > 0);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); add(e.dataTransfer.files); }}>
        <span><AgentIcon name="ingest" size={24} /></span>
        {capacity ? (over ? "Release to add sources" : "Drop sources or browse") : "Batch full"}
        <small id={hint}>{types.join(" · ")}</small>
      </button>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}

const css = `
.bora-drop {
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
:where(.dark, [data-theme="dark"]) .bora-drop {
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
.bora-drop { width: 100%; font-size: 14px; }
.bora-drop button { width: 100%; display: grid; justify-items: center; gap: 4px; padding: 24px 12px; border-radius: var(--_radius-card); color: var(--_ink); border: 1px dashed var(--_line); background: var(--_surface); font: inherit; font-weight: 500; cursor: pointer; transition: background 200ms, border-color 200ms; }
.bora-drop button:disabled { cursor: default; color: var(--_muted); }
.bora-drop button:focus-visible { outline: 2px solid var(--_focus); outline-offset: 3px; }
.bora-drop button > * { pointer-events: none; }
.bora-drop button span { display: grid; place-items: center; margin-bottom: 8px; width: 44px; height: 44px; border-radius: 15px; box-shadow: var(--_shadow); background: var(--_surface); transition: transform 400ms var(--_ease); }
.bora-drop button:is(:hover:not(:disabled),[data-over]) { background: color-mix(in srgb,var(--_chart) 5%,var(--_surface)); border-color: var(--_focus); }
.bora-drop button:is(:hover:not(:disabled),[data-over]) span { transform: translateY(-3px) rotate(-6deg); }
.bora-drop small { font-size: 13px; font-weight: 400; color: var(--_muted); overflow-wrap: anywhere; }
.bora-drop p { margin: 8px 0 0; color: var(--_danger); }
@media (prefers-reduced-motion: reduce) { .bora-drop button, .bora-drop button span { transition: none; } }
`;
