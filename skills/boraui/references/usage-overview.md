# Usage Overview

What was spent, when, and by whom.

- **Use it when:** People control the cost of agents or models.
- **Not when:** They need an invoice.

```bash
npx shadcn@latest add marcosotomac/boraui/usage-overview
```

```tsx
import { UsageOverview } from "@/components/boraui/usage-overview";

<UsageOverview
  budget={400}
  periods={[{
    id: "7d", label: "7 days",
    spend: [{ label: "Mon", value: 38 }],
    breakdown: [{ name: "Support", runs: 412, tokens: 8_200_000, spend: 38 }],
  }]}
/>
```

## Props

- `periods: UsagePeriod[]`
- `title?: string`
- `breakdownLabel?: string` Header of the first table column: "Agent".
- `currency?: string`
- `budget?: number` Spending limit for the period shown. Adds what is left.

## Types

```ts
export type UsagePeriod = {
  id: string;
  /** Short: "7 days". */
  label: string;
  /** Spend per day or per hour, oldest first. */
  spend: { label: string; value: number }[];
  /** Spend per agent, model or team. Should add up to the chart. */
  breakdown: { name: string; runs: number; tokens: number; spend: number }[];
};
```
