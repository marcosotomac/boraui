"use client";

import { AgentChat, type AgentChatProps } from "./agent-chat";
import { AgentPresence, type PresentAgent } from "./agent-presence";
import { AppShell, type AppShellProps } from "./app-shell";
import { DraftReview, type DraftReviewProps } from "./draft-review";

export type AgentChatScreenProps = {
  /** Use the conversation id for shell.current to isolate unsent drafts. */
  shell: Omit<AppShellProps, "children" | "panel">;
  chat: AgentChatProps;
  agents: PresentAgent[];
  /** Change id for each new proposed message. */
  draft?: DraftReviewProps & { id: string };
};

export function AgentChatScreen({ shell, chat, agents, draft }: AgentChatScreenProps) {
  return (
    <AppShell {...shell} panelLabel="Draft for review" panel={draft && <DraftReview key={draft.id} {...draft} />}>
      <style href="bora-chat-work" precedence="default">{css}</style>
      <div className="bora-chat-work">
        {agents.length > 0 && <AgentPresence agents={agents} />}
        <AgentChat key={shell.current} {...chat} />
      </div>
    </AppShell>
  );
}

const css = `
.bora-chat-work { display: flex; flex-direction: column; gap: 12px; align-items: center; height: 100%; min-height: 430px; box-sizing: border-box; padding-top: 10px; }
.bora-chat-work > .bora-chat { flex: 1; min-height: 0; }
.bora-chat-work > .bora-presence { max-width: calc(100% - 32px); }
.bora-shell__panel > .bora-letter { box-shadow: none; max-width: none; }
.bora-shell__panel > .bora-letter textarea { min-height: 240px; }
`;
