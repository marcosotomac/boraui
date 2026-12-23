# Chat Screen

A full chat app: history on the side, conversation in the middle, a drawer on phones.

- **Use it when:** The assistant is the product, or a page of it.
- **Not when:** The chat is part of another page. Use Agent Chat.

```bash
npx shadcn@latest add marcosotomac/boraui/chat-screen
```

```tsx
import { ChatScreen } from "@/components/boraui/chat-screen";

<div style={{ height: "100dvh" }}>
  <ChatScreen
    brand="Acme"
    threads={threads}
    threadId={id}
    onThreadChange={open}
    onNewThread={create}
    messages={messages}
    onSend={send}
  />
</div>
```

## Props

- `threads: { id: string; title: string; group?: string; busy?: boolean }[]` Newest first. Threads with the same group are shown together.
- `threadId?: string`
- `onThreadChange: (id: string) => void`
- `onNewThread: () => void`
- `brand?: ReactNode` Product name or logo, top left.
- `account?: ReactNode` Bottom of the sidebar: account or settings.

## Types

```ts
// from "@/components/boraui/agent-chat"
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

// from "@/components/boraui/agent-chat"
export type ChatMessage = { id: string; from: "user" | "assistant"; parts: ChatPart[]; error?: string };

// from "@/components/boraui/agent-chat"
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

- Accepts every prop of Agent Chat.
