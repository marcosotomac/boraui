"use client";

import type { ReactNode } from "react";
import { ApprovalCard, type ApprovalStatus } from "./approval-card";
import { Composer, type ComposerChoice, type ComposerProps } from "./composer";
import { Conversation } from "./conversation";
import { Message } from "./message";
import { Reasoning } from "./reasoning";
import { Sources, type Source } from "./sources";
import { ToolCall, type ToolCallProps } from "./tool-call";

export type ChatPart =
  | { type: "text"; text: string }
  | { type: "reasoning"; text?: string; streaming?: boolean; startedAt?: number; durationMs?: number }
  | ({ type: "tool"; id: string } & ToolCallProps)
  | { type: "approval"; id: string; title: string; description?: string; details?: { label: string; value: string }[]; approveLabel?: string; status: ApprovalStatus }
  | { type: "sources"; items: Source[] }
  /** Anything else inside the answer: a chart, a table, a map. */
  | { type: "view"; id: string; node: ReactNode; title?: string }
  /** What to ask next, one click away. */
  | { type: "next"; items: { label: string; onClick: () => void }[] };

export type ChatMessage = { id: string; from: "user" | "assistant"; parts: ChatPart[]; error?: string };

export type AgentChatProps = {
  messages: ChatMessage[];
  /** The last answer is still arriving. */
  busy?: boolean;
  /** Resolve when the message is accepted, reject to give the draft back. */
  onSend: (message: { text: string; files: File[] }) => void | Promise<void>;
  onStop?: () => void;
  /** Answers an approval. Update the status of its part afterwards. */
  onDecide?: (approvalId: string, approved: boolean) => void | Promise<void>;
  onRetry?: (messageId: string) => void;
  /** Turns text into React. Use your Markdown renderer here. Plain paragraphs by default. */
  renderText?: (text: string) => ReactNode;
  models?: ComposerChoice[];
  model?: string;
  onModelChange?: (id: string) => void;
  /** More for the composer: dictation, autonomy, folders, apps or actions. */
  composer?: Partial<Omit<ComposerProps, "onSend" | "busy" | "onStop" | "models">>;
  /** File types to accept. Leave it out to hide attachments. */
  accept?: string;
  /** Shown before the first message. */
  empty?: ReactNode;
  className?: string;
};

export function AgentChat({ messages, busy = false, onSend, onStop, onDecide, onRetry, renderText = paragraphs, models, model, onModelChange, composer, accept, empty, className }: AgentChatProps) {
  const last = messages.at(-1);
  const lastSent = messages.findLast((message) => message.from === "user")?.id;
  return (
    <>
      <style href="bora-agent-chat" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-chat ${className}` : "bora-chat"}>
        <Conversation busy={busy} jumpKey={lastSent} empty={empty}>
          {messages.map((message) => {
            const streaming = busy && message === last && message.from === "assistant";
            const text = message.parts.filter((part) => part.type === "text").map((part) => part.text).join("\n\n");
            return (
              <Message key={message.id} from={message.from} streaming={streaming} error={message.error} copyText={message.from === "assistant" && text ? text : undefined} onRetry={message.from === "assistant" && message === last && onRetry ? () => onRetry(message.id) : undefined}>
                {message.from === "user" ? text : (
                  <div className="bora-chat__parts">
                    {message.parts.map((part, index) => {
                      switch (part.type) {
                        case "text": return <div key={index} className="bora-chat__text">{renderText(part.text)}</div>;
                        case "reasoning": return <Reasoning key={index} streaming={part.streaming} startedAt={part.startedAt} durationMs={part.durationMs}>{part.text}</Reasoning>;
                        case "tool": {
                          const { type, id, ...call } = part;
                          return <ToolCall key={id} {...call} />;
                        }
                        case "approval": return <ApprovalCard key={part.id} title={part.title} description={part.description} details={part.details} approveLabel={part.approveLabel} status={part.status} onApprove={() => onDecide?.(part.id, true)} onDeny={() => onDecide?.(part.id, false)} />;
                        case "sources": return <Sources key={index} items={part.items} />;
                        case "view": return <div key={part.id} className="bora-chat__view">{part.node}</div>;
                        case "next": return <div key={index} className="bora-chat__next">{part.items.map((item) => <button type="button" key={item.label} disabled={busy} onClick={item.onClick}>{item.label}</button>)}</div>;
                      }
                    })}
                  </div>
                )}
              </Message>
            );
          })}
        </Conversation>
        <div className="bora-chat__composer">
          <Composer
            {...composer}
            onSend={onSend}
            busy={busy}
            onStop={onStop}
            accept={accept ?? composer?.accept}
            models={models?.length ? { options: models, value: model ?? "", onChange: (id) => onModelChange?.(id) } : undefined}
          />
        </div>
      </div>
    </>
  );
}

const paragraphs = (text: string) => text.split(/\n{2,}/).map((paragraph, index) => <p key={index}>{paragraph}</p>);

const css = `
.bora-chat { display: flex; flex-direction: column; width: 100%; height: 100%; min-height: 0; }
.bora-chat__parts { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; }
.bora-chat__text > :first-child { margin-top: 0; }
.bora-chat__text > :last-child { margin-bottom: 0; }
.bora-chat__text { padding-block: 4px; white-space: pre-line; }
.bora-chat__view { min-width: 0; margin-block: 8px; }
.bora-chat__next { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 4px; }
.bora-chat__next button { min-height: 34px; margin: 0; padding: 0 13px; border: 0; border-radius: 14px 5px 14px 5px; background: var(--bora-subtle, color-mix(in srgb, currentColor 6%, transparent)); color: inherit; font: inherit; font-size: 13px; text-align: start; cursor: pointer; transition: border-radius 320ms cubic-bezier(0.22, 1, 0.36, 1), background-color 200ms; }
.bora-chat__next button:focus-visible { outline: 2px solid var(--bora-focus, #0e7490); outline-offset: 2px; }
.bora-chat__next button:disabled { opacity: 0.5; cursor: default; }
@media (hover: hover) { .bora-chat__next button:not(:disabled):hover { border-radius: 17px; background: color-mix(in srgb, currentColor 11%, transparent); } }
@media (pointer: coarse) { .bora-chat__next button { min-height: 44px; } }
@media (prefers-reduced-motion: reduce) { .bora-chat__next button { transition: none; } }
.bora-chat__composer { box-sizing: border-box; width: 100%; max-width: 720px; margin-inline: auto; padding: 0 12px max(12px, env(safe-area-inset-bottom)); }
`;
