# Reach Screen

Where the time people give you goes, and what comes back. Turn the bands from minutes into money.

- **Use it when:** A creator or a brand publishes on several apps and earns differently on each.
- **Not when:** There is a single channel. Use Line Chart.

```bash
npx shadcn@latest add marcosotomac/boraui/reach-screen
```

```tsx
import { ReachScreen } from "@/components/boraui/reach-screen";

<ReachScreen
  frame={frame}
  flows={[{ format: "Field notes", app: "instagram", minutes: 331700, earned: 1824 }]}
  pieces={pieces}
  onTell={(app) => addMoney(app)}
/>
```

## Props

- `frame: Omit<DeskFrameProps, "children">`
- `flows: ReachFlow[]`
- `pieces: { id: string; title: string; format: string; app: AppName; minutes: number; earned: number; when: string }[]` Pieces of the period, the best first.
- `onTell?: (app: AppName) => void`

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

export type ReachFlow = { /** The kind of piece: Long talks, Field notes… */ format: string; app: AppName; minutes: number; /** Leave it out when the app doesn’t say. */ earned?: number };

// from "@/components/boraui/app-logo"
export type AppName = "facebook" | "odoo" | "sap" | "instagram" | "tiktok" | "youtube" | "x" | "linkedin" | "gmail" | "outlook" | "google-calendar" | "google-drive" | "google-sheets" | "slack" | "teams" | "excel" | "onedrive" | "notion" | "github" | "linear" | "figma" | "stripe" | "salesforce" | "shopify" | "asana" | "zoom" | "dropbox" | "discord" | "whatsapp" | "trello";
```

## Good to know

- Leave earned out when an app doesn’t say it: the band is hatched and never counts as zero.
- The advice is worked out from your numbers.
