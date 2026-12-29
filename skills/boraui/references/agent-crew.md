# Agent Crew

Live roster of agents working together, with state filters, spend and stop or retry controls.

- **Use it when:** An operator monitors several active agents and needs to interrupt or retry individuals.
- **Not when:** You want a spatial ambient view of the team. Use Agent Room.

```bash
npx shadcn@latest add marcosotomac/boraui/agent-crew
```

```tsx
import { AgentCrew } from "@/components/boraui/agent-crew";

<AgentCrew
  title="Launch crew"
  members={members}
  onSelect={(member) => inspect(member.id)}
  onInterrupt={(member) => stopAgent(member.id)}
  onResume={(member) => retryAgent(member.id)}
/>
```

## Props

- `title?: string` Crew or mission name.
- `members: CrewMember[]` Agents currently assigned to the work.
- `selectedId?: string` Currently selected member id.
- `onSelect?: (member: CrewMember) => void` Called when the person opens an agent to inspect it.
- `onInterrupt?: (member: CrewMember) => void | Promise<void>` Called when the person pauses or stops a running agent.
- `onResume?: (member: CrewMember) => void | Promise<void>` Called when the person retries or resumes a failed or skipped agent.
- `currency?: string` ISO currency code. Defaults to USD.

## Types

```ts
export type CrewMember = {
  id: string;
  /** Name of the agent. Drives its wind mark. */
  name: string;
  /** Role or specialty, like "Researcher" or "QA". */
  role: string;
  /** What this agent is working on right now. */
  task: string;
  status: Status;
  /** Model label, like "Claude Opus" or "Codex". */
  model?: string;
  /** Official AI brand logo for the model powering this agent. */
  brand?: AiBrand;
  /** Real connected apps this agent is working across. */
  apps?: AppName[];
  /** Elapsed time in milliseconds. */
  durationMs?: number;
  /** Spend for this agent in the crew's currency. */
  cost?: number;
};

// from "@/components/boraui/status-icon"
export type Status = "queued" | "running" | "waiting" | "success" | "error" | "skipped";

// from "@/components/boraui/ai-logo"
export type AiBrand = "claude" | "claude-code" | "openai" | "codex" | "gemini" | "antigravity" | "kimi" | "deepseek" | "qwen" | "grok" | "mistral" | "meta" | "perplexity" | "zai" | "minimax" | "cursor" | "copilot" | "ollama";

// from "@/components/boraui/app-logo"
export type AppName = "facebook" | "odoo" | "sap" | "instagram" | "tiktok" | "youtube" | "x" | "linkedin" | "gmail" | "outlook" | "google-calendar" | "google-drive" | "google-sheets" | "slack" | "teams" | "excel" | "onedrive" | "notion" | "github" | "linear" | "figma" | "stripe" | "salesforce" | "shopify" | "asana" | "zoom" | "dropbox" | "discord" | "whatsapp" | "trello";
```

## Good to know

- Supports official AI brand logos next to each agent's model name.
- A failed stop or retry keeps the crew state intact and announces the error.
