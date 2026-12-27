# Treemap

Every part takes the room it deserves, next to its own kind. When the numbers change, the tiles move over.

- **Use it when:** Many parts in a few groups: budgets, portfolios, storage.
- **Not when:** There are fewer than six parts. Use Donut Chart.

```bash
npx shadcn@latest add marcosotomac/boraui/treemap
```

```tsx
import { Treemap } from "@/components/boraui/treemap";

<Treemap
  label="What our software costs"
  groups={[{ name: "Cloud", items: [{ name: "AWS", value: 2100, mark: <TechLogo tech="aws" label={null} /> }] }]}
/>
```

## Props

- `label: string` What the whole is: "Portfolio by company".
- `groups: TreemapGroup[]` Up to six groups. Each keeps its color when the values change.
- `format?: (value: number) => string`
- `height?: number` Plot height in pixels.

## Types

```ts
export type TreemapGroup = {
  name: string;
  items: { name: string; value: number; /** The logo of a company, or an icon. */ mark?: ReactNode }[];
};
```

## Good to know

- Small tiles hide their text. The note and the table keep it.
- Up to six groups.
