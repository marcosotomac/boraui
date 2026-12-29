# Collect Screen

Who owes you, how the weeks look, and the reminder already written.

- **Use it when:** People chase invoices and want to know who to write to first.
- **Not when:** You only need the total. Use Rolling Number.

```bash
npx shadcn@latest add marcosotomac/boraui/collect-screen
```

```tsx
import { CollectScreen } from "@/components/boraui/collect-screen";

<CollectScreen
  frame={frame}
  weeks={weeks}
  now={10}
  goal={82000}
  figures={figures}
  invoices={invoices}
  onSend={(invoice, text) => remind(invoice, text)}
/>
```

## Props

- `frame: Omit<DeskFrameProps, "children">`
- `weeks: { label: string; paid: number; promised?: number; planned?: number }[]` Money by week: what came in, what they promised and what is only planned.
- `now: number` Which of the weeks is this one.
- `goal: number`
- `figures: { label: string; value: string; note: string; tone?: "good" | "bad" }[]`
- `invoices: CollectInvoice[]`
- `onSend: (invoice: string, text: string) => void | Promise<void>`
- `sendLabel?: string`

## Types

```ts
// from "@/components/boraui/desk-frame"
export type DeskFrameProps = {
  brand: { name: string; logo: ReactNode };
  /** The company or team that is open. */
  team?: { name: string; note?: string };
  nav: DeskPlace[];
  groups?: { label: string; items: DeskPlace[] }[];
  current: string;
  onNavigate?: (id: string) => void;
  /** Something that fills up, at the bottom. */
  meter?: { label: string; value: string; of?: string; part: number };
  person: { name: string; role: string };
  /** What the page is called, or the way to it. */
  title: ReactNode;
  /** A few quiet words beside the title. */
  note?: ReactNode;
  tools?: ReactNode;
  /** The one color of the app. */
  accent?: string;
  /** Follows the page if you leave it out. */
  tone?: "light" | "dark";
  children: ReactNode;
  className?: string;
};

// from "@/components/boraui/desk-frame"
export type DeskPlace = { id: string; label: string; icon?: DeskIconName | ReactNode; count?: number; /** A dot instead of an icon. */ dot?: string; note?: string };

// from "@/components/boraui/desk-frame"
export type DeskIconName = "home" | "inbox" | "money" | "people" | "person" | "send" | "calendar" | "clock" | "link" | "target" | "layers" | "bug" | "flag" | "chart" | "shield" | "key" | "bell" | "book" | "ticket" | "phone" | "bot" | "pulse" | "route" | "scale" | "alarm" | "sliders" | "building" | "warning" | "search" | "plus" | "chat" | "folder" | "down" | "check" | "back" | "lock";

export type CollectInvoice = {
  id: string;
  customer: string;
  amount: number;
  /** When it is due, or how late it is. */
  due: string;
  state: "late" | "promised" | "paid";
  /** Two or three facts that help to write. */
  facts?: [name: string, value: string][];
  /** The two ways to ask. Leave it out when there is nothing to ask. */
  draft?: { warm: string; firm: string };
};
```

## Good to know

- Point at a week, or reach it with Tab, to read its total.
- Each tone keeps its own edits, and a sent reminder can’t go out twice.
