# Bar Chart

Bars that grow, stack, lie down and change places without ever jumping.

- **Use it when:** Comparing amounts across periods or groups.
- **Not when:** There is one number. Show the number.

```bash
npx shadcn@latest add marcosotomac/boraui/bar-chart
```

```tsx
import { BarChart } from "@/components/boraui/bar-chart";

<BarChart
  label="Revenue by region"
  series={["Plans", "Services"]}
  data={[{ label: "Europe", values: [102, 61] }, { label: "Africa", values: [23, 18] }]}
  stacked
/>
```

## Props

- `label: string` What the bars measure, for example "Tokens per day".
- `data: { label: string; value?: number; values?: number[] }[]` One value for each bar, or several values, one for each series.
- `series?: string[]` The name of each series, in the order of the values. Up to six.
- `stacked?: boolean` Puts the series on top of each other instead of side by side.
- `horizontal?: boolean` Bars from left to right. Better when the names are long.
- `sorted?: boolean` Longest first. The bars slide to their new place.
- `format?: (value: number) => string` Formats values in the axis and the tooltip.
- `height?: number` Plot height in pixels.

## Good to know

- The axis starts at zero. Negative values are not supported.
- For a single series, give each bar a value and leave out series.
