# Volume Profile

At which prices people agreed. The longest bar is where most of it happened, and the lit ones hold most of the day.

- **Use it when:** The price where things traded matters more than when.
- **Not when:** Time matters more. Use Candlestick Chart.

```bash
npx shadcn@latest add marcosotomac/boraui/volume-profile
```

```tsx
import { VolumeProfile } from "@/components/boraui/volume-profile";

<VolumeProfile label="BTC / USD, today" unit="BTC" levels={[{ from: 64000, to: 64100, volume: 18 }]} />
```

## Props

- `label: string` What is traded and when: "BTC / USD, today".
- `levels: { from: number; to: number; volume: number }[]` Price bands of the same size, from low to high, with what was traded in each.
- `unit?: string` The unit of the volume: "BTC".
- `area?: number` How much of the volume counts as the fair area, from 0 to 1.
- `mark?: ReactNode`
- `actions?: ReactNode`
- `format?: (price: number) => string`
- `height?: number` Plot height in pixels.

## Good to know

- It finds the busiest price and the fair area by itself.
