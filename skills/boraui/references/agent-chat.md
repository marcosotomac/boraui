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
- `models?: ComposerChoice[]`
- `model?: string`
- `onModelChange?: (id: string) => void`
- `composer?: Partial<Omit<ComposerProps, "onSend" | "busy" | "onStop" | "models">>` More for the composer: dictation, autonomy, folders, apps or actions.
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
  | { type: "sources"; items: Source[] }
  /** Anything else inside the answer: a chart, a table, a map. */
  | { type: "view"; id: string; node: ReactNode; title?: string }
  /** What to ask next, one click away. */
  | { type: "next"; items: { label: string; onClick: () => void }[] };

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
export type Source = {
  title: string;
  url: string;
  /** The words the answer leans on. */
  snippet?: string;
  /** The logo of the place, for example an App Logo. A page is drawn without it. */
  logo?: ReactNode;
};

// from "@/components/boraui/composer"
export type ComposerChoice = {
  id: string;
  name: string;
  description?: string;
  /** A logo or an icon, 16 to 18 pixels wide. */
  logo?: ReactNode;
};

// from "@/components/boraui/composer"
export type ComposerProps = {
  /** Return a promise that settles once the message is accepted. If it rejects, an untouched draft comes back. */
  onSend: (message: { text: string; files: File[] }) => void | Promise<void>;
  /** An answer is being written: Send becomes Stop. Typing the next message still works. */
  busy?: boolean;
  onStop?: () => void;
  placeholder?: string;
  /** Accessible name of the text field. */
  label?: string;
  /** Turns on attachments by button, paste and drop. Same syntax as an input: "image/*,.pdf". */
  accept?: string;
  maxFiles?: number;
  /** More entries for the plus button, after files. */
  actions?: MenuItem[];
  /** How far the agent may go alone, from asking always to full freedom. Drawn as one, two or three gusts. */
  autonomy?: { options: ComposerChoice[]; value: string; onChange: (id: string) => void };
  /** Who answers. Give each model its real logo. */
  models?: { options: ComposerChoice[]; value: string; onChange: (id: string) => void };
  /** Starts your speech to text and returns how to stop it. Call `heard` with each result: partial words show in gray until one is final. */
  onDictate?: (heard: (text: string, final: boolean) => void) => () => void;
  /** Where the agent works, under the message. */
  folders?: { options: ComposerChoice[]; value?: string; onChange: (id: string | undefined) => void; label?: string };
  /** Logos of the connected apps, under the message. */
  apps?: { logos: ReactNode[]; label?: string; onClick: () => void };
  /** Your own controls on the left of the bar. */
  tools?: ReactNode;
  autoFocus?: boolean;
  className?: string;
};

// from "@/components/boraui/menu"
export type MenuItem =
  | "separator"
  | {
      label: string;
      description?: string;
      icon?: ReactNode;
      /** Shown on the right. The menu doesn't listen for it. */
      shortcut?: string;
      /** Set it on every item of a single choice, such as a model picker. */
      checked?: boolean;
      danger?: boolean;
      disabled?: boolean;
      onSelect: () => void;
    };
```

## Good to know

- It holds no messages and calls no API: map your data to messages and parts.
- Give the parent a height.
