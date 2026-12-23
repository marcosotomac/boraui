# Bar Chart

Amounts over time or by category, readable with the keyboard.

- **Use it when:** Comparing one measure across periods or groups.
- **Not when:** There is one number. Show the number.

```bash
npx shadcn@latest add marcosotomac/boraui/bar-chart
```

```tsx
import { BarChart } from "@/components/boraui/bar-chart";

<BarChart label="Runs per day" data={[{ label: "Mon", value: 42 }, { label: "Tue", value: 61 }]} />
```

## Props

- `label: string` What the bars measure, for example "Tokens per day".
- `data: { label: string; value: number }[]`
- `format?: (value: number) => string` Formats values in the axis and the tooltip.
- `height?: number` Plot height in pixels.

## Good to know

- The axis starts at zero. Negative values are not supported.
- A table with the same data is there for screen readers.
