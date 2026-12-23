"use client";

import { useId, useState } from "react";
import { AgentMark } from "./agent-mark";
import { AppLogo, type AppName } from "./app-logo";
import { AppShell, type AppShellProps } from "./app-shell";
import { Button } from "./button";

export type Mail = {
  id: string;
  from: string;
  address: string;
  subject: string;
  time: string;
  /** Paragraphs. */
  body: string[];
  /** The mailbox it arrived in. */
  app: AppName;
  /** "you": only a person can answer. "ready": a reply is written. "done": the agent took care of it. */
  state: "you" | "ready" | "done";
  /** What the agent understood or did, continuing its name: "found the invoice in Stripe". */
  note: string;
  /** Replies to choose from, such as Short and Warm. */
  drafts?: { label: string; text: string }[];
};

export type MailScreenProps = {
  /** Everything App Shell needs except its title and content. */
  shell: Omit<AppShellProps, "title" | "actions" | "children" | "panel" | "panelLabel">;
  /** The agent that reads the mail first. */
  agent: string;
  mails: Mail[];
  /** Reject to keep the message where it was. */
  onSend: (id: string, text: string) => void | Promise<void>;
  /** Marks a message as handled without answering. */
  onDone: (id: string) => void;
  className?: string;
};

const GROUPS = [["you", "Only you can answer"], ["ready", "Ready to send"], ["done", "Handled"]] as const;

/** A mailbox somebody already went through: what needs you, what is written, what is done. */
export function MailScreen({ shell, agent, mails, onSend, onDone, className }: MailScreenProps) {
  const id = useId();
  const [openId, setOpenId] = useState(mails.find((mail) => mail.state !== "done")?.id);
  const [reading, setReading] = useState(false);
  const [texts, setTexts] = useState<Record<string, string>>({});
  const [leaving, setLeaving] = useState<string>();
  const [failed, setFailed] = useState<string>();
  const mail = mails.find((item) => item.id === openId);
  const text = mail ? texts[mail.id] ?? mail.drafts?.[0]?.text ?? "" : "";
  const following = (after: string) => mails.find((item) => item.id !== after && item.state !== "done")?.id ?? after;

  async function send(item: Mail) {
    setLeaving(item.id);
    setFailed(undefined);
    try {
      await onSend(item.id, text);
      setOpenId(following(item.id));
    } catch {
      setFailed(item.id);
    }
    setLeaving(undefined);
  }

  return (
    <AppShell {...shell} title="Mail" className={className ? `bora-mail-app ${className}` : "bora-mail-app"}>
      <style href="bora-mail-screen" precedence="default">
        {css}
      </style>
      <div className="bora-mail" data-reading={reading || undefined}>
        <nav aria-label="Messages">
          {GROUPS.map(([state, label]) => {
            const items = mails.filter((item) => item.state === state);
            return items.length > 0 && (
              <div key={state}>
                <p id={`${id}${state}`}>{label}<span>{items.length}</span></p>
                <ul aria-labelledby={`${id}${state}`}>
                  {items.map((item) => (
                    <li key={item.id}>
                      <button type="button" aria-current={item.id === openId || undefined} data-state={state} onClick={() => { setOpenId(item.id); setReading(true); }}>
                        <span><strong>{item.from}</strong><time>{item.time}</time></span>
                        <b>{item.subject}</b>
                        <span className="bora-mail__line"><AppLogo app={item.app} size={14} label={null} /><em>{state === "done" ? `${agent} ${item.note}` : item.body.join(" ")}</em></span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </nav>
        {mail && (
          <article key={mail.id} aria-labelledby={`${id}subject`} data-leaving={leaving === mail.id || undefined}>
            <button type="button" className="bora-mail__back" onClick={() => setReading(false)}>All mail</button>
            <h3 id={`${id}subject`}>{mail.subject}</h3>
            <p className="bora-mail__from"><AppLogo app={mail.app} size={18} /><span><strong>{mail.from}</strong> {mail.address}</span><time>{mail.time}</time></p>
            <div className="bora-mail__note"><AgentMark name={agent} size={40} label={null} status={leaving === mail.id ? "running" : mail.state === "you" ? "waiting" : "success"} /><p><strong>{agent}</strong> {mail.note}</p></div>
            {mail.body.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            {mail.state !== "done" && (
              <div className="bora-mail__reply">
                {mail.drafts && mail.drafts.length > 1 && (
                  <div role="group" aria-label="Versions">
                    {mail.drafts.map((draft) => <button key={draft.label} type="button" aria-pressed={draft.text === text} onClick={() => setTexts({ ...texts, [mail.id]: draft.text })}>{draft.label}</button>)}
                  </div>
                )}
                <textarea key={mail.drafts?.find((draft) => draft.text === text)?.label ?? "own"} aria-label={`Reply to ${mail.from}`} rows={6} placeholder="Write your answer" value={text} onChange={(event) => setTexts({ ...texts, [mail.id]: event.target.value })} />
                <div className="bora-mail__foot">
                  <span role="status">{failed === mail.id ? "It wasn’t sent. Try again." : ""}</span>
                  <Button variant="ghost" onClick={() => { onDone(mail.id); setOpenId(following(mail.id)); }}>No reply needed</Button>
                  <Button loading={leaving === mail.id} aria-disabled={!text.trim() || undefined} onClick={() => text.trim() && send(mail)}>Send</Button>
                </div>
              </div>
            )}
          </article>
        )}
      </div>
    </AppShell>
  );
}

const css = `
.bora-mail-app {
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
:where(.dark, [data-theme="dark"]) .bora-mail-app {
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
.bora-mail { display: grid; min-height: 100%; container-type: inline-size; }
.bora-mail > nav, .bora-mail > article { min-width: 0; }
.bora-mail > nav { overflow: visible; padding: 0 12px 20px; }
.bora-mail[data-reading] > nav, .bora-mail:not([data-reading]) > article { display: none; }
.bora-mail > nav p { display: flex; justify-content: space-between; margin: 14px 0 6px; padding-inline: 12px; }
.bora-mail > nav p span { font-variant-numeric: tabular-nums; }
.bora-mail > nav > div:first-child > p { margin-top: 2px; }
.bora-mail > nav li button { display: grid; gap: 1px; align-items: normal; padding: 11px 12px 12px; border-radius: 20px 8px 20px 8px; color: var(--_ink); font-weight: 400; }
.bora-mail > nav li button[aria-current] { background: var(--_subtle); }
.bora-mail > nav li button > span:first-child { display: flex; justify-content: space-between; gap: 10px; }
.bora-mail strong { font-weight: 550; }
.bora-mail time { color: var(--_muted); font-size: 12px; font-variant-numeric: tabular-nums; }
.bora-mail > nav b, .bora-mail em { overflow: hidden; font-style: normal; font-weight: 400; text-overflow: ellipsis; white-space: nowrap; }
.bora-mail__line { display: flex; align-items: center; gap: 7px; min-width: 0; color: var(--_muted); }
.bora-mail > nav [data-state="done"] :is(strong, b) { color: var(--_muted); font-weight: 400; }
.bora-mail > article { box-sizing: border-box; width: 100%; max-width: 700px; margin-inline: auto; padding: 4px 22px 28px; font-size: 14px; line-height: 23px; animation: bora-mail-in 560ms var(--_ease); }
.bora-mail > article[data-leaving] { opacity: 0.55; transition: opacity 400ms; }
.bora-mail h3 { margin: 4px 0 10px; font-size: 27px; font-weight: 500; line-height: 33px; letter-spacing: -0.035em; text-wrap: balance; }
.bora-mail article p { margin: 0 0 14px; text-wrap: pretty; }
.bora-mail .bora-mail__from { display: flex; align-items: center; gap: 9px; color: var(--_muted); font-size: 13px; }
.bora-mail__from strong { color: var(--_ink); }
.bora-mail__from span { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.bora-mail__note { display: flex; align-items: center; gap: 12px; margin: 20px 0 22px; padding: 12px 18px 12px 12px; border-radius: 26px 10px 26px 10px; background: var(--_subtle); }
.bora-mail__note p { margin: 0 !important; }
.bora-mail__reply { margin-top: 26px; padding: 8px; border-radius: 28px 10px 28px 10px; background: var(--_surface); box-shadow: var(--_shadow); }
.bora-mail__reply > div:first-child:not(.bora-mail__foot) { display: flex; gap: 2px; }
.bora-mail__reply [aria-pressed] { min-height: 32px; padding: 0 12px; border-radius: 20px 6px 14px 6px; color: var(--_muted); font-size: 13px; transition: background-color 200ms; }
.bora-mail__reply [aria-pressed="true"] { background: var(--_subtle); color: var(--_ink); font-weight: 550; }
.bora-mail textarea { display: block; box-sizing: border-box; width: 100%; min-height: 120px; margin: 0; padding: 12px; border: 0; outline: 0; background: none; color: var(--_ink); font: inherit; resize: none; field-sizing: content; animation: bora-mail-in 460ms var(--_ease); }
.bora-mail textarea::placeholder { color: var(--_muted); opacity: 1; }
.bora-mail__reply:has(textarea:focus-visible) { outline: 2px solid var(--_focus); outline-offset: 2px; }
.bora-mail__foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 8px; }
.bora-mail__foot > span { flex: 1; padding-inline-start: 12px; color: var(--_danger); font-size: 13px; }
.bora-mail__back { min-height: 40px; padding: 0 12px !important; margin-left: -12px !important; border-radius: 12px; color: var(--_muted) !important; }
@keyframes bora-mail-in { from { opacity: 0; transform: translateY(10px); } }
@container (min-width: 700px) {
  .bora-mail > nav, .bora-mail > article { position: absolute; top: 0; bottom: 0; display: block !important; overflow: hidden auto; }
  .bora-mail > nav { left: 0; width: 330px; box-sizing: border-box; }
  .bora-mail > article { right: 0; width: calc(100% - 330px); max-width: none; padding-inline: 32px; border-inline-start: 1px solid var(--_edge); }
  .bora-mail > article > * { max-width: 640px; margin-inline: auto !important; }
  .bora-mail { position: relative; height: 100%; }
  .bora-mail__back { display: none; }
}
@media (hover: hover) { .bora-mail__reply [aria-pressed]:hover { color: var(--_ink); } }
@media (prefers-reduced-motion: reduce) { .bora-mail * { animation: none !important; transition: none !important; } }
`;
