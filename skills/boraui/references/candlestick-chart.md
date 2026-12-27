# Candlestick Chart

Prices that breathe. The last candle stretches as it trades, and the whole chart makes room when the price runs away.

- **Use it when:** People trade, or watch a price closely.
- **Not when:** They only want to know if it went up. Use Sparkline.

```bash
npx shadcn@latest add marcosotomac/boraui/candlestick-chart
```

```tsx
import { CandlestickChart } from "@/components/boraui/candlestick-chart";

<CandlestickChart
  label="ETH / USD, 5 min"
  candles={[{ id: 1, time: "14:05", open: 2360, high: 2372, low: 2351, close: 2369, volume: 278 }]}
/>
```

## Props

- `label: string` What is traded and how long each candle lasts: "ETH / USD, 5 min".
- `candles: Candle[]` Oldest first. Keep each id: the last candle moves in place, and a new one pushes the rest along.
- `mark?: ReactNode` The logo of what is traded.
- `actions?: ReactNode` Buttons or a note at the end of the title: a range, "Simulated".
- `format?: (value: number) => string`
- `height?: number` Plot height in pixels, volume included.

## Types

```ts
export type Candle = { id: string | number; time: string; open: number; high: number; low: number; close: number; volume?: number };
```

## Good to know

- Keep the id of each candle. To move on, drop the first and add one at the end.
