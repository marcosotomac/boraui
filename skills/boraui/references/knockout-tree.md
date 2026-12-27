# Knockout Tree

Everyone’s way to the final. Pass over a name and its whole path lights up; go round by round and the tree folds and opens.

- **Use it when:** A tournament, a contest between models or designs, anything where one of two goes on.
- **Not when:** Everyone plays everyone. Use Data Table.

```bash
npx shadcn@latest add marcosotomac/boraui/knockout-tree
```

```tsx
import { KnockoutTree } from "@/components/boraui/knockout-tree";

<KnockoutTree
  rounds={[
    { name: "Semi-finals", matches: [{ id: "s1", sides: [{ id: "a", name: "Ana", score: 3 }, { id: "b", name: "Leo", score: 1 }], winner: "a" }, …] },
    { name: "Final", matches: [{ id: "f", when: "Sunday", sides: [{ id: "a", name: "Ana" }] }] },
  ]}
/>
```

## Props

- `rounds: { name: string; matches: KnockoutMatch[] }[]` From the first round to the final. Each one has half the matches of the one before.
- `defaultRound?: number` The round it starts at, from 0.
- `unknown?: string` Shown instead of a name nobody has yet.
- `label?: string`

## Types

```ts
export type KnockoutMatch = {
  id: string;
  /** When it is, or how it ended: "Sat 18:00", "Final". */
  when?: string;
  live?: boolean;
  sides: [KnockoutSide?, KnockoutSide?];
  /** The id of the side that goes on. */
  winner?: string;
};

export type KnockoutSide = { id: string; name: string; logo?: ReactNode; score?: number | string };
```

## Good to know

- It shows three rounds, two or one, as many as fit.
- Press a name to keep its path lit.
- Leave a side out while nobody knows who it is.
