# Decision Deck

Pending decisions as cards you can hold: push right to approve, left to refuse.

- **Use it when:** Several small decisions wait and each takes a glance.
- **Not when:** A decision needs reading or comparing. Use Approval Inbox.

```bash
npx shadcn@latest add marcosotomac/boraui/decision-deck
```

```tsx
import { DecisionDeck } from "@/components/boraui/decision-deck";

<DecisionDeck
  decisions={[{ id: "1", agent: "Billing", title: "Refund $48.00 to Ana?", details: [{ label: "Order", value: "10482" }] }]}
  onAnswer={(id, answer) => save(id, answer)}
  onUndo={(id) => reopen(id)}
/>
```

## Props

- `decisions: Decision[]`
- `onAnswer: (id: string, answer: "approve" | "deny") => void | Promise<void>` Reject to bring the card back.
- `onUndo?: (id: string) => void` Shows Undo after each answer.
- `empty?: ReactNode` Shown when nothing is left.

## Types

```ts
export type Decision = {
  id: string;
  agent: string;
  /** A question that yes or no answers: "Refund $48.00 to Ana?". */
  title: string;
  description?: string;
  /** The logo of the app it happens in, 22 pixels wide. */
  logo?: ReactNode;
  /** Facts to decide with. */
  details?: { label: string; value: ReactNode }[];
  approveLabel?: string;
  denyLabel?: string;
};
```

## Good to know

- The buttons do the same as dragging, so nobody depends on the gesture.
- Keep answered decisions in the list until the page reloads, so Undo can bring them back. Pass onUndo only if it really can be undone.
