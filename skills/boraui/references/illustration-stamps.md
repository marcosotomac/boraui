# Stamps Scene

A paper that has to go past every desk. Press a rubber stamp and it comes down and leaves its ink.

- **Use it when:** Explaining an approval with several people.
- **Not when:** Somebody is approving something for real. Use Approval Card.

```bash
npx shadcn@latest add marcosotomac/boraui/illustration-stamps
```

```tsx
import { IllustrationStamps } from "@/components/boraui/illustration-stamps";

<IllustrationStamps
  title="Release of cargo"
  desks={[{ desk: "Accounts", mark: "Paid", date: "13 Nov" }, { desk: "Customs", mark: "Cleared", date: "15 Nov" }]}
/>
```

## Props

- `desks: StampDesk[]` Three fit a paper.
- `title: string`
- `note?: string`
- `defaultStamped?: number` How many have stamped it already.
- `onStamp?: (desk: StampDesk) => void`

## Types

```ts
export type StampDesk = { /** Who holds the stamp. */ desk: string; /** One word, what the stamp leaves on the paper. */ mark: string; /** The small line under it. */ date?: string };
```

## Good to know

- The ink is drawn with a grain, so no mark looks printed.
- Press a stamp again to clean its mark.
