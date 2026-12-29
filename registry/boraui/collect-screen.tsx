"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { DeskFrame, DeskIcon, type DeskFrameProps } from "./desk-frame";
import { PersonMark } from "./person-mark";
import { RollingNumber } from "./rolling-number";
import { SegmentedControl } from "./segmented-control";
import { feel } from "./touch-feel";

export type CollectInvoice = {
  id: string;
  customer: string;
  amount: number;
  /** When it is due, or how late it is. */
  due: string;
  state: "late" | "promised" | "paid";
  /** Two or three facts that help to write. */
  facts?: [name: string, value: string][];
  /** The two ways to ask. Leave it out when there is nothing to ask. */
  draft?: { warm: string; firm: string };
};
export type CollectScreenProps = {
  frame: Omit<DeskFrameProps, "children">;
  /** Money by week: what came in, what they promised and what is only planned. */
  weeks: { label: string; paid: number; promised?: number; planned?: number }[];
  /** Which of the weeks is this one. */
  now: number;
  goal: number;
  figures: { label: string; value: string; note: string; tone?: "good" | "bad" }[];
  invoices: CollectInvoice[];
  onSend: (invoice: string, text: string) => void | Promise<void>;
  sendLabel?: string;
};

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const WORD = { late: "Late", promised: "Promised", paid: "Paid" };

/** Who owes you, and the letter already written. Point at a week to read it, pick an invoice and the draft changes with it. */
export function CollectScreen({ frame, weeks, now, goal, figures, invoices, onSend, sendLabel = "Send it" }: CollectScreenProps) {
  const [over, setOver] = useState<number>(), [pick, setPick] = useState(invoices[0]?.id), [show, setShow] = useState<"open" | "all">("open"), [voice, setVoice] = useState<"warm" | "firm">("warm");
  const [texts, setTexts] = useState<Record<string, string>>({}), [sent, setSent] = useState<Record<string, "busy" | "sent">>({}), [wrong, setWrong] = useState("");
  const week = weeks[over ?? now], top = Math.max(...weeks.map((one) => one.paid + (one.promised ?? 0) + (one.planned ?? 0))) * 1.1, unit = 10 ** Math.floor(Math.log10(top)), step = [0.5, 1, 2, 2.5, 5].map((n) => n * unit).find((n) => top / n <= 3.6)!, lines = Array.from({ length: Math.floor(top / step) + 1 }, (_, i) => i * step);
  const list = invoices.filter((one) => show === "all" || one.state !== "paid"), one = invoices.find((item) => item.id === pick) ?? list[0], key = `${one?.id}${voice}`, text = texts[key] ?? one?.draft?.[voice] ?? "", drafts = invoices.filter((item) => item.draft);
  const main = week.paid || week.promised || week.planned || 0;
  async function send() {
    feel("tap"); setWrong(""); setSent({ ...sent, [one.id]: "busy" });
    try { await onSend(one.id, text); feel("done"); setSent((was) => ({ ...was, [one.id]: "sent" })); } catch (error) { setSent(({ [one.id]: _, ...rest }) => rest); setWrong(error instanceof Error ? error.message : "It didn’t go out."); }
  }
  return (
    <DeskFrame {...frame}>
      <style href="bora-collect-screen" precedence="default">
        {css}
      </style>
      <div className="bora-collect">
        <div className="bora-collect__top">
          <div><p>{over === undefined || over === now ? "Collected this week" : over < now ? `Collected, week of ${week.label}` : `Expected, week of ${week.label}`}</p><strong><RollingNumber value={main} format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }} /></strong><span>of {money.format(goal)}</span>
            <ul className="bora-collect__key"><li>Collected</li><li>Promised</li><li>Planned</li></ul></div>
          <dl>{figures.map((figure) => <div key={figure.label}><dt>{figure.label}</dt><dd>{figure.value}</dd><dd data-tone={figure.tone}>{figure.note}</dd></div>)}</dl>
        </div>
        <div className="bora-collect__chart" onPointerLeave={() => setOver(undefined)}>
          {lines.map((line) => <p key={line} style={{ bottom: `calc(26px + (100% - 26px) * ${line / top})` }}><span>{line ? `$${line / 1000}k` : "0"}</span></p>)}
          <ol>{weeks.map((item, i) => {
            const due = item.promised ?? 0, plan = item.planned ?? 0;
            return <li key={item.label} data-now={i === now || undefined} data-over={i === over || undefined} onPointerEnter={() => setOver(i)}>
              <button type="button" aria-label={`Week of ${item.label}: ${money.format(item.paid)} collected, ${money.format(due)} promised, ${money.format(plan)} planned`} onFocus={() => setOver(i)} onBlur={() => setOver(undefined)}>
                <span style={{ "--i": i } as CSSProperties}><i data-kind="promised" style={{ height: `${(due / top) * 100}%` }} /><i data-kind="planned" style={{ height: `${(plan / top) * 100}%` }} /><i data-kind="paid" style={{ height: `${(item.paid / top) * 100}%` }} /></span>
              </button>
              {(i === over || (over === undefined && i === now)) && due + plan > 0 && <em style={{ bottom: `calc(26px + (100% - 26px) * ${(item.paid + due + plan) / top} + 9px)` }}>{money.format(due + plan)} to come</em>}
              <small>{item.label}</small></li>;
          })}</ol>
        </div>
        <div className="bora-collect__low">
          <div className="bora-collect__list">
            <div><h3>Invoices</h3><span>{list.length} of {invoices.length}</span><SegmentedControl label="Which invoices" value={show} onChange={setShow} options={[{ value: "open", label: "Open" }, { value: "all", label: "All" }]} /></div>
            <table><thead><tr><th scope="col">Customer</th><th scope="col">Invoice</th><th scope="col">Amount</th><th scope="col">Due</th><th scope="col">Status</th></tr></thead>
              <tbody>{list.map((item) => { const state = sent[item.id] === "sent" && item.state === "late" ? "asked" : item.state; return (
                <tr key={item.id} data-on={item.id === one?.id || undefined} onClick={() => { feel("tick"); setPick(item.id); setWrong(""); }}>
                  <th scope="row"><button type="button" aria-pressed={item.id === one?.id}><PersonMark name={item.customer} size={26} label={null} />{item.customer}</button></th><td>{item.id}</td><td>{money.format(item.amount)}</td><td data-late={item.state === "late" || undefined}>{item.due}</td><td><span data-state={state}>{state === "asked" ? "Asked" : WORD[item.state]}</span></td></tr>); })}</tbody></table>
          </div>
          {one && <section className="bora-collect__draft" aria-label="Reminder"><header><DeskIcon name="send" /><h3>{one.draft ? "Reminder, already written" : "Nothing to ask"}</h3>{one.draft && <span>{drafts.indexOf(one) + 1} of {drafts.length}</span>}</header>
            <div key={one.id}><p className="bora-collect__who"><PersonMark name={one.customer} size={36} label={null} /><span><strong>{one.customer}</strong>{one.id}, {money.format(one.amount)}</span><b data-late={one.state === "late" || undefined}>{one.due}</b></p>
              {one.draft ? <textarea key={key} aria-label="Message" rows={4} value={text} readOnly={!!sent[one.id]} onChange={(event) => setTexts({ ...texts, [key]: event.target.value })} /> : <p className="bora-collect__calm">{one.state === "paid" ? "They paid. A thank you is enough." : "They gave you a date. Wait for it."}</p>}
              {one.facts && <dl>{one.facts.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>}
              {one.draft && <footer><SegmentedControl label="Tone" value={voice} onChange={setVoice} options={[{ value: "warm", label: "Warm" }, { value: "firm", label: "Firm" }]} /><button type="button" className="bora-desk__btn" data-main="" disabled={!!sent[one.id] || !text.trim()} onClick={send}>{sent[one.id] === "sent" ? <><DeskIcon name="check" size={16} />Sent</> : sent[one.id] ? "Sending…" : sendLabel}</button></footer>}
              <p role="alert">{wrong}</p></div></section>}
        </div>
      </div>
    </DeskFrame>
  );
}

const css = `
.bora-collect { padding: 4px 22px 18px; }
.bora-collect__top { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 16px; }
.bora-collect__top > div > p { color: var(--_muted); }
.bora-collect__top > div > strong { font-size: 44px; font-weight: 560; letter-spacing: -0.05em; line-height: 50px; }
.bora-collect__top > div > span { margin-left: 8px; color: var(--_muted); font-size: 15px; }
.bora-collect .bora-collect__key { display: flex; gap: 16px; margin-top: 4px; }
.bora-collect__key li { display: flex; align-items: center; gap: 7px; color: var(--_muted); font-size: 12.5px; }
.bora-collect__key li::before { content: ""; width: 8px; height: 8px; border-radius: 3px; background: var(--_ink); }
.bora-collect__key li:nth-child(2)::before { background: var(--_accent); } .bora-collect__key li:nth-child(3)::before { background: color-mix(in srgb, var(--_accent) 30%, var(--_surface)); }
.bora-collect__top > dl { display: flex; align-self: start; padding: 13px 0; border-radius: 17px; background: var(--_subtle); }
.bora-collect__top > dl > div { min-width: 104px; padding: 0 20px; }
.bora-collect__top > dl > div + div { border-left: 1px solid var(--_hair); }
.bora-collect__top dt { color: var(--_muted); font-size: 12.5px; }
.bora-collect__top dd { font-size: 20px; font-weight: 550; letter-spacing: -0.03em; line-height: 27px; }
.bora-collect__top dd + dd { color: var(--_muted); font-size: 12.5px; font-weight: 450; letter-spacing: 0; line-height: 18px; }
.bora-collect dd[data-tone="bad"], .bora-collect [data-late] { color: var(--_danger); } .bora-collect dd[data-tone="good"] { color: var(--_success); }
.bora-collect__chart { position: relative; height: 214px; margin: 22px 0 18px; padding-left: 46px; }
.bora-collect__chart > p { position: absolute; left: 0; right: 0; height: 0; border-top: 1px dashed var(--_hair); }
.bora-collect__chart > p > span { position: absolute; top: -10px; left: 0; padding-right: 8px; background: var(--_surface); color: var(--_muted); font-size: 12px; }
.bora-collect__chart > ol { position: relative; display: flex; gap: clamp(3px, 1cqw, 12px); height: 100%; }
.bora-collect__chart li { position: relative; flex: 1; min-width: 0; border-radius: 12px; transition: background-color 260ms; }
.bora-collect__chart li[data-over] { background: linear-gradient(var(--_raise), transparent 92%); }
.bora-collect__chart li > button { position: absolute; inset: 0 0 26px; width: 100%; }
.bora-collect__chart li > button > span { position: absolute; inset: 0 14%; display: flex; flex-direction: column; justify-content: flex-end; transform-origin: 50% 100%; animation: bora-collect-up 900ms calc(var(--i) * 34ms) var(--_ease) backwards; }
.bora-collect__chart i { display: block; transition: background-color 300ms, height 700ms var(--_ease); }
.bora-collect__chart i:not([style*="height: 0%"]) { border-radius: 2px; }
.bora-collect__chart i[data-kind="paid"] { background: linear-gradient(color-mix(in srgb, var(--_ink) 20%, var(--_surface)), color-mix(in srgb, var(--_ink) 11%, var(--_surface))); }
.bora-collect__chart i[data-kind="promised"] { background: var(--_accent); } .bora-collect__chart i[data-kind="planned"] { background: color-mix(in srgb, var(--_accent) 24%, var(--_surface)); }
.bora-collect__chart i:first-child, .bora-collect__chart i[style*="height: 0%"] + i { border-radius: 8px 8px 2px 2px; }
.bora-collect__chart li:is([data-now], [data-over]) i[data-kind="paid"] { background: linear-gradient(color-mix(in srgb, var(--_ink) 78%, var(--_surface)), var(--_ink)); }
.bora-collect__chart small { position: absolute; bottom: 0; left: 50%; color: var(--_muted); font-size: 12px; white-space: nowrap; transform: translateX(-50%); }
.bora-collect__chart li:is([data-now], [data-over]) small { color: var(--_ink); font-weight: 550; }
.bora-collect__chart em { position: absolute; left: 50%; z-index: 2; padding: 4px 11px; border-radius: 13px; background: var(--_primary); color: var(--_on-primary); font-size: 12px; font-style: normal; font-weight: 520; white-space: nowrap; transform: translateX(-50%); animation: bora-collect-tip 420ms var(--_ease); pointer-events: none; }
.bora-collect__low { display: grid; grid-template-columns: minmax(0, 1fr) 342px; gap: 20px; padding-top: 16px; border-top: 1px solid var(--_hair); }
.bora-collect__list > div { display: flex; align-items: center; gap: 9px; min-height: 34px; margin-bottom: 8px; }
.bora-collect__list > div > span { flex: 1; color: var(--_muted); }
.bora-collect table { width: 100%; border-collapse: separate; border-spacing: 0; text-align: left; }
.bora-collect thead th { padding: 7px 10px; background: var(--_subtle); color: var(--_muted); font-size: 12.5px; font-weight: 450; } .bora-collect thead th:first-child { border-radius: 10px 0 0 10px; } .bora-collect thead th:last-child { border-radius: 0 10px 10px 0; }
.bora-collect :is(th, td):nth-child(3) { text-align: right; font-weight: 540; } .bora-collect thead th:nth-child(3) { font-weight: 450; }
.bora-collect tbody :is(th, td) { padding: 0 10px; height: 43px; border-bottom: 1px solid var(--_hair); cursor: pointer; transition: background-color 220ms; }
.bora-collect tbody td:nth-child(2) { color: var(--_muted); }
.bora-collect tbody tr:hover > * { background: color-mix(in srgb, var(--_ink) 2.5%, transparent); }
.bora-collect tbody tr[data-on] > * { background: var(--_raise); border-color: transparent; } .bora-collect tr[data-on] > :first-child { border-radius: 12px 0 0 12px; } .bora-collect tr[data-on] > :last-child { border-radius: 0 12px 12px 0; }
.bora-collect tbody th button { display: flex; align-items: center; gap: 10px; min-height: 40px; font-weight: 540; white-space: nowrap; }
.bora-collect td > span { display: inline-flex; align-items: center; gap: 7px; white-space: nowrap; }
.bora-collect td > span::before { content: ""; width: 7px; height: 7px; border-radius: 50%; background: #dd9a35; }
.bora-collect [data-state="late"]::before { background: var(--_danger); } .bora-collect [data-state="paid"]::before { background: var(--_success); } .bora-collect [data-state="asked"]::before { background: var(--_line); }
.bora-collect__draft { align-self: start; padding: 5px; border-radius: 21px; background: var(--_subtle); }
.bora-collect__draft > header { display: flex; align-items: center; gap: 8px; padding: 9px 13px 11px; color: var(--_accent); } .bora-collect__draft > header h3 { flex: 1; color: var(--_ink); } .bora-collect__draft > header span { color: var(--_muted); }
.bora-collect__draft > div { padding: 14px; border-radius: 17px; background: var(--_surface); box-shadow: 0 0 0 1px var(--_edge), 0 8px 18px -14px rgb(0 0 0 / 0.3); }
.bora-collect__who { display: flex; align-items: center; gap: 10px; animation: bora-collect-in 460ms var(--_ease); } .bora-collect__who > span { display: grid; flex: 1; color: var(--_muted); line-height: 17px; } .bora-collect__who strong { color: var(--_ink); font-size: 14px; }
.bora-collect__who > b { padding: 4px 10px; border-radius: 12px; background: var(--_subtle); font-size: 12px; font-weight: 520; white-space: nowrap; }
.bora-collect textarea, .bora-collect__calm { box-sizing: border-box; width: 100%; margin: 12px 0 9px !important; padding: 11px 13px !important; border: 0; border-radius: 13px; background: var(--_subtle); color: inherit; font: inherit; line-height: 20px; resize: none; field-sizing: content; animation: bora-collect-in 520ms 60ms var(--_ease) backwards; }
.bora-collect__draft dl > div { display: flex; justify-content: space-between; gap: 12px; padding: 4px 2px; } .bora-collect__draft dt { color: var(--_muted); } .bora-collect__draft dd { font-weight: 530; text-align: right; }
.bora-collect__draft footer { display: flex; align-items: center; justify-content: space-between; margin-top: 12px; }
.bora-collect [role="alert"] { color: var(--_danger); }
@keyframes bora-collect-up { from { transform: scaleY(0); } }
@keyframes bora-collect-tip { from { opacity: 0; transform: translate(-50%, 7px) scale(0.92); } }
@keyframes bora-collect-in { from { opacity: 0; filter: blur(5px); transform: translateY(7px); } }
@container (max-width: 1060px) { .bora-collect__low { grid-template-columns: minmax(0, 1fr); } }
@container (max-width: 620px) { .bora-collect { padding: 4px 14px 16px; } .bora-collect__top > dl { width: 100%; } .bora-collect__top > dl > div { flex: 1; min-width: 0; padding: 0 11px; } .bora-collect__top dd { font-size: 17px; } .bora-collect__chart li:not([data-now], [data-over], :first-child, :nth-child(5)) small { display: none; } .bora-collect__chart:has([data-over]) li[data-now]:not([data-over]) small { display: none; } .bora-collect tbody th button svg, .bora-collect__draft > header span { display: none; } .bora-collect :is(tbody, thead) :is(th, td) { padding-inline: 7px; } .bora-collect :is(td, thead th):is(:nth-child(2), :nth-child(4)) { display: none; } .bora-collect tbody th button { white-space: normal; } }
@media (prefers-reduced-motion: reduce) { .bora-collect * { transition: none !important; animation: none !important; } }
`;
