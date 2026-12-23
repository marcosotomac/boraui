# Status Icon

One icon per state, the same everywhere.

- **Use it when:** Showing the state of agent work beside its name.
- **Not when:** It would be decoration.

```bash
npx shadcn@latest add marcosotomac/boraui/status-icon
```

```tsx
import { StatusIcon } from "@/components/boraui/status-icon";

<StatusIcon status="running" />
```

## Props

- `status: Status` waiting means a person has to act.
- `label?: string | null` Read by screen readers. Pass null when the text beside it already says it.

## Types

```ts
export type Status = "queued" | "running" | "waiting" | "success" | "error" | "skipped";
```

## Good to know

- Pass label={null} when the text beside it already says the state.
