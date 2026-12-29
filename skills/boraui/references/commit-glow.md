# Commit Glow

Your last months as a panel of small lights. They wake up under your hand, and a new commit sends a wave through all of them.

- **Use it when:** Showing that a person or a project is alive.
- **Not when:** People need the exact dates. Use Commit Calendar.

```bash
npx shadcn@latest add marcosotomac/boraui/commit-glow
```

```tsx
import { CommitGlow } from "@/components/boraui/commit-glow";

<CommitGlow days={[0, 3, 7, 2, …]} />
```

## Props

- `days: number[]` What was done each day, the oldest first. Seven make a column.
- `icon?: ReactNode`
- `unit?: string`
- `color?: string`
- `label?: string`
- `bare?: boolean`

## Good to know

- The oldest day goes first, and seven make a column.
- The number above turns into the day you touch.
