# Tickets Screen

Everything people wrote, from everywhere, on one board where each ticket burns a fuse.

- **Use it when:** A small team answers mail, WhatsApp, Slack and Instagram together.
- **Not when:** An agent answers alone and you only review. Use Mail Screen.

```bash
npx shadcn@latest add marcosotomac/boraui/tickets-screen
```

```tsx
import { TicketsScreen } from "@/components/boraui/tickets-screen";

<TicketsScreen
  frame={frame}
  columns={[{ id: "new", label: "New", empty: "Nobody is waiting" }]}
  tickets={tickets}
  answered="theirs"
  onMove={(ticket, column) => move(ticket, column)}
  onAnswer={(ticket, text) => reply(ticket, text)}
/>
```

## Props

- `frame: Omit<DeskFrameProps, "children">`
- `columns: { id: string; label: string; /** Said when it is empty. */ empty: string }[]`
- `tickets: SupportTicket[]`
- `answered: string` Where a ticket goes once it is answered.
- `onMove?: (ticket: string, column: string) => void`
- `onAnswer: (ticket: string, text: string) => void | Promise<void>`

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

export type SupportTicket = {
  id: string;
  subject: string;
  customer: string;
  /** Where they wrote from. */
  from: AppName;
  /** What they wrote. */
  text: string;
  column: string;
  /** Minutes left to answer, and how many there were. */
  fuse?: [left: number, of: number];
  who?: string;
  /** An answer somebody or something already wrote. */
  answer?: string;
  /** What to know before writing. */
  facts?: [name: string, value: string][];
};

// from "@/components/boraui/app-logo"
export type AppName = "facebook" | "odoo" | "sap" | "instagram" | "tiktok" | "youtube" | "x" | "linkedin" | "gmail" | "outlook" | "google-calendar" | "google-drive" | "google-sheets" | "slack" | "teams" | "excel" | "onedrive" | "notion" | "github" | "linear" | "figma" | "stripe" | "salesforce" | "shopify" | "asana" | "zoom" | "dropbox" | "discord" | "whatsapp" | "trello";
```

## Good to know

- Drag with a mouse, press Alt with an arrow, or use the menu of the open ticket, which also works by touch.
- The fuse turns to fire when less than a quarter of the time is left.
