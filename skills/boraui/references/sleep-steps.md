# Sleep Steps

A night as steps going down into deep sleep and back up. Walk over it and it tells you where you were at that hour.

- **Use it when:** Someone goes through a few states over time.
- **Not when:** The states have no order. Use Status Bar.

```bash
npx shadcn@latest add marcosotomac/boraui/sleep-steps
```

```tsx
import { SleepSteps } from "@/components/boraui/sleep-steps";

<SleepSteps start="23:16" stages={[{ stage: "light", minutes: 22 }, { stage: "deep", minutes: 41 }, …]} />
```

## Props

- `stages: { stage: SleepStage; minutes: number }[]` The night in order.
- `start: string` When it began, as in "23:16".
- `label?: string`
- `words?: Partial<Record<SleepStage, string>>` The word for each stage.
- `bare?: boolean`

## Types

```ts
export type SleepStage = "awake" | "dream" | "light" | "deep";
```

## Good to know

- The total leaves out the time awake.
- Change the names with words.
