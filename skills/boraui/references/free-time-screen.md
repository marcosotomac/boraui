# Free Time Screen

When everybody can. Take people in and out, and the week lights up where there is room.

- **Use it when:** A few busy people have to find one time to meet.
- **Not when:** Only one calendar matters. Show that day.

```bash
npx shadcn@latest add marcosotomac/boraui/free-time-screen
```

```tsx
import { FreeTimeScreen } from "@/components/boraui/free-time-screen";

<FreeTimeScreen
  frame={frame}
  topic="Kitchen launch review"
  people={[{ id: "ada", name: "Ada Lindqvist", busy: [[0, 9, 10.5]] }]}
  days={["Mon 14", "Tue 15"]}
  onBook={(day, hour, minutes, people) => invite(day, hour, minutes, people)}
/>
```

## Props

- `frame: Omit<DeskFrameProps, "children">`
- `topic: string` What you want to meet for.
- `people: FreePerson[]`
- `days: string[]`
- `hours?: [from: number, to: number]` First and last hour of the day.
- `asks?: { id: string; from: string; what: string; when: string }[]` Meetings other people want with you.
- `onAnswer?: (ask: string, yes: boolean) => void`
- `onBook: (day: number, hour: number, minutes: number, people: string[]) => void | Promise<void>`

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

export type FreePerson = {
  id: string;
  name: string;
  /** Meetings, as the day (0 is the first), and the hours from and to: 9.5 is half past nine. */
  busy: [day: number, from: number, to: number][];
  /** Time they keep to work alone. It counts as busy. */
  focus?: [day: number, from: number, to: number][];
};
```

## Good to know

- It is worked out from each calendar, for the whole length of the meeting.
- Arrow keys walk the week; Enter picks a time.
- When nobody fits, it says who would be left out.
