# Job Line

The work waiting for your agents, pegged on a line. Whoever is free takes the next one down.

- **Use it when:** Many jobs wait for a few workers.
- **Not when:** There is one job with steps. Use Agent Watch.

```bash
npx shadcn@latest add marcosotomac/boraui/job-line
```

```tsx
import { JobLine } from "@/components/boraui/job-line";

<JobLine
  label="Emails to answer"
  waiting={waiting}
  workers={[{ id: "1", name: "Claude", brand: "claude", job: current }]}
  done={137}
  failed={3}
  onRetry={retry}
/>
```

## Props

- `label: string` What these jobs are: "Emails to answer".
- `waiting: Job[]` Next in line first.
- `workers: JobWorker[]`
- `done: number`
- `failed?: number`
- `paused?: boolean`
- `onPause?: (paused: boolean) => void`
- `onRetry?: () => void`
- `depth?: number[]` How long the line was, from the oldest moment to now.
- `notice?: string` Something that slows it down: "OpenAI asked us to wait 9 seconds".

## Types

```ts
export type Job = { id: string; title: string; /** Its app, 18 pixels wide. */ logo?: ReactNode };

export type JobWorker = {
  id: string;
  name: string;
  brand?: AiBrand;
  /** What it has in its hands. */
  job?: Job;
  /** From 0 to 1, when it is known. */
  progress?: number;
};

// from "@/components/boraui/ai-logo"
export type AiBrand = "claude" | "claude-code" | "openai" | "codex" | "gemini" | "antigravity" | "kimi" | "deepseek" | "qwen" | "grok" | "mistral" | "meta" | "perplexity" | "zai" | "minimax" | "cursor" | "copilot" | "ollama";
```

## Good to know

- Keep the id of a job when it goes from the line to a worker. That is how it glides from one to the other.
