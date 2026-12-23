"use client";

import { useRef, useState, type ReactNode } from "react";
import { AgentMark } from "./agent-mark";
import { AppLogo, type AppName } from "./app-logo";
import { AppShell, type AppShellProps } from "./app-shell";
import { Button } from "./button";
import { FolderNest, type FolderNestProps } from "./folder-nest";
import { SegmentedControl } from "./segmented-control";

export type WorkFile = {
  id: string;
  name: string;
  kind: "document" | "sheet" | "slides" | "image" | "pdf" | "design";
  /** Where it lives, to show its logo. */
  app?: AppName;
  /** The last one who touched it. */
  by: { name: string; agent?: boolean };
  /** "Rewrote the second page". It says more than a date. */
  did: string;
  /** The day it belongs to: "Today", "Monday". Files come newest first. */
  day: string;
  /** A picture of the first page. Without it, the file draws its own kind. */
  preview?: ReactNode;
};

export type FilesScreenProps = {
  /** Everything App Shell needs except its title and content. */
  shell: Omit<AppShellProps, "title" | "actions" | "children" | "panel" | "panelLabel">;
  folders: (Omit<FolderNestProps, "onOpen" | "className"> & { id: string })[];
  files: WorkFile[];
  onOpenFolder: (id: string) => void;
  onOpenFile: (id: string) => void;
  onNewFolder: () => void;
  /** Receives files dropped anywhere on the page, or chosen with the button. */
  onUpload: (files: File[]) => void;
  className?: string;
};

/** Everything people and agents have made, told by day and by who touched it last. */
export function FilesScreen({ shell, folders, files, onOpenFolder, onOpenFile, onNewFolder, onUpload, className }: FilesScreenProps) {
  const [query, setQuery] = useState("");
  const [who, setWho] = useState<"all" | "agents" | "people">("all");
  const [list, setList] = useState(false);
  const [over, setOver] = useState(0);
  const picker = useRef<HTMLInputElement>(null);
  const needle = query.trim().toLowerCase();
  const shown = files.filter((file) => (who === "all" || (who === "agents") === Boolean(file.by.agent)) && `${file.name} ${file.by.name} ${file.did}`.toLowerCase().includes(needle));
  const nests = needle ? folders.filter((folder) => folder.name.toLowerCase().includes(needle)) : folders;
  const days = [...new Set(shown.map((file) => file.day))];
  const carries = (event: React.DragEvent) => event.dataTransfer.types.includes("Files");

  return (
    <AppShell {...shell} title="Files" className={className} actions={<Button size="sm" variant="secondary" onClick={() => picker.current?.click()}>Upload</Button>}>
      <style href="bora-files-screen" precedence="default">
        {css}
      </style>
      <div
        className="bora-files"
        onDragEnter={(event) => carries(event) && setOver((n) => n + 1)}
        onDragLeave={(event) => carries(event) && setOver((n) => Math.max(0, n - 1))}
        onDragOver={(event) => carries(event) && event.preventDefault()}
        onDrop={(event) => { if (!carries(event)) return; event.preventDefault(); setOver(0); onUpload([...event.dataTransfer.files]); }}
      >
        <input ref={picker} type="file" multiple hidden onChange={(event) => { if (event.target.files?.length) onUpload([...event.target.files]); event.target.value = ""; }} />
        <div className="bora-files__bar">
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a file, or who worked on it" aria-label="Find a file" />
          <SegmentedControl label="Made by" value={who} onChange={setWho} options={[{ value: "all", label: "Everyone" }, { value: "agents", label: "Agents" }, { value: "people", label: "People" }]} />
        </div>
        {who === "all" && (nests.length > 0 || !needle) && (
          <section aria-label="Folders">
            <h3>Folders</h3>
            <ul className="bora-files__nests">
              {nests.map(({ id, ...folder }) => <li key={id}><FolderNest {...folder} onOpen={() => onOpenFolder(id)} /></li>)}
              {!needle && <li><button type="button" className="bora-files__new" onClick={onNewFolder}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.600" strokeLinecap="round" aria-hidden="true"><path d="M5 12.400c4.500-1 9.500.4 14-.6M11.700 5c1 4.500-.4 9.500.6 14" /></svg>New folder</button></li>}
            </ul>
          </section>
        )}
        <section aria-label="Recent work">
          <div className="bora-files__head">
            <h3>Recent work</h3>
            <button type="button" aria-pressed={list} onClick={() => setList(!list)}>{list ? "Show pages" : "Show as a list"}</button>
          </div>
          {days.map((day) => (
            <div key={day} className="bora-files__day">
              <h4>{day}</h4>
              <ul data-list={list || undefined}>
                {shown.filter((file) => file.day === day).map((file) => (
                  <li key={file.id}>
                    <button type="button" className="bora-files__file" onClick={() => onOpenFile(file.id)}>
                      {!list && <span className="bora-files__page" data-kind={file.kind} aria-hidden="true">{file.preview ?? <Sketch kind={file.kind} />}</span>}
                      <span className="bora-files__name">{file.app && <AppLogo app={file.app} size={18} label={null} />}<b>{file.name}</b></span>
                      <span className="bora-files__by">{file.by.agent && <AgentMark name={file.by.name} size={20} label={null} />}<span>{file.by.name}. {file.did}</span></span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          {shown.length === 0 && <p className="bora-files__none" role="status">{needle ? `Nothing matches “${query.trim()}”.` : "Nothing here yet. Drop a file to begin."}</p>}
        </section>
        {over > 0 && <div className="bora-files__drop" aria-hidden="true"><span>Let go and we’ll catch it</span></div>}
      </div>
    </AppShell>
  );
}

/** The first page of each kind of file, in a few strokes. */
function Sketch({ kind }: { kind: WorkFile["kind"] }) {
  return (
    <svg viewBox="0 0 160 112" preserveAspectRatio="xMidYMid slice">
      {kind === "document" && <><path className="ink" d="M46 26h42" /><path d="M46 43c23-2 45 2 68 0M46 54c23 2 40-2 64 0M46 65c20-2 42 2 68 0M46 76c12 1 22-1 32 0M46 93c23-2 45 2 68 0" /></>}
      {kind === "pdf" && <><path className="tint" d="M46 22h68v34H46z" /><path d="M46 70c23-2 45 2 68 0M46 81c23 2 40-2 64 0M46 92c12-1 22 1 32 0" /></>}
      {kind === "sheet" && <><path className="tint" d="M36 24h88v15H36z" /><path className="tint" d="M96 54h28v15H96z" /><path d="M36 24v76M66 24v76M96 24v76M124 24v76M36 39h88M36 54h88M36 69h88M36 84h88" /></>}
      {kind === "slides" && <><path className="tint" d="M38 26h84v48H38z" /><path className="ink" d="M48 40h34" /><path d="M48 52c12-1 18 1 26 0M38 88h24M68 88h24M98 88h24" /></>}
      {kind === "image" && <><path className="tint" d="M0 0h160v112H0z" /><circle className="sun" cx="112" cy="36" r="13" /><path className="hill" d="M0 82c40-34 62-12 88-20s44-16 72-4v54H0Z" /></>}
      {kind === "design" && <><path className="tint" d="M36 30h40v52H36z" /><path className="ink" d="M90 32c20 0 32 10 32 24S110 82 90 82Z" /><path d="M46 94h70" /></>}
    </svg>
  );
}

const css = `
.bora-files {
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
:where(.dark, [data-theme="dark"]) .bora-files {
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
.bora-files { position: relative; box-sizing: border-box; min-height: 100%; padding: 10px clamp(14px, 3cqw, 36px) 48px; color: var(--_ink); font-size: 14px; line-height: 20px; }
.bora-files :is(h3, h4) { margin: 0; font-weight: 550; letter-spacing: -0.012em; }
.bora-files h3 { font-size: 17px; line-height: 24px; letter-spacing: -0.02em; }
.bora-files h4 { margin-bottom: 12px; color: var(--_muted); font-size: 13px; font-weight: 400; }
.bora-files ul { margin: 0; padding: 0; color: inherit; list-style: none; }
.bora-files li { min-width: 0; margin: 0; }
.bora-files > section { margin-top: 32px; }
.bora-files__bar { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
.bora-files__bar > input { box-sizing: border-box; flex: 1 1 240px; height: 40px; margin: 0; padding: 0 15px; border: 0; border-radius: 17px 6px 17px 6px; outline: 0; background: var(--_subtle); color: inherit; font: inherit; }
.bora-files__bar > input::placeholder { color: var(--_muted); opacity: 1; }
.bora-files__bar > input:focus-visible { outline: 2px solid var(--_focus); }
.bora-files__nests { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(172px, 44%), 1fr)); gap: 24px clamp(12px, 2cqw, 20px); padding-top: 26px !important; }
.bora-files__new { display: grid; place-content: center; justify-items: center; gap: 8px; box-sizing: border-box; width: 100%; height: 128px; margin: 0; padding: 0; border: 1.500px dashed color-mix(in srgb, var(--_line) 55%, transparent); border-radius: 26px 10px 14px 14px; background: none; color: var(--_muted); font: inherit; cursor: pointer; transition: border-radius 420ms var(--_ease), color 200ms; }
.bora-files__new svg { width: 24px; height: 24px; }
.bora-files__head { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 18px; }
.bora-files__head > button { min-height: 34px; margin: 0; padding: 0 12px; border: 0; border-radius: 14px 5px 14px 5px; background: none; color: var(--_muted); font: inherit; font-size: 13px; cursor: pointer; }
.bora-files button:focus-visible { outline: 2px solid var(--_focus); outline-offset: 3px; }
.bora-files__day { margin-bottom: 30px; }
.bora-files__day > ul { display: grid; grid-template-columns: repeat(auto-fill, minmax(206px, 1fr)); gap: 22px 18px; }
.bora-files__day > ul[data-list] { display: block; }
.bora-files__file { display: grid; grid-template-columns: minmax(0, 1fr); gap: 2px; box-sizing: border-box; width: 100%; margin: 0; padding: 0; border: 0; border-radius: 24px 8px 10px 10px; background: none; color: inherit; font: inherit; text-align: start; cursor: pointer; }
.bora-files__page { display: grid; height: 134px; margin-bottom: 9px; overflow: hidden; border-radius: 24px 8px 24px 8px; background: var(--_subtle); transition: border-radius 460ms var(--_ease), background-color 260ms; }
.bora-files__page > * { width: 100%; height: 100%; min-height: 0; object-fit: cover; }
.bora-files__page svg { fill: none; stroke: var(--_line); stroke-linecap: round; stroke-linejoin: round; stroke-width: 1.600; stroke-opacity: 0.6; transition: transform 620ms var(--_ease); }
.bora-files__page svg .ink { stroke: var(--_ink); stroke-opacity: 1; stroke-width: 3; }
.bora-files__page { --_tint: #3b7dd8; }
.bora-files__page[data-kind="sheet"] { --_tint: #1c9a63; }
.bora-files__page[data-kind="slides"] { --_tint: #c8812b; }
.bora-files__page[data-kind="pdf"] { --_tint: #d2574c; }
.bora-files__page[data-kind="design"] { --_tint: #8a63d8; }
.bora-files__page svg .tint { fill: color-mix(in oklab, var(--_tint) 22%, var(--_surface)); stroke: none; }
.bora-files__page svg .sun { fill: #ffd98a; stroke: none; }
.bora-files__page svg .hill { fill: color-mix(in oklab, var(--_tint) 62%, var(--_surface)); stroke: none; }
.bora-files__name, .bora-files__by { display: flex; align-items: center; gap: 8px; min-width: 0; }
.bora-files__name > b, .bora-files__by > span:last-child { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bora-files__name > b { font-weight: 550; letter-spacing: -0.012em; }
.bora-files__by { min-height: 22px; color: var(--_muted); font-size: 13px; }
[data-list] > li > .bora-files__file { grid-template-columns: minmax(0, 1fr) minmax(0, 1.200fr); align-items: center; gap: 16px; min-height: 46px; padding-inline: 12px; border-radius: 16px 6px 16px 6px; }
.bora-files__none { margin: 0; padding: 34px 0; color: var(--_muted); text-align: center; }
.bora-files__drop { position: absolute; z-index: 2; inset: 4px 12px 12px; border: 2px dashed var(--_focus); border-radius: 34px 12px 34px 12px; background: color-mix(in srgb, var(--_surface) 90%, var(--_focus)); pointer-events: none; }
.bora-files__drop > span { position: sticky; top: 45%; display: block; font-size: 21px; font-weight: 500; line-height: 120px; letter-spacing: -0.03em; text-align: center; }
@media (hover: hover) {
  .bora-files__file:hover .bora-files__page { border-radius: 12px 26px 12px 26px; }
  .bora-files__file:hover .bora-files__page svg { transform: scale(1.06) rotate(-1deg); }
  [data-list] > li > .bora-files__file:hover { background: var(--_subtle); }
  .bora-files__new:hover { border-radius: 14px 26px 14px 14px; color: var(--_ink); }
  .bora-files__head > button:hover { background: var(--_subtle); color: var(--_ink); }
}
@media (pointer: coarse) { .bora-files__head > button { min-height: 44px; } .bora-files__bar > input { height: 44px; } }
@media (prefers-reduced-motion: reduce) { .bora-files * { transition: none !important; } }
`;
