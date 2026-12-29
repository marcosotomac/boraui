# Agent Ops Screen

A shift of agents counted in beads: what went well stacks up, what failed hangs below.

- **Use it when:** Someone watches several agents in production and has to fix what fails.
- **Not when:** You want to follow one run. Use Agent Run.

```bash
npx shadcn@latest add marcosotomac/boraui/agent-ops-screen
```

```tsx
import { AgentOpsScreen } from "@/components/boraui/agent-ops-screen";

<AgentOpsScreen
  frame={frame}
  hours={hours}
  measures={[{ id: "runs", label: "Runs", values: runs, bad: failed, note: "18% more than yesterday" }]}
  agents={agents}
  reasons={reasons}
  feed={feed}
  onFix={(reason) => fix(reason)}
/>
```

## Props

- `frame: Omit<DeskFrameProps, "children">`
- `hours: string[]`
- `measures: OpsMeasure[]`
- `marks?: { hour: number; label: string }[]` Things that happened at an hour and explain a change.
- `agents: OpsAgent[]`
- `reasons: { label: string; count: number; /** What fixes it. */ fix?: string }[]` Why runs failed.
- `feed: { id: string; agent: string; text: string; time: string; tone?: "good" | "bad" | "wait" }[]`
- `onToggle?: (agent: string, working: boolean) => void`
- `onFix?: (reason: string) => void | Promise<void>`

## Types

```ts
// from "@/components/boraui/desk-frame"
export type DeskFrameProps = {
  brand: { name: string; logo: ReactNode };
  /** The company or team that is open. */
  team?: { name: string; note?: string };
  nav: DeskPlace[];
  groups?: { label: string; items: DeskPlace[] }[];
  current: string;
  onNavigate?: (id: string) => void;
  /** Something that fills up, at the bottom. */
  meter?: { label: string; value: string; of?: string; part: number };
  person: { name: string; role: string };
  /** What the page is called, or the way to it. */
  title: ReactNode;
  /** A few quiet words beside the title. */
  note?: ReactNode;
  tools?: ReactNode;
  /** The one color of the app. */
  accent?: string;
  /** Follows the page if you leave it out. */
  tone?: "light" | "dark";
  children: ReactNode;
  className?: string;
};

// from "@/components/boraui/desk-frame"
export type DeskPlace = { id: string; label: string; icon?: DeskIconName | ReactNode; count?: number; /** A dot instead of an icon. */ dot?: string; note?: string };

// from "@/components/boraui/desk-frame"
export type DeskIconName = "home" | "inbox" | "money" | "people" | "person" | "send" | "calendar" | "clock" | "link" | "target" | "layers" | "bug" | "flag" | "chart" | "shield" | "key" | "bell" | "book" | "ticket" | "phone" | "bot" | "pulse" | "route" | "scale" | "alarm" | "sliders" | "building" | "warning" | "search" | "plus" | "chat" | "folder" | "down" | "check" | "back" | "lock";

export type OpsMeasure = {
  id: string;
  label: string;
  /** One number for each hour. */
  values: number[];
  /** The part of each hour that went wrong. It hangs below the line. */
  bad?: number[];
  /** How the hours become one number. */
  by?: "sum" | "mean" | "last";
  format?: Intl.NumberFormatOptions;
  note: string;
  tone?: "good" | "bad";
};

export type OpsAgent = { id: string; name: string; brand: AiBrand; job: string; runs: number; cost: number; state: "working" | "waiting" | "stopped"; /** The last stretches: 1 went well, 0 did not, 0.5 was slow. */ beat: number[] };

// from "@/components/boraui/ai-logo"
export type AiBrand = "claude" | "claude-code" | "openai" | "codex" | "gemini" | "antigravity" | "kimi" | "deepseek" | "qwen" | "grok" | "mistral" | "meta" | "perplexity" | "zai" | "minimax" | "cursor" | "copilot" | "ollama";
```

## Good to know

- Each number is a tab that opens its own hours.
- Point at an hour and the number above turns into that hour.
