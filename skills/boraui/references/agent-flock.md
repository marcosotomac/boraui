# Agent Flock

A lead and its helpers, flying in formation. Open it and each one lands beside its task.

- **Use it when:** One agent hands parts of a job to others, and the place is small.
- **Not when:** People need to see how the parts depend on each other. Use Flow Canvas.

```bash
npx shadcn@latest add marcosotomac/boraui/agent-flock
```

```tsx
import { AgentFlock } from "@/components/boraui/agent-flock";

<AgentFlock
  title="New prices"
  lead={{ name: "Claude", brand: "claude" }}
  members={[{ id: "a", name: "Gemini", brand: "gemini", task: "Draw the comparison", status: "running" }]}
  last={{ from: "Claude", to: "Gemini", text: "Put Team in the middle" }}
/>
```

## Props

- `title: string` What they are doing together.
- `lead: { name: string; brand?: AiBrand }`
- `members: FlockMember[]` Two to eight.
- `last?: { from: string; to: string; text: string }` The last thing one said to another.
- `defaultOpen?: boolean`

## Types

```ts
// from "@/components/boraui/ai-logo"
export type AiBrand = "claude" | "claude-code" | "openai" | "codex" | "gemini" | "antigravity" | "kimi" | "deepseek" | "qwen" | "grok" | "mistral" | "meta" | "perplexity" | "zai" | "minimax" | "cursor" | "copilot" | "ollama";

export type FlockMember = {
  id: string;
  name: string;
  /** The model it runs on. Without it, the agent shows its creature. */
  brand?: AiBrand;
  /** Any other mark, like the app it answers in. */
  logo?: ReactNode;
  /** What it was handed: "Pull the prices of five shops". */
  task: string;
  status: Status;
};

// from "@/components/boraui/status-icon"
export type Status = "queued" | "running" | "waiting" | "success" | "error" | "skipped";
```
