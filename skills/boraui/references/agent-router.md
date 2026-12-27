# Agent Router

Requests come in, one agent reads them and each flies to the right desk. A person can correct it, and it learns.

- **Use it when:** One inbox feeds several agents.
- **Not when:** Agents pass the same job to each other. Use Handoff Card.

```bash
npx shadcn@latest add marcosotomac/boraui/agent-router
```

```tsx
import { AgentRouter } from "@/components/boraui/agent-router";

<AgentRouter
  router="Postman"
  letters={letters}
  desks={[{ id: "billing", name: "Billing", note: "Money and invoices" }, { id: "ana", name: "Ana", note: "When it isn’t sure", person: true }]}
  onCorrect={(letter, desk) => teach(letter, desk)}
/>
```

## Props

- `router: string` The name of the agent that sorts.
- `letters: RoutedLetter[]` Newest last. Only the last three of each desk are drawn.
- `desks: RouterDesk[]`
- `onCorrect?: (letterId: string, deskId: string) => void` Moves a letter to the right desk. Use it to teach the router.

## Types

```ts
export type RoutedLetter = {
  id: string;
  /** What it is about, in a few words. */
  title: string;
  from: string;
  /** Where it came in, 18 pixels wide. */
  logo?: ReactNode;
  /** The id of its desk. Leave it out while it is being read. */
  desk?: string;
  /** How sure the router was, from 0 to 1. */
  sure?: number;
};

export type RouterDesk = {
  id: string;
  name: string;
  /** What it takes care of. */
  note: string;
  brand?: AiBrand;
  /** The desk of a person, for what the router isn't sure about. */
  person?: boolean;
};

// from "@/components/boraui/ai-logo"
export type AiBrand = "claude" | "claude-code" | "openai" | "codex" | "gemini" | "antigravity" | "kimi" | "deepseek" | "qwen" | "grok" | "mistral" | "meta" | "perplexity" | "zai" | "minimax" | "cursor" | "copilot" | "ollama";
```

## Good to know

- A letter without a desk is being read. Give it a desk and it flies there.
- Always include a person for what the agent isn’t sure about.
