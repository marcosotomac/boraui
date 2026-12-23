# Rolling Number

Digits roll to their new value.

- **Use it when:** A number changes while people look at it.
- **Not when:** It changes several times per second.

```bash
npx shadcn@latest add marcosotomac/boraui/rolling-number
```

```tsx
import { RollingNumber } from "@/components/boraui/rolling-number";

<RollingNumber value={total} format={{ style: "currency", currency: "USD" }} />
```

## Props

- `value: number`
- `format?: Intl.NumberFormatOptions` Intl.NumberFormat options: currency, compact, decimals.
- `locale?: string` Set it explicitly so the server and the browser agree.
