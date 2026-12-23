"use client";

import type { ReactNode } from "react";
import { ApprovalCard, type ApprovalStatus } from "./approval-card";
import { Composer } from "./composer";
import { Conversation } from "./conversation";
import { Menu } from "./menu";
import { Message } from "./message";
import { Reasoning } from "./reasoning";
import { Sources, type Source } from "./sources";
import { ToolCall, type ToolCallProps } from "./tool-call";

export type ChatPart =
  | { type: "text"; text: string }
  | { type: "reasoning"; text?: string; streaming?: boolean; startedAt?: number; durationMs?: number }
  | ({ type: "tool"; id: string } & ToolCallProps)
  | { type: "approval"; id: string; title: string; description?: string; details?: { label: string; value: string }[]; approveLabel?: string; status: ApprovalStatus }
  | { type: "sources"; items: Source[] };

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
  models?: { id: string; name: string; description?: string }[];
  model?: string;
  onModelChange?: (id: string) => void;
  /** File types to accept. Leave it out to hide attachments. */
  accept?: string;
  /** Shown before the first message. */
  empty?: ReactNode;
  className?: string;
};

export function AgentChat({ messages, busy = false, onSend, onStop, onDecide, onRetry, renderText = paragraphs, models, model, onModelChange, accept, empty, className }: AgentChatProps) {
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
            onSend={onSend}
            busy={busy}
            onStop={onStop}
            accept={accept}
            tools={models && models.length > 0 && (
              <Menu
                trigger={models.find((item) => item.id === model)?.name ?? "Choose a model"}
                label={`Model: ${models.find((item) => item.id === model)?.name ?? "none"}`}
                items={models.map((item) => ({ label: item.name, description: item.description, checked: item.id === model, onSelect: () => onModelChange?.(item.id) }))}
              />
            )}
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
.bora-chat__composer { box-sizing: border-box; width: 100%; max-width: 720px; margin-inline: auto; padding: 0 12px max(12px, env(safe-area-inset-bottom)); }
`;
