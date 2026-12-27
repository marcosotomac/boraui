# Liquidity Heatmap

Where the big orders wait. They glow like embers, and the price walks between them.

- **Use it when:** Showing an amount over price and time, or over any two scales.
- **Not when:** One scale is enough. Use Volume Profile.

```bash
npx shadcn@latest add marcosotomac/boraui/liquidity-heatmap
```

```tsx
import { LiquidityHeatmap } from "@/components/boraui/liquidity-heatmap";

<LiquidityHeatmap label="SOL / USD, orders that wait" times={times} prices={prices} depth={depth} trace={paid} unit="SOL" />
```

## Props

- `label: string` What is traded: "SOL / USD, orders that wait".
- `times: string[]` The moments, oldest first.
- `prices: number[]` The prices, from high to low.
- `depth: number[][]` For each price, how much waits at each moment.
- `trace: number[]` The price that was paid at each moment.
- `unit?: string`
- `mark?: ReactNode`
- `actions?: ReactNode`
- `format?: (price: number) => string`
- `height?: number` Plot height in pixels.

## Good to know

- depth has one row for each price and one value for each moment.
- One color that gets brighter, so it also reads in gray.
