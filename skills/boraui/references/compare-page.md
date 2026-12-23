# Compare Page

The same job done two ways against one clock that people can wind back and forth.

- **Use it when:** People are choosing between you and what they do today.
- **Not when:** The difference is a list of features. Use a table.

```bash
npx shadcn@latest add marcosotomac/boraui/compare-page
```

```tsx
import { ComparePage } from "@/components/boraui/compare-page";

<ComparePage
  title="A refund by hand, and a refund with Acme"
  description="Drag the clock to see where the time goes."
  job="Refund a damaged jacket"
  lanes={[byHand, withAcme]}
  rows={rows}
  notFor={{ title: "When you’re better off without us", items: reasons }}
/>
```

## Props

- `header?: ReactNode` A Site Header.
- `title: string`
- `description: ReactNode`
- `job: string` The job both sides do: "Refund a damaged jacket".
- `lanes: [CompareLane, CompareLane]` The slower side first.
- `startsAt?: number` Minutes after midnight when both begin. Defaults to 9:00.
- `rows: { label: string; values: [ReactNode, ReactNode]; /** The side that comes out ahead, if one does. */ wins?: 0 | 1 }[]` One row for each thing people weigh. Say it plainly when the other side wins.
- `notFor?: { title: string; items: string[] }` Cases where the first side is the better choice.
- `action?: ReactNode`
- `footer?: ReactNode`

## Types

```ts
export type CompareLane = {
  title: string;
  /** Who does the work. Gives the lane its character. */
  agent?: string;
  /** In order. Each one says how many minutes it takes, waiting included. */
  steps: { title: string; minutes: number; logo?: ReactNode }[];
};
```

## Good to know

- It contains the h1 of the page.
- The clock starts when it comes into view, and shows the end right away with reduced motion.
- Measure the times you show, and mark the rows where the other side wins.
