# Workbench Screen

Talk on one side, watch it happen on the other. The edge between them moves.

- **Use it when:** A conversation changes something people want to see: a flow, a page, a team at work.
- **Not when:** The answers are only text. Use Agent Chat Screen.

```bash
npx shadcn@latest add marcosotomac/boraui/workbench-screen
```

```tsx
import { WorkbenchScreen } from "@/components/boraui/workbench-screen";

<WorkbenchScreen
  shell={shell}
  chat={chat}
  stageLabel="Agents"
  stageNote="2 of 4 done"
  stage={<FlowCanvas label="The team" steps={steps} links={links} />}
/>
```

## Props

- `shell: Omit<AppShellProps, "children" | "panel" | "panelLabel" | "defaultSlim">` Everything App Shell needs except its content.
- `chat: AgentChatProps` The conversation that steers the work.
- `stage: ReactNode` What is being made: a Flow Canvas, a document, a page.
- `stageLabel: string` The name of that side: "Agents", "Flow", "Page".
- `stageNote?: ReactNode` How it is going, over the stage: "2 of 4 done".
- `shelf?: ReactNode` Results or logs under the stage.
- `waiting?: boolean` Shows a mark on the chat side when a person has to answer there.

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
  /** Starts with a narrow sidebar, for pages that need the room. */
  defaultSlim?: boolean;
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

- On a phone both sides become tabs. Set waiting to call people back to the chat.
- Arrow keys move the edge between the two sides.
