# Price Target Fan

What a price did, and the three ways it could go. Walk into the future and the fan opens under your finger.

- **Use it when:** There is a history and a few opinions about the future.
- **Not when:** The future is a range you calculated. Use Tide Chart.

```bash
npx shadcn@latest add marcosotomac/boraui/price-target-fan
```

```tsx
import { PriceTargetFan } from "@/components/boraui/price-target-fan";

<PriceTargetFan
  label="Andina Coffee"
  history={[{ label: "Nov 2026", price: 171 }, { label: "Dec 2026", price: 178 }]}
  targets={{ low: 158, mean: 214, high: 246 }}
  horizon="Dec 2027"
/>
```

## Props

- `label: string` What it is the price of: "Apple".
- `history: { label: string; price: number }[]` Oldest first. The last one is now.
- `targets: { low: number; mean: number; high: number }` Where people who study it think it will go.
- `horizon: string` When the targets are for: "Dec 2027".
- `mark?: ReactNode`
- `format?: Intl.NumberFormatOptions` How to write the price, as Intl.NumberFormat options.
- `height?: number` Plot height in pixels.

## Good to know

- Dotted lines are opinions. The solid one happened.
