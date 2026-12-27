# Swap Panel

Money for money. Figures rise one by one as you type, the two sides trade places with a turn, and it tells you when it is too much.

- **Use it when:** People change one thing for another: currencies, credits, points.
- **Not when:** Only one side changes. Use Text Field.

```bash
npx shadcn@latest add marcosotomac/boraui/swap-panel
```

```tsx
import { SwapPanel } from "@/components/boraui/swap-panel";

<SwapPanel
  coins={[{ id: "usd", code: "USD", name: "US dollar", icon: <Dollar />, worth: 1, have: 1840 }, …]}
  onSwap={async ({ from, to, amount }) => trade(from, to, amount)}
/>
```

## Props

- `coins: SwapCoin[]`
- `defaultFrom?: string`
- `defaultTo?: string`
- `defaultAmount?: string`
- `sign?: string` What the worth is counted in.
- `onSwap: (swap: { from: string; to: string; amount: number; gets: number }) => void | Promise<void>` Reject with a reason and it stays as it was.
- `action?: string`
- `sound?: boolean`

## Types

```ts
export type SwapCoin = {
  id: string;
  /** "EUR", "USDC". */
  code: string;
  name: string;
  icon: ReactNode;
  /** What one is worth, in the same money for all of them. */
  worth: number;
  /** How much you have. */
  have: number;
  decimals?: number;
};
```

## Good to know

- You bring the rates: worth is what one is worth, in the same money for all.
- It never sends more than people have.
- Reject in onSwap and nothing moves.
