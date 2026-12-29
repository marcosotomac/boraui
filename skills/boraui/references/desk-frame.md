# Desk Frame

The frame of a dense app: places on the left, one clear sheet for the work, and a single color.

- **Use it when:** Your app has many places and each one is full of data.
- **Not when:** It is a conversation. Use App Shell.

```bash
npx shadcn@latest add marcosotomac/boraui/desk-frame
```

```tsx
import { DeskFrame } from "@/components/boraui/desk-frame";

<DeskFrame
  brand={{ name: "Heron", logo: <Logo /> }}
  accent="#2f6f78"
  nav={[{ id: "rooms", label: "Rooms", icon: "building", count: 5 }]}
  current={place}
  onNavigate={setPlace}
  person={{ name: "Ada Lindqvist", role: "Office" }}
  title="Rooms"
>
  {children}
</DeskFrame>
```

## Props

- `brand: { name: string; logo: ReactNode }`
- `team?: { name: string; note?: string }` The company or team that is open.
- `nav: DeskPlace[]`
- `groups?: { label: string; items: DeskPlace[] }[]`
- `current: string`
- `onNavigate?: (id: string) => void`
- `meter?: { label: string; value: string; of?: string; part: number }` Something that fills up, at the bottom.
- `person: { name: string; role: string }`
- `title: ReactNode` What the page is called, or the way to it.
- `note?: ReactNode` A few quiet words beside the title.
- `tools?: ReactNode`
- `accent?: string` The one color of the app.
- `tone?: "light" | "dark"` Follows the page if you leave it out.
- `children: ReactNode`

## Types

```ts
export type DeskPlace = { id: string; label: string; icon?: DeskIconName | ReactNode; count?: number; /** A dot instead of an icon. */ dot?: string; note?: string };

export type DeskIconName = "home" | "inbox" | "money" | "people" | "person" | "send" | "calendar" | "clock" | "link" | "target" | "layers" | "bug" | "flag" | "chart" | "shield" | "key" | "bell" | "book" | "ticket" | "phone" | "bot" | "pulse" | "route" | "scale" | "alarm" | "sliders" | "building" | "warning" | "search" | "plus" | "chat" | "folder" | "down" | "check" | "back" | "lock";
```

## Good to know

- The accent only marks what matters: the open place, the meter and the data of the page.
- In a narrow place the sidebar becomes a row of tabs.
- Set tone to keep it light or dark whatever the page does.
