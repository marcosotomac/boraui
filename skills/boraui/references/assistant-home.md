# Assistant Home

A quiet start for a new conversation, with specialists, model selection and recent projects.

- **Use it when:** You need a home for several agents.
- **Not when:** Use Assistant Page for a standalone prompt.

```bash
npx shadcn@latest add marcosotomac/boraui/assistant-home
```

```tsx
import { AssistantHome } from "@/components/boraui/assistant-home";

<AssistantHome shell={workspace} assistant={assistant} />
```

## Props

- `shell: Omit<AppShellProps, "children">`
- `assistant: AssistantPageProps`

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

// from "@/components/boraui/assistant-page"
export type AssistantPageProps = {
  heading: string;
  /** A selection of agents and the active specialist. */
  team: AgentFanProps;
  /** Optional model menu, controlled by the host. */
  model?: ModelPickerProps;
  composer: ComposerProps;
  /** Shortcuts invoke their actions only when clicked. */
  suggestions?: { label: string; app: AppName; onClick: () => void }[];
  footer?: ReactNode;
  className?: string;
};

// from "@/components/boraui/agent-fan"
export type AgentFanProps = {
  /** Three to five specialists. */
  agents: FanAgent[];
  value: string;
  onChange: (id: string) => void;
  label?: string;
  className?: string;
};

// from "@/components/boraui/agent-fan"
export type FanAgent = { id: string; name: string; specialty: string; hue?: AgentHue; character?: AgentCharacter };

// from "@/components/boraui/agent-mark"
export type AgentHue = "blue" | "violet" | "teal" | "pink" | "green" | "ink";

// from "@/components/boraui/agent-mark"
export type AgentCharacter = "sail" | "puff" | "drop" | "crest" | "kite" | "pebble" | "peaks" | "clover" | "dome" | "reed" | "sprout" | "curl";

// from "@/components/boraui/model-picker"
export type ModelPickerProps = {
  models: ModelOption[];
  /** Currently selected model id. */
  value: string;
  onChange: (id: string) => void;
  /** Accessible name of the picker. */
  label?: string;
  /** Alignment of the popover relative to the trigger. */
  align?: "start" | "end";
  disabled?: boolean;
  className?: string;
};

// from "@/components/boraui/model-picker"
export type ModelOption = {
  id: string;
  /** Display name of the model. */
  name: string;
  /** Official AI brand logo rendered next to the model name. */
  brand?: AiBrand;
  /** Provider or family, like "Anthropic" or "OpenAI". */
  provider?: string;
  /** One-line guidance on when to pick this model. */
  description?: string;
  /** Context window size in tokens. */
  contextWindow?: number;
  /** Short cost label, like "$3 / 1M". */
  cost?: string;
  /** Speed label: "fast", "balanced" or "deep". */
  speed?: "fast" | "balanced" | "deep";
  /** Capabilities such as "Reasoning", "Tools", "Vision". */
  capabilities?: string[];
  disabled?: boolean;
};

// from "@/components/boraui/ai-logo"
export type AiBrand = "claude" | "claude-code" | "openai" | "codex" | "gemini" | "antigravity" | "kimi" | "deepseek" | "qwen" | "grok" | "mistral" | "meta" | "perplexity" | "zai" | "minimax" | "cursor" | "copilot" | "ollama";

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

// from "@/components/boraui/composer"
export type ComposerChoice = {
  id: string;
  name: string;
  description?: string;
  /** A logo or an icon, 16 to 18 pixels wide. */
  logo?: ReactNode;
};

// from "@/components/boraui/app-logo"
export type AppName = "facebook" | "odoo" | "sap" | "instagram" | "tiktok" | "youtube" | "x" | "linkedin" | "gmail" | "outlook" | "google-calendar" | "google-drive" | "google-sheets" | "slack" | "teams" | "excel" | "onedrive" | "notion" | "github" | "linear" | "figma" | "stripe" | "salesforce" | "shopify" | "asana" | "zoom" | "dropbox" | "discord" | "whatsapp" | "trello";
```
