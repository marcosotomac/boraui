"use client";

import { useState, type CSSProperties } from "react";
import { AiLogo, type AiBrand } from "./ai-logo";
import { DeskFrame, DeskIcon, type DeskFrameProps } from "./desk-frame";
import { RollingNumber } from "./rolling-number";
import { feel } from "./touch-feel";

export type OpsMeasure = {
  id: string;
  label: string;
  /** One number for each hour. */
  values: number[];
  /** The part of each hour that went wrong. It hangs below the line. */
  bad?: number[];
  /** How the hours become one number. */
  by?: "sum" | "mean" | "last";
  format?: Intl.NumberFormatOptions;
  note: string;
  tone?: "good" | "bad";
};
export type OpsAgent = { id: string; name: string; brand: AiBrand; job: string; runs: number; cost: number; state: "working" | "waiting" | "stopped"; /** The last stretches: 1 went well, 0 did not, 0.5 was slow. */ beat: number[] };
export type AgentOpsScreenProps = {
  frame: Omit<DeskFrameProps, "children">;
  hours: string[];
  measures: OpsMeasure[];
  /** Things that happened at an hour and explain a change. */
  marks?: { hour: number; label: string }[];
  agents: OpsAgent[];
  /** Why runs failed. */
  reasons: { label: string; count: number; /** What fixes it. */ fix?: string }[];
  feed: { id: string; agent: string; text: string; time: string; tone?: "good" | "bad" | "wait" }[];
  onToggle?: (agent: string, working: boolean) => void;
  onFix?: (reason: string) => void | Promise<void>;
};

const WORD = { working: "Working", waiting: "Needs you", stopped: "Stopped" }, TONE = { working: "good", waiting: "wait", stopped: undefined }, UP = 12, DOWN = 4;

/** A shift of agents, counted in beads. What went well stacks up, what failed hangs below, and each number opens its own hours. */
export function AgentOpsScreen({ frame, hours, measures, marks = [], agents, reasons, feed, onToggle, onFix }: AgentOpsScreenProps) {
  const [id, setId] = useState(measures[0].id), [over, setOver] = useState<number>(), [off, setOff] = useState<Record<string, boolean>>({}), [fixed, setFixed] = useState<Record<string, "busy" | "done">>({});
  const one = measures.find((item) => item.id === id)!, show = (item: OpsMeasure, n: number) => new Intl.NumberFormat("en-US", item.format).format(n), whole = (item: OpsMeasure) => item.by === "last" ? item.values.at(-1)! : item.values.reduce((a, b) => a + b, 0) / (item.by === "mean" ? item.values.length : 1);
  const top = Math.max(...one.values), bead = top / UP, low = Math.max(...(one.bad ?? [0])), hang = low / DOWN || 1, all = reasons.reduce((sum, item) => sum + (fixed[item.label] === "done" ? 0 : item.count), 0), most = Math.max(...reasons.map((item) => item.count));
  async function fix(label: string) { feel("tap"); setFixed((was) => ({ ...was, [label]: "busy" })); try { await onFix?.(label); feel("done"); setFixed((was) => ({ ...was, [label]: "done" })); } catch { feel("wrong"); setFixed(({ [label]: _, ...rest }) => rest); } }
  return (
    <DeskFrame {...frame}>
      <style href="bora-agent-ops-screen" precedence="default">
        {css}
      </style>
      <div className="bora-shift">
        <section className="bora-shift__main" aria-label="Hour by hour">
          <div className="bora-shift__tabs" role="tablist" aria-label="What to look at">{measures.map((item, i) => <button key={item.id} type="button" role="tab" id={`shift-${item.id}`} aria-selected={item.id === id} tabIndex={item.id === id ? 0 : -1} onClick={() => { feel("tick"); setId(item.id); }} onKeyDown={(event) => { const by = { ArrowRight: 1, ArrowLeft: -1 }[event.key]; if (!by) return; event.preventDefault(); const next = measures[(i + by + measures.length) % measures.length]; setId(next.id); document.getElementById(`shift-${next.id}`)?.focus(); }}><span>{item.label}</span><strong><RollingNumber value={over !== undefined && item.id === id ? item.values[over] : whole(item)} format={item.format} /></strong><small data-tone={item.tone}>{over !== undefined && item.id === id ? `At ${hours[over]}` : item.note}</small></button>)}</div>
          <div key={id} className="bora-shift__beads" data-hang={one.bad ? "" : undefined} role="img" aria-label={`${one.label} by hour. The most was ${show(one, top)} at ${hours[one.values.indexOf(top)]}.${low ? ` The worst hour was ${hours[one.bad!.indexOf(low)]}, with ${low} that failed.` : ""}`} style={{ "--cols": hours.length } as CSSProperties} onPointerLeave={() => setOver(undefined)} onPointerMove={(event) => { const box = event.currentTarget.getBoundingClientRect(); setOver(Math.max(0, Math.min(hours.length - 1, Math.floor(((event.clientX - box.left) / box.width) * hours.length)))); }}>
            {hours.map((hour, h) => { const up = Math.max(1, Math.round(one.values[h] / bead)), down = one.bad ? Math.ceil(one.bad[h] / hang) : 0, mark = marks.find((item) => item.hour === h); return <div key={hour} data-over={over === h || undefined} data-off={(over !== undefined && over !== h) || undefined}>
              <span>{Array.from({ length: UP }, (_, i) => <i key={i} data-on={UP - i <= up || undefined} style={{ "--late": `${h * 12 + (UP - i) * 16}ms` } as CSSProperties} />)}</span>
              {one.bad && <span data-bad="">{Array.from({ length: DOWN }, (_, i) => <i key={i} data-on={i < down || undefined} style={{ "--late": `${200 + h * 12 + i * 30}ms` } as CSSProperties} />)}</span>}
              <small>{h % 3 === 0 ? hour : ""}</small>{mark && <em data-end={h > hours.length * 0.7 || undefined}>{mark.label}</em>}</div>; })}
          </div>
          <p className="bora-shift__key">{over === undefined ? <><span><i />{one.label}, about {new Intl.NumberFormat("en-US", { ...one.format, minimumFractionDigits: undefined, maximumFractionDigits: undefined, maximumSignificantDigits: 2 }).format(bead)} in each bead</span>{one.bad && <span><i data-bad="" />Failed</span>}</> : <span>{hours[over]}: {show(one, one.values[over])}{one.bad ? `, ${one.bad[over]} failed` : ""}</span>}</p>
        </section>
        <div className="bora-shift__low">
          <section className="bora-desk__card" aria-label="Agents"><header><h3>Agents</h3><span>{agents.filter((item) => !(off[item.id] ?? item.state === "stopped")).length} of {agents.length} on the shift</span></header>
            <ul className="bora-shift__agents">{agents.map((item) => { const rest = off[item.id] ?? item.state === "stopped", state = rest ? "stopped" : item.state === "stopped" ? "working" : item.state; return <li key={item.id} data-rest={rest || undefined}><span className="bora-shift__logo"><AiLogo brand={item.brand} size={19} label={null} /></span><p><strong>{item.name}</strong><span>{item.job}</span></p><span className="bora-shift__beat" role="img" aria-label={`${item.beat.filter((n) => n === 1).length} of the last ${item.beat.length} stretches went well`}>{item.beat.map((n, i) => <i key={i} data-n={n} />)}</span><b>{item.runs.toLocaleString("en-US")}<small> runs</small></b><b>${item.cost.toFixed(2)}</b><span className="bora-desk__state" data-tone={TONE[state]}>{WORD[state]}</span><button type="button" aria-label={`${rest ? "Start" : "Stop"} ${item.name}`} onClick={() => { feel("tap"); setOff((was) => ({ ...was, [item.id]: !rest })); onToggle?.(item.id, rest); }}><svg viewBox="0 0 14 14" width="13" height="13" fill="currentColor" aria-hidden="true">{rest ? <path d="M4 2.2v9.6a.8.8 0 0 0 1.2.7l7.4-4.8a.8.8 0 0 0 0-1.4L5.2 1.5A.8.8 0 0 0 4 2.2Z" /> : <><rect x="3" y="2" width="3" height="10" rx="1" /><rect x="8" y="2" width="3" height="10" rx="1" /></>}</svg></button></li>; })}</ul></section>
          <div className="bora-shift__side">
            <section className="bora-desk__card" aria-label="Why they failed"><header><h3>Why they failed</h3><span>{all} runs</span></header><ul className="bora-shift__why">{reasons.map((item) => { const how = fixed[item.label]; return <li key={item.label} data-done={how === "done" || undefined}><p><strong>{item.label}</strong><span>{item.count}</span></p><i style={{ width: `${how === "done" ? 0 : (item.count / most) * 100}%` }} />{item.fix && <button type="button" disabled={!!how} onClick={() => fix(item.label)}>{how === "done" ? <><DeskIcon name="check" size={14} />Done, and tried again</> : how ? "Working on it…" : item.fix}</button>}</li>; })}</ul></section>
            <section className="bora-desk__card" aria-label="Right now"><header><h3>Right now</h3></header><ol className="bora-shift__feed" aria-live="polite">{feed.slice(0, 3).map((item) => <li key={item.id} data-tone={item.tone}><p><strong>{item.agent}</strong> {item.text}</p><time>{item.time}</time></li>)}</ol></section>
          </div>
        </div>
      </div>
    </DeskFrame>
  );
}

const css = `
.bora-shift { display: grid; gap: 14px; padding: 4px 22px 20px; } .bora-shift__main { border-radius: 21px; box-shadow: 0 0 0 1px var(--_edge); }
.bora-shift__tabs { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 4px; padding: 5px; } .bora-shift__tabs button { display: grid; padding: 11px 15px 12px; border-radius: 17px; transition: background-color 280ms; } .bora-shift__tabs button:hover { background: color-mix(in srgb, var(--_ink) 3%, transparent); } .bora-shift__tabs button[aria-selected="true"] { background: var(--_subtle); } .bora-shift__tabs :is(span, small) { color: var(--_muted); font-size: 13px; } .bora-shift__tabs strong { font-size: 27px; letter-spacing: -0.04em; line-height: 36px; } .bora-shift__tabs strong span { color: var(--_ink); font-size: inherit; } .bora-shift__tabs small[data-tone="good"] { color: var(--_success); } .bora-shift__tabs small[data-tone="bad"] { color: var(--_danger); }
.bora-shift__beads { display: grid; grid-template-columns: repeat(var(--cols), minmax(0, 1fr)); padding: 26px 16px 0; } .bora-shift__beads > div { position: relative; min-width: 0; display: grid; justify-items: center; border-radius: 9px; transition: opacity 240ms; } .bora-shift__beads > div[data-off] { opacity: 0.42; } .bora-shift__beads span { display: grid; gap: 4px; } .bora-shift__beads span[data-bad] { margin-top: 7px; padding-top: 7px; border-top: 1px solid var(--_line); } .bora-shift__beads i { width: 9px; height: 9px; border-radius: 50%; background: color-mix(in srgb, var(--_ink) 5.5%, transparent); } .bora-shift__beads i[data-on] { background: var(--_accent); animation: bora-shift-drop 620ms var(--late) cubic-bezier(0.3, 1.25, 0.5, 1) backwards; } .bora-shift__beads [data-bad] i:not([data-on]) { opacity: 0.5; } .bora-shift__beads [data-bad] i[data-on] { background: var(--_danger); animation-name: bora-shift-hang; } .bora-shift__beads small { display: flex; justify-content: center; width: 0; height: 26px; padding-top: 8px; color: var(--_muted); font-size: 12px; white-space: nowrap; }
.bora-shift__beads em { position: absolute; top: -20px; left: 0; bottom: 26px; padding-left: 7px; border-left: 1.5px dashed var(--_line); color: var(--_ink); font-size: 12px; font-style: normal; font-weight: 500; line-height: 13px; white-space: nowrap; pointer-events: none; } .bora-shift__beads em[data-end] { right: 100%; left: auto; padding: 0 7px 0 0; border: 0; border-right: 1.5px dashed var(--_line); }
.bora-shift__key { display: flex; gap: 18px; min-height: 19px; padding: 9px 20px 15px !important; color: var(--_muted); } .bora-shift__key span { display: flex; align-items: center; gap: 8px; } .bora-shift__key i { flex: none; width: 9px; height: 9px; border-radius: 50%; background: var(--_accent); } .bora-shift__key i[data-bad] { background: var(--_danger); }
.bora-shift__low { display: grid; grid-template-columns: minmax(0, 1fr) 316px; align-items: start; gap: 14px; } .bora-shift__side { display: grid; gap: 14px; min-width: 0; }
.bora-shift__agents li { display: grid; grid-template-columns: 34px minmax(0, 1.5fr) minmax(90px, 1fr) 82px 52px 92px 32px; align-items: center; gap: 12px; min-height: 54px; transition: opacity 320ms; } .bora-shift__agents li + li { border-top: 1px solid var(--_hair); } .bora-shift__agents li[data-rest] > :is(.bora-shift__logo, .bora-shift__beat) { opacity: 0.45; } .bora-shift__agents li[data-rest] :is(strong, b) { color: var(--_muted); } .bora-shift__logo { display: grid; place-items: center; width: 34px; height: 34px; border-radius: 11px; background: var(--_subtle); } .bora-shift__agents p { display: grid; } .bora-shift__agents p span { overflow: hidden; color: var(--_muted); text-overflow: ellipsis; white-space: nowrap; } .bora-shift__agents b { font-weight: 500; text-align: right; white-space: nowrap; } .bora-shift__agents b small { color: var(--_muted); font-size: inherit; font-weight: 440; }
.bora-shift__beat { display: flex; gap: 2.5px; } .bora-shift__beat i { flex: 1; max-width: 5px; height: 20px; border-radius: 2px; background: color-mix(in srgb, var(--_success) 68%, var(--_surface)); } .bora-shift__beat i[data-n="0"] { background: var(--_danger); } .bora-shift__beat i[data-n="0.5"] { background: #e2a043; }
.bora-shift__agents button { display: grid; place-items: center; width: 32px; height: 32px; border-radius: 50%; color: var(--_muted); transition: background-color 220ms, color 220ms; } .bora-shift__agents button:hover { background: var(--_subtle); color: var(--_ink); }
.bora-shift__why { display: grid; gap: 12px; } .bora-shift__why p { display: flex; justify-content: space-between; } .bora-shift__why strong { font-weight: 500; } .bora-shift__why p span { color: var(--_muted); } .bora-shift__why > li > i { display: block; height: 6px; margin: 5px 0 4px; border-radius: 3px; background: color-mix(in srgb, var(--_danger) 78%, var(--_surface)); transition: width 800ms var(--_ease); } .bora-shift__why li[data-done] p { opacity: 0.5; } .bora-shift__why button { display: inline-flex; align-items: center; gap: 5px; min-height: 24px; color: var(--_muted); text-decoration: underline; text-decoration-color: var(--_line); text-underline-offset: 3px; } .bora-shift__why button:hover:not(:disabled) { color: var(--_ink); } .bora-shift__why button:disabled { text-decoration: none; cursor: default; } .bora-shift__why li[data-done] button { color: var(--_success); }
.bora-shift__feed { display: grid; gap: 10px; } .bora-shift__feed li { position: relative; display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 10px; padding-left: 16px; color: var(--_muted); animation: bora-shift-in 600ms var(--_ease); } .bora-shift__feed li::before { content: ""; position: absolute; top: 6px; left: 0; width: 7px; height: 7px; border-radius: 50%; background: var(--_tone, var(--_line)); } .bora-shift__feed strong { color: var(--_ink); font-weight: 520; } .bora-shift__feed time { font-size: 12.5px; }
@keyframes bora-shift-drop { from { opacity: 0; transform: translateY(-46px); } } @keyframes bora-shift-hang { from { opacity: 0; transform: translateY(-14px); } } @keyframes bora-shift-in { from { opacity: 0; filter: blur(5px); transform: translateY(-9px); } }
@container (max-width: 1080px) { .bora-shift__low { grid-template-columns: minmax(0, 1fr); } }
@container (max-width: 700px) { .bora-shift { padding: 4px 12px 14px; } .bora-shift__beads { padding: 26px 6px 0; } .bora-shift__beads i { width: 7px; height: 7px; } .bora-shift__beads em { font-size: 0; } .bora-shift__beads > div:nth-child(6n + 4) small { font-size: 0; } .bora-shift__agents li { grid-template-columns: 34px minmax(0, 1fr) 40px; gap: 0 12px; padding: 9px 0; } .bora-shift__agents li > :is(.bora-shift__logo, button) { grid-row: span 2; } .bora-shift__agents li > button { grid-area: 1 / 3 / 3; } .bora-shift__agents li > .bora-desk__state { grid-area: 2 / 2; color: var(--_muted); } .bora-shift__agents p span { display: none; } .bora-shift__agents li > :is(.bora-shift__beat, b) { display: none; } .bora-shift__agents button { width: 40px; height: 40px; } .bora-shift__why button { min-height: 32px; } .bora-shift__tabs { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (prefers-reduced-motion: reduce) { .bora-shift * { transition: none !important; animation: none !important; } }
`;
