# Agent Watch

One agent kept in view while you do something else. Each finished step ties a bow on its tail.

- **Use it when:** An agent works for minutes and may need a yes in the middle.
- **Not when:** People study every step. Use Agent Run.

```bash
npx shadcn@latest add marcosotomac/boraui/agent-watch
```

```tsx
import { AgentWatch } from "@/components/boraui/agent-watch";

<AgentWatch
  agent="Publisher"
  job="Release 3.2"
  status="running"
  steps={finished}
  now={{ title: "Writing the notes", startedAt }}
  total={5}
/>
```

## Props

- `agent: string`
- `job: string` What it was asked to do: "Release 3.2 of the web app".
- `brand?: AiBrand`
- `status: "running" | "paused" | "waiting" | "done" | "error"`
- `steps: WatchedStep[]` Finished steps, oldest first.
- `now?: WatchedStep & { startedAt: number }` The step in hand, and when it began.
- `total?: number` How many steps it expects, to draw the ones to come.
- `cost?: string` What it has cost so far, already formatted.
- `ask?: { command: string; onAllow: () => void; onDeny: () => void }` The exact thing it wants to run, waiting for a yes.
- `onPause?: () => void`
- `onResume?: () => void`
- `onStop?: () => void`

## Types

```ts
// from "@/components/boraui/ai-logo"
export type AiBrand = "claude" | "claude-code" | "openai" | "codex" | "gemini" | "antigravity" | "kimi" | "deepseek" | "qwen" | "grok" | "mistral" | "meta" | "perplexity" | "zai" | "minimax" | "cursor" | "copilot" | "ollama";

export type WatchedStep = { title: string; /** The logo of its tool, 18 pixels wide. */ logo?: ReactNode; /** How long it took, in milliseconds. */ ms?: number };
```

## Good to know

- With ask, show the exact command. When the card has focus, Y allows it and N refuses it.
- Pass startedAt as a time in milliseconds. The clock runs by itself.
