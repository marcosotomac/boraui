# Team Screen

The house of a team: its name, who has a key and how good the lock is.

- **Use it when:** Admins manage people, roles and sign-in rules in one place.
- **Not when:** You configure one agent. Use Settings Screen.

```bash
npx shadcn@latest add marcosotomac/boraui/team-screen
```

```tsx
import { TeamScreen } from "@/components/boraui/team-screen";

<TeamScreen
  frame={frame}
  settings={{ name: "Lodge Studio", address: "lodge-studio", region: "eu", rules: ["passkeys"] }}
  domain=".lodge.app"
  regions={regions}
  rules={rules}
  roles={roles}
  members={members}
  onSave={(settings) => save(settings)}
  onInvite={(mail) => invite(mail)}
/>
```

## Props

- `frame: Omit<DeskFrameProps, "children">`
- `settings: Omit<TeamSettings, "roles">` What is saved now.
- `regions: { value: string; label: string; note: string }[]`
- `rules: TeamRule[]`
- `roles: { id: string; name: string; can: string }[]`
- `members: TeamMember[]`
- `domain: string` What goes after the address: .harbor.app
- `onSave: (settings: TeamSettings) => void | Promise<void>`
- `onInvite: (mail: string) => void | Promise<void>`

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

export type TeamSettings = { name: string; address: string; region: string; rules: string[]; roles: Record<string, string> };

export type TeamRule = { id: string; title: string; about: string; /** How much it adds to the lock, out of 100. */ worth: number };

export type TeamMember = { id: string; name: string; mail: string; role: string; /** What they did each of the last seven days. */ week: number[]; seen: string; you?: boolean; /** Their last way in. */ safe?: boolean };
```

## Good to know

- Every change is a draft. The bar at the bottom says which ones, and Go back undoes them all.
- The choice of role says what each one can do, and works with the arrow keys.
