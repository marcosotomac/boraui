# Loose Rows

Questions in one block. The one you open lets go of the rest, with a little bounce, and they close ranks when it is done.

- **Use it when:** Questions and answers, settings by topic, details most people skip.
- **Not when:** Everyone needs to read all of it. Leave it open on the page.

```bash
npx shadcn@latest add marcosotomac/boraui/loose-rows
```

```tsx
import { LooseRows } from "@/components/boraui/loose-rows";

<LooseRows
  rows={[{ id: "free", title: "Is it really free?", icon: <CoinIcon />, content: <p>All of it.</p> }]}
  defaultOpen="free"
/>
```

## Props

- `rows: LooseRow[]`
- `defaultOpen?: string`
- `many?: boolean` Lets several stay open.
- `onChange?: (open: string[]) => void`

## Types

```ts
export type LooseRow = { id: string; title: string; icon?: ReactNode; content: ReactNode };
```

## Good to know

- One stays open at a time. Pass many to keep several.
- Icons are optional and fit in 36 pixels.
