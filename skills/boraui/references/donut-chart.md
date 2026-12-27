# Donut Chart

Parts of a whole as rounded arcs. Point at one and the middle tells you how much it is.

- **Use it when:** Two to six parts of one total.
- **Not when:** Parts are almost equal, or there are many. Use Bar Chart.

```bash
npx shadcn@latest add marcosotomac/boraui/donut-chart
```

```tsx
import { DonutChart } from "@/components/boraui/donut-chart";

<DonutChart
  label="Monthly revenue"
  parts={[{ name: "Team", value: 42900 }, { name: "Starter", value: 18400 }]}
  format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
  value={plan}
  onChange={setPlan}
/>
```

## Props

- `label: string` What the whole is: "Monthly revenue".
- `parts: { name: string; value: number }[]` Two to six parts. Group the rest as "Other".
- `format?: Intl.NumberFormatOptions` How to write the values, as Intl.NumberFormat options.
- `value?: string | null` The part people chose, if choosing does something in your page.
- `onChange?: (name: string | null) => void`

## Good to know

- Pass onChange to let people filter by a part.
