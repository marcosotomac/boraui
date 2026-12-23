# Agent Chat

A complete chat: answers, reasoning, tools, approvals, sources and a model menu.

- **Use it when:** Adding an assistant to a product.
- **Not when:** You need the whole page with its history. Use Chat Screen.

```bash
npx shadcn@latest add marcosotomac/boraui/agent-chat
```

```tsx
import { AgentChat } from "@/components/boraui/agent-chat";

<AgentChat
  messages={messages}
  busy={status === "streaming"}
  onSend={send}
  onStop={stop}
  onDecide={(id, approved) => decide(id, approved)}
  renderText={(text) => <Markdown>{text}</Markdown>}
/>
```

## Props

- `messages: ChatMessage[]`
- `busy?: boolean` The last answer is still arriving.
- `onSend: (message: { text: string; files: File[] }) => void | Promise<void>` Resolve when the message is accepted, reject to give the draft back.
- `onStop?: () => void`
- `onDecide?: (approvalId: string, approved: boolean) => void | Promise<void>` Answers an approval. Update the status of its part afterwards.
- `onRetry?: (messageId: string) => void`
- `renderText?: (text: string) => ReactNode` Turns text into React. Use your Markdown renderer here. Plain paragraphs by default.
- `models?: { id: string; name: string; description?: string }[]`
- `model?: string`
- `onModelChange?: (id: string) => void`
- `accept?: string` File types to accept. Leave it out to hide attachments.
- `empty?: ReactNode` Shown before the first message.

## Types

```ts
export type ChatMessage = { id: string; from: "user" | "assistant"; parts: ChatPart[]; error?: string };

export type ChatPart =
  | { type: "text"; text: string }
  | { type: "reasoning"; text?: string; streaming?: boolean; startedAt?: number; durationMs?: number }
  | ({ type: "tool"; id: string } & ToolCallProps)
  | { type: "approval"; id: string; title: string; description?: string; details?: { label: string; value: string }[]; approveLabel?: string; status: ApprovalStatus }
  | { type: "sources"; items: Source[] };

// from "@/components/boraui/tool-call"
export type ToolCallProps = {
  /** What the tool does, in plain words: "Search the docs". */
  title: string;
  status: ToolCallStatus;
  /** Short detail beside the title: a path, a query, a result count. */
  summary?: ReactNode;
  /** Epoch ms. Shows a live timer while the call runs. */
  startedAt?: number;
  /** Final duration in ms, shown once the call ends. */
  durationMs?: number;
  /** Arguments sent. Strings are shown as is, anything else as JSON. */
  input?: unknown;
  output?: unknown;
  /** Why it failed. Stays visible even when the row is closed. */
  error?: string;
  /** Adds a Retry button when the call failed. */
  onRetry?: () => void;
  defaultOpen?: boolean;
  className?: string;
};

// from "@/components/boraui/tool-call"
export type ToolCallStatus = "queued" | "running" | "success" | "error";

// from "@/components/boraui/approval-card"
export type ApprovalStatus = "pending" | "approved" | "denied" | "expired";

// from "@/components/boraui/sources"
export type Source = { title: string; url: string; snippet?: string };
```

## Good to know

- It holds no messages and calls no API: map your data to messages and parts.
- Give the parent a height.
