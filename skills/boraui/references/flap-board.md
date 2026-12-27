# Flap Board

The board of the old stations. Every letter is a pair of flaps that fall until they find the right one.

- **Use it when:** A few lines that change now and then and people watch from far, such as runs, orders or arrivals.
- **Not when:** The text is long or changes every second. Use Data Table.

```bash
npx shadcn@latest add marcosotomac/boraui/flap-board
```

```tsx
import { FlapBoard } from "@/components/boraui/flap-board";

<FlapBoard
  label="What every agent is doing"
  columns={[{ label: "Agent", size: 11 }, { label: "Status", size: 9 }]}
  rows={runs.map((run) => ({ id: run.id, icon: <AiLogo brand={run.brand} />, cells: [run.name, run.status] }))}
/>
```

## Props

- `columns: { label: string; size: number; /** Leaves when the board is narrow. */ optional?: boolean }[]` The name of each column and how many letters fit in it.
- `rows: FlapRow[]` Change them and only the letters that are different turn.
- `label: string` What the board is about, for screen readers.
- `sound?: boolean` Clacks while the letters turn.
- `onPress?: (id: string) => void` Called when someone presses a row.

## Types

```ts
export type FlapRow = {
  id: string;
  /** A logo before the words. */
  icon?: ReactNode;
  /** One text for each column. */
  cells: string[];
};
```

## Good to know

- Only the letters that change turn.
- It shows capitals, numbers and a few signs. Screen readers get your text as you wrote it.
- The size of each column is in letters, and what doesn’t fit is cut.
- With reduced motion the letters just change.
