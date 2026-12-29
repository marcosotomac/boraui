# Launch Plan Screen

A launch as a railway. Steps are stations, agents ride the track and every arrival opens the next stretch.

- **Use it when:** Steps depend on each other and coding agents do the work.
- **Not when:** Tasks don’t wait for each other. Use Task Plan.

```bash
npx shadcn@latest add marcosotomac/boraui/launch-plan-screen
```

```tsx
import { LaunchPlanScreen } from "@/components/boraui/launch-plan-screen";

<LaunchPlanScreen
  frame={frame}
  steps={[{ id: "S-44", title: "Undo a bad update", about: "One button back.", repo: "harbor-api", branch: "feat/undo", needs: ["S-42"] }]}
  agents={[{ brand: "codex", name: "Codex" }]}
  log={log}
  onLaunch={(step, agent) => run(step, agent)}
/>
```

## Props

- `frame: Omit<DeskFrameProps, "children">`
- `steps: PlanStep[]` The steps, in any order. The track draws itself from what each one needs.
- `agents: { brand: AiBrand; name: string; /** Why it can’t work right now. */ problem?: string }[]`
- `log: { id: string; title: string; note: string; time: string }[]`
- `onLaunch: (step: string, agent: AiBrand) => Promise<void>` Resolves when the agent finishes. What waited for it opens up.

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

export type PlanStep = {
  id: string;
  title: string;
  /** What it is about, in a sentence. */
  about: string;
  /** The repository it touches. */
  repo: string;
  branch: string;
  /** Steps that have to be done first. */
  needs?: string[];
  /** Who did it, if it is done. */
  doneBy?: AiBrand;
};

// from "@/components/boraui/ai-logo"
export type AiBrand = "claude" | "claude-code" | "openai" | "codex" | "gemini" | "antigravity" | "kimi" | "deepseek" | "qwen" | "grok" | "mistral" | "meta" | "perplexity" | "zai" | "minimax" | "cursor" | "copilot" | "ollama";
```

## Good to know

- The track draws itself from needs, so nobody places anything by hand.
- Drag an agent onto an open station, or pick both and press Send.
- If onLaunch fails, the station opens again.
