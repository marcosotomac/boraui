# Checkpoint Tree

Rewindable agent history with branched lanes, rollback preview and safe two-step rewind.

- **Use it when:** People should be able to inspect snapshots, fork an approach or roll an agent back.
- **Not when:** You only need a read-only replay. Use Run Replay.

```bash
npx shadcn@latest add marcosotomac/boraui/checkpoint-tree
```

```tsx
import { CheckpointTree } from "@/components/boraui/checkpoint-tree";

<CheckpointTree
  checkpoints={checkpoints}
  currentId={current}
  onRewind={(cp) => rewindRun(cp.id)}
  onFork={(cp) => forkRun(cp.id)}
/>
```

## Props

- `checkpoints: Checkpoint[]` Checkpoints in order from earliest to latest.
- `currentId?: string` Currently active checkpoint id.
- `label?: string` Accessible name of the checkpoint history.
- `onRewind?: (checkpoint: Checkpoint) => void | Promise<void>` Called when the person confirms rewinding to a checkpoint.
- `onFork?: (checkpoint: Checkpoint) => void | Promise<void>` Called when the person forks a new branch from a checkpoint.
- `onSelect?: (checkpoint: Checkpoint) => void` Called when a checkpoint is focused or clicked for inspection.

## Types

```ts
export type Checkpoint = {
  id: string;
  /** Earlier checkpoint this one branched from. */
  parentId?: string;
  /** Short description of the state saved here. */
  label: string;
  /** Agent that created this snapshot. */
  agent?: string;
  /** Official AI model brand behind this snapshot. */
  brand?: AiBrand;
  /** Connected app touched at this checkpoint. */
  app?: AppName;
  /** What changed since the previous checkpoint. */
  summary?: string;
  /** Relative or formatted time, like "2 min ago". */
  time?: string;
  /** Branch name when this checkpoint starts or sits on a fork. */
  branch?: string;
  /** Number of files changed up to this snapshot. */
  filesChanged?: number;
  /** Tokens spent up to this snapshot. */
  tokens?: number;
  /** Extra details shown when this checkpoint is selected. */
  details?: ReactNode;
};

// from "@/components/boraui/ai-logo"
export type AiBrand = "claude" | "claude-code" | "openai" | "codex" | "gemini" | "antigravity" | "kimi" | "deepseek" | "qwen" | "grok" | "mistral" | "meta" | "perplexity" | "zai" | "minimax" | "cursor" | "copilot" | "ollama";

// from "@/components/boraui/app-logo"
export type AppName = "facebook" | "odoo" | "sap" | "instagram" | "tiktok" | "youtube" | "x" | "linkedin" | "gmail" | "outlook" | "google-calendar" | "google-drive" | "google-sheets" | "slack" | "teams" | "excel" | "onedrive" | "notion" | "github" | "linear" | "figma" | "stripe" | "salesforce" | "shopify" | "asana" | "zoom" | "dropbox" | "discord" | "whatsapp" | "trello";
```

## Good to know

- Confirming a rewind highlights which later steps on that branch will be discarded before anything runs.
- Arrow keys, Home and End navigate snapshots.
