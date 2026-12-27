# Card Table

Cards on a cloth. They fly from the deck, turn over in the air and fan out in your hand; throw one on the pile to play it.

- **Use it when:** Choosing one thing from a handful should be a pleasure: agents, prompts, plans, prizes.
- **Not when:** The order matters or there are more than a dozen. Use a list.

```bash
npx shadcn@latest add marcosotomac/boraui/card-table
```

```tsx
import { CardTable } from "@/components/boraui/card-table";

<CardTable
  cards={agents.map((agent) => ({ id: agent.id, label: agent.name, face: <AgentFace agent={agent} /> }))}
  deal={5}
  onPlay={start}
/>
```

## Props

- `cards: TableCard[]`
- `deal?: number` How many come to your hand at the start.
- `hold?: number` The most you can hold.
- `onPlay?: (id: string) => void` Called when a card lands on the pile.
- `back?: ReactNode` What is printed on the back of all of them.
- `cloth?: string` The cloth of the table.
- `height?: number`
- `sound?: boolean`
- `label?: string`

## Types

```ts
export type TableCard = {
  id: string;
  /** What it says out loud: "Claude, planner". */
  label: string;
  /** What is printed on it. It fills the card. */
  face: ReactNode;
};
```

## Good to know

- Drag a card up to throw it, or just press it. With the keyboard, Tab goes through your hand and Enter plays.
- The first hand waits until people can see the table.
- What you put in face fills a card of 104 by 148 pixels.
- With reduced motion, cards change place without the flight.
