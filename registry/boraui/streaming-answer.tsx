"use client";

import { Fragment, type ReactNode } from "react";
import { CodeBlock } from "./code-block";
import { Message } from "./message";
import { Citation, Sources, type Source } from "./sources";

export type StreamingAnswerProps = {
  /** The Markdown received so far: headings, lists, bold, code, links, and [1] for a source. */
  text: string;
  /** More text is on its way. */
  streaming?: boolean;
  /** What the answer cites, in order. The list opens under it when the answer ends. */
  sources?: Source[];
  /** Who is speaking, for example an Agent Mark. */
  mark?: ReactNode;
  /** The name beside the mark. */
  name?: string;
  /** Adds a Try again action. */
  onRetry?: () => void;
  /** Adds a good and a bad face. */
  onRate?: (rating: "up" | "down" | null, reason?: string) => void;
  className?: string;
};

/** Markdown that takes shape while it arrives. Nothing jumps, and half-written marks never show. */
export function StreamingAnswer({ text, streaming = false, sources = [], mark, name, onRetry, onRate, className }: StreamingAnswerProps) {
  return (
    <>
      <style href="bora-streaming-answer" precedence="default">
        {css}
      </style>
      <Message from="assistant" className={className} mark={mark} name={name} streaming={streaming} copyText={text} onRetry={onRetry} onRate={onRate}>
        <div className="bora-answer" data-streaming={streaming || undefined}>
          {blocks(text).map((block, index) => {
            const inline = (value: string) => words(value, sources, streaming);
            switch (block.type) {
              case "code": return <CodeBlock key={index} title={block.title || "Code"} code={block.text} />;
              case "title": return <h3 key={index}>{inline(block.text)}</h3>;
              case "list": { const List = block.ordered ? "ol" : "ul"; return <List key={index}>{block.items.map((item, at) => <li key={at}>{inline(item)}</li>)}</List>; }
              default: return <p key={index}>{inline(block.text)}</p>;
            }
          })}
          {!text && streaming && <span className="bora-answer__wait" role="img" aria-label="Writing"><i /><i /><i /></span>}
          {!streaming && <Sources items={sources} />}
        </div>
      </Message>
    </>
  );
}

type Block = { type: "code"; title: string; text: string } | { type: "title" | "text"; text: string } | { type: "list"; ordered: boolean; items: string[] };

function blocks(text: string): Block[] {
  const found: Block[] = [];
  let open = false;
  for (const line of text.split("\n")) {
    const last = found.at(-1);
    if (line.startsWith("```")) {
      if (!open) found.push({ type: "code", title: line.slice(3).trim(), text: "" });
      open = !open;
      continue;
    }
    if (open && last?.type === "code") { last.text += (last.text && "\n") + line; continue; }
    const title = /^#{1,4} (.*)/.exec(line);
    const item = /^\s*(?:[-*]|(\d+)\.) (.*)/.exec(line);
    if (title) found.push({ type: "title", text: title[1] });
    else if (item) {
      const ordered = Boolean(item[1]);
      if (last?.type === "list" && last.ordered === ordered) last.items.push(item[2]);
      else found.push({ type: "list", ordered, items: [item[2]] });
    }
    // A line that is only the start of a mark waits for the rest
    else if (!line.trim()) found.push({ type: "text", text: "" });
    else if (!/^(#{1,4}|[-*]|\d+\.?|`{1,2})$/.test(line)) {
      if (last?.type === "text" && last.text) last.text += ` ${line}`;
      else found.push({ type: "text", text: line });
    }
  }
  return found.filter((block) => block.type !== "text" || block.text);
}

/** Bold, code, links and citations. While streaming, each word settles on its own. */
function words(text: string, sources: Source[], streaming: boolean): ReactNode {
  // An unfinished mark at the end is held back until it closes
  const ready = streaming ? text.replace(/(\[[^\]]*(\]\([^)]*)?|\*\*?)$/, "") : text;
  return ready.split(/(\*\*[^*]+(?:\*\*|$)|`[^`]+(?:`|$)|\[[^\]]+\]\([^)\s]+\)|\[\d+\][.,;:!?)]*)/).map((part, index) => {
    const cited = /^\[(\d+)\]([.,;:!?)]*)$/.exec(part);
    const link = /^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/.exec(part);
    if (cited && sources[Number(cited[1]) - 1]) return <span key={index} className="bora-answer__cited"><Citation number={Number(cited[1])} source={sources[Number(cited[1]) - 1]} />{cited[2]}</span>;
    if (link) return <a key={index} href={link[2]} target="_blank" rel="noreferrer">{link[1]}</a>;
    if (/^\*\*[^*]/.test(part)) return <strong key={index}>{settle(part.replace(/\*\*/g, ""), streaming)}</strong>;
    if (/^`[^`]/.test(part)) return <code key={index}>{part.replace(/`/g, "")}</code>;
    return <Fragment key={index}>{settle(part, streaming)}</Fragment>;
  });
}

const settle = (text: string, streaming: boolean) => streaming ? text.split(/(\s+)/).map((word, index) => word.trim() ? <span key={index} className="bora-answer__word">{word}</span> : word) : text;

const css = `
.bora-answer {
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
:where(.dark, [data-theme="dark"]) .bora-answer {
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
.bora-answer { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; color: var(--_ink); font-size: 14px; line-height: 23px; }
.bora-answer > :is(p, h3, ul, ol) { margin: 0; }
.bora-answer h3 { margin-top: 4px; font-size: 16px; font-weight: 550; letter-spacing: -0.02em; }
.bora-answer strong { font-weight: 600; }
.bora-answer :is(ul, ol) { display: grid; gap: 6px; padding: 0; list-style: none; counter-reset: item; }
.bora-answer li { position: relative; padding-inline-start: 24px; counter-increment: item; }
.bora-answer ul > li::before { content: ""; position: absolute; top: 8px; left: 4px; width: 8px; height: 8px; border-radius: 6px 2px 6px 2px; background: var(--_success); }
.bora-answer ol > li::before { content: counter(item); position: absolute; left: 0; color: var(--_muted); font-weight: 500; font-variant-numeric: tabular-nums; }
.bora-answer :is(p, li, h3) > code { padding: 2px 6px; border-radius: 7px 3px 7px 3px; background: var(--_subtle); font: 12.5px/1 ui-monospace, "SF Mono", Menlo, monospace; }
.bora-answer :is(p, li) > a:not(.bora-citation) { color: inherit; text-decoration-color: var(--_line); text-underline-offset: 3px; }
.bora-answer a:focus-visible { outline: 2px solid var(--_focus); outline-offset: 2px; border-radius: 4px; }
.bora-answer__cited { white-space: nowrap; }
.bora-answer__word { animation: bora-answer-settle 420ms var(--_ease) backwards; }
.bora-answer[data-streaming] > :is(ul, ol) > li::before { animation: bora-answer-dot 420ms var(--_ease) backwards; }
.bora-answer__wait { display: flex; gap: 5px; height: 23px; align-items: center; }
.bora-answer__wait i { width: 7px; height: 7px; border-radius: 5px 2px 5px 2px; background: var(--_muted); animation: bora-answer-wait 1.200s ease-in-out infinite; }
.bora-answer__wait i:nth-child(2) { animation-delay: 130ms; }
.bora-answer__wait i:nth-child(3) { animation-delay: 260ms; }
@media (hover: hover) { .bora-answer :is(p, li) > a:not(.bora-citation):hover { text-decoration-color: currentColor; } }
@keyframes bora-answer-settle { from { opacity: 0; filter: blur(4px); } }
@keyframes bora-answer-dot { from { scale: 0; rotate: -90deg; } }
@keyframes bora-answer-wait { 0%, 60%, 100% { transform: none; } 30% { transform: translateY(-5px) rotate(20deg); } }
@media (prefers-reduced-motion: reduce) { .bora-answer *, .bora-answer *::before { animation: none !important; } }
`;
