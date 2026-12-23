# Card Pocket

The card of an agent, in its own pocket. The stitches fill as it spends.

- **Use it when:** An agent can pay on its own, with a limit.
- **Not when:** You compare what many agents spend. Use Data Table.

```bash
npx shadcn@latest add marcosotomac/boraui/card-pocket
```

```tsx
import { CardPocket } from "@/components/boraui/card-pocket";

<CardPocket
  agent={{ name: "Researcher", character: "peaks" }}
  last4="4821"
  spent={128.5}
  limit={200}
  details={[{ label: "Expires", value: "08/29" }]}
  frozen={frozen}
  onFreeze={setFrozen}
/>
```

## Props

- `agent: { name: string; character?: AgentCharacter; hue?: AgentHue }` Who the card belongs to.
- `last4: string` The last digits, always in view.
- `details?: { label: string; value: string }[]` Any other detail of the card, shown only while it is out: an expiry date, a rule, a team.
- `spent: number` What it has spent, in the currency below.
- `limit: number` What it may spend. The stitches of the pocket fill up as it gets closer.
- `currency?: string` ISO currency code.
- `period?: string` The period of the limit.
- `logo?: ReactNode` The logo of the bank or the network.
- `frozen?: boolean` Frozen cards stay in the pocket, without color.
- `onFreeze?: (frozen: boolean) => void` Adds a button to freeze the card and to bring it back.

## Types

```ts
// from "@/components/boraui/agent-mark"
export type AgentCharacter = "sail" | "puff" | "drop" | "crest" | "kite" | "pebble" | "peaks" | "clover" | "dome" | "reed" | "sprout" | "curl";

// from "@/components/boraui/agent-mark"
export type AgentHue = "blue" | "violet" | "teal" | "pink" | "green" | "ink";
```

## Good to know

- Pass only the last four digits. Never send the full number to the browser.
- The spend is also written, so the stitches are never the only way to read it.
