# Key Figures

The few numbers that answer the question, each with the breeze that brought it here.

- **Use it when:** Two to four numbers sum up an answer or a page.
- **Not when:** People compare many rows. Use Data Table.

```bash
npx shadcn@latest add marcosotomac/boraui/key-figures
```

```tsx
import { KeyFigures } from "@/components/boraui/key-figures";

<KeyFigures than="than last year" figures={[{ label: "Revenue", value: "$1.16M", change: 22.4, trail: weekly }]} />
```

## Props

- `figures: KeyFigure[]`
- `than?: string` What the change compares with: "than last year".

## Types

```ts
export type KeyFigure = {
  label: string;
  /** Already formatted: "$1.24M". */
  value: ReactNode;
  /** Compared with before: 18.2 is up 18.2%. */
  change?: number;
  /** Set it when going down is the good news, like churn. */
  lowerIsBetter?: boolean;
  /** The recent past, oldest first. Eight to twenty points. */
  trail?: number[];
};
```

## Good to know

- The words more and less say the direction, so color is never alone.
- Set lowerIsBetter when going down is good news.
