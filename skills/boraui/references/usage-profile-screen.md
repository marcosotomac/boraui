# Usage Profile Screen

A year with your agents, by day, by week or all together, and who did the work.

- **Use it when:** People want to see their own use of agents and models.
- **Not when:** You need the limits of a team. Use Usage Overview.

```bash
npx shadcn@latest add marcosotomac/boraui/usage-profile-screen
```

```tsx
import { UsageProfileScreen } from "@/components/boraui/usage-profile-screen";

<UsageProfileScreen
  frame={frame}
  person={{ name: "Rafael Prado", handle: "@rafa" }}
  days={tokensByDay}
  until="2026-12-14"
  periods={periods}
/>
```

## Props

- `frame: Omit<DeskFrameProps, "children">`
- `person: { name: string; handle: string; photo?: ReactNode; note?: ReactNode }`
- `days: number[]` Tokens of each day, the oldest first. A year fits best.
- `until: string` The last of those days, as 2026-12-14.
- `periods: UsagePeriod[]`
- `facts?: { label: string; value: string }[]` Two or three facts that only you know.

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

export type UsagePeriod = {
  id: string;
  label: string;
  agents: { brand: AiBrand; name: string; tokens: number }[];
  models: { brand: AiBrand; name: string; tokens: number }[];
};

// from "@/components/boraui/ai-logo"
export type AiBrand = "claude" | "claude-code" | "openai" | "codex" | "gemini" | "antigravity" | "kimi" | "deepseek" | "qwen" | "grok" | "mistral" | "meta" | "perplexity" | "zai" | "minimax" | "cursor" | "copilot" | "ollama";
```

## Good to know

- The ring around the portrait is made from the last 120 days.
- Shades go by rank, so one huge day doesn’t turn the rest of the year gray.
