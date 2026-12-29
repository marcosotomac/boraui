# Change Summary

Multi-file agent patch review with expandable diffs, per-file revert and batch accept.

- **Use it when:** An agent edited several files and a person reviews the whole patch set.
- **Not when:** Only one file changed. Use File Diff.

```bash
npx shadcn@latest add marcosotomac/boraui/change-summary
```

```tsx
import { ChangeSummary } from "@/components/boraui/change-summary";

<ChangeSummary
  title="Fix double tax calculation"
  author="Writer"
  files={files}
  onRevertFile={(file) => revert(file)}
  onAcceptAll={acceptPatch}
  onDiscardAll={discardPatch}
/>
```

## Props

- `title?: string` Short title for the patch set, like "Fix double tax calculation".
- `author?: string` Agent or run that produced these edits.
- `brand?: AiBrand` Official AI brand logo of the model that generated the patch.
- `app?: AppName` Repository host or connected app, like "github" or "linear".
- `files: ChangedFile[]` Files included in the patch set.
- `acceptLabel?: string` Label for the accept action.
- `onAcceptAll?: () => void | Promise<void>` Called when the person accepts all remaining changes.
- `onDiscardAll?: () => void | Promise<void>` Called when the person discards all changes.
- `onRevertFile?: (file: string) => void | Promise<void>` Called when the person reverts a single file.

## Types

```ts
// from "@/components/boraui/ai-logo"
export type AiBrand = "claude" | "claude-code" | "openai" | "codex" | "gemini" | "antigravity" | "kimi" | "deepseek" | "qwen" | "grok" | "mistral" | "meta" | "perplexity" | "zai" | "minimax" | "cursor" | "copilot" | "ollama";

// from "@/components/boraui/app-logo"
export type AppName = "facebook" | "odoo" | "sap" | "instagram" | "tiktok" | "youtube" | "x" | "linkedin" | "gmail" | "outlook" | "google-calendar" | "google-drive" | "google-sheets" | "slack" | "teams" | "excel" | "onedrive" | "notion" | "github" | "linear" | "figma" | "stripe" | "salesforce" | "shopify" | "asana" | "zoom" | "dropbox" | "discord" | "whatsapp" | "trello";

export type ChangedFile = {
  /** File path shown in the header. */
  file: string;
  /** Unified diff for this file. */
  diff: string;
  /** Whether the file was added, modified or deleted. */
  status?: "added" | "modified" | "deleted";
  /** One-line note explaining why the agent changed it. */
  summary?: string;
};
```

## Good to know

- Composes File Diff for each file and totals added and removed lines automatically.
