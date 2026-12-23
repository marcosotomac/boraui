# Agent Chat

Follow a team conversation while checking the sources and editing a draft beside it.

- **Use it when:** A person works alongside an agent on a specific deliverable.
- **Not when:** Use Chat Screen for a single conversation without a review panel.

```bash
npx shadcn@latest add marcosotomac/boraui/agent-chat-screen
```

```tsx
import { AgentChatScreen } from "@/components/boraui/agent-chat-screen";

<AgentChatScreen shell={workspace} chat={chat} agents={agents} draft={draft} />
```

## Props

- `shell: Omit<AppShellProps, "children" | "panel">` Use the conversation id for shell.current to isolate unsent drafts.
- `chat: AgentChatProps`
- `agents: PresentAgent[]`
- `draft?: DraftReviewProps & { id: string }` Change id for each new proposed message.

## Types

```ts
// from "@/components/boraui/app-shell"
export type AppShellProps = {
  workspace: { name: string; logo?: ReactNode };
  /** The main places of the app. */
  nav: ShellItem[];
  /** More places under a title: agents, projects, recent chats. */
  groups?: { label: string; items: ShellItem[] }[];
  /** The id of the open place. */
  current: string;
  onNavigate: (id: string) => void;
  /** Shows the search button. Open a Command Menu here. */
  onSearch?: () => void;
  /** The person, at the bottom of the sidebar. */
  account?: ReactNode;
  /** Title of the open place. */
  title: ReactNode;
  /** Buttons on the right of the title. */
  actions?: ReactNode;
  children: ReactNode;
  /** A second sheet on the right. It moves under the page when there is no room. */
  panel?: ReactNode;
  /** Accessible name of the panel. */
  panelLabel?: string;
  className?: string;
};

// from "@/components/boraui/app-shell"
export type ShellItem = {
  id: string;
  label: string;
  /** 18 pixels wide. */
  icon?: ReactNode;
  /** The name of an agent, to show its creature instead of an icon. */
  agent?: string;
  status?: Status;
  /** How many things wait inside. */
  count?: number;
};

// from "@/components/boraui/status-icon"
export type Status = "queued" | "running" | "waiting" | "success" | "error" | "skipped";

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
  models?: { id: string; name: string; description?: string }[];
  model?: string;
  onModelChange?: (id: string) => void;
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

// from "@/components/boraui/agent-presence"
export type PresentAgent = {
  name: string;
  character?: AgentCharacter;
  hue?: AgentHue;
  status: Status;
  /** What it is doing, as a short phrase: "Drafting the copy". */
  activity?: string;
};

// from "@/components/boraui/agent-mark"
export type AgentCharacter = "sail" | "puff" | "drop" | "crest" | "kite" | "pebble" | "peaks" | "clover" | "dome" | "reed" | "sprout" | "curl";

// from "@/components/boraui/agent-mark"
export type AgentHue = "blue" | "violet" | "teal" | "pink" | "green" | "ink";

// from "@/components/boraui/draft-review"
export type DraftReviewProps = {
  destination: AppName;
  /** The person or channel this draft is for. */
  recipient: string;
  /** Editable message, controlled by the host. */
  value: string;
  onChange: (text: string) => void;
  /** Resolve only when the host has saved the approved draft. */
  onApprove: (text: string) => void | Promise<void>;
  /** Context used by the writer. */
  evidence?: { app: AppName; title: string; excerpt: string }[];
  className?: string;
};

// from "@/components/boraui/app-logo"
export type AppName = "instagram" | "tiktok" | "linkedin" | "gmail" | "outlook" | "google-calendar" | "google-drive" | "google-sheets" | "slack" | "teams" | "excel" | "onedrive" | "notion" | "github" | "linear" | "figma" | "stripe" | "salesforce" | "shopify" | "asana" | "zoom" | "dropbox" | "discord" | "whatsapp" | "trello";
```

## Good to know

- Change shell.current when changing threads. Each proposed reply needs a stable id.
