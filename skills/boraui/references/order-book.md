# Order Book

Who wants to buy and who wants to sell, at every price. The depth breathes behind the numbers, so they never move.

- **Use it when:** People place orders and need to see the other side.
- **Not when:** They only need the price.

```bash
npx shadcn@latest add marcosotomac/boraui/order-book
```

```tsx
import { OrderBook } from "@/components/boraui/order-book";

<OrderBook
  label="SOL / USD"
  asks={[{ price: 246, size: 284 }]}
  bids={[{ price: 245.7, size: 194 }]}
  onPick={setPrice}
/>
```

## Props

- `label: string` What is traded: "SOL / USD".
- `asks: { price: number; size: number }[]` People who sell, the cheapest first.
- `bids: { price: number; size: number }[]` People who buy, the one who pays most first.
- `unit?: string` The unit of the size: "SOL".
- `mark?: ReactNode` The logo of what is traded.
- `actions?: ReactNode` Buttons or a note at the end of the title.
- `format?: (price: number) => string`
- `onPick?: (price: number) => void` Called with the price of the row people press.

## Good to know

- Both lists go from the best price to the worst.
- It is a real table, so screen readers read it row by row.
