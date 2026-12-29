# Channel Sidebar

The rooms of a team. What you have not read is bold, what called you wears a number, and when something waits out of sight a button takes you there.

- **Use it when:** Many people talk in many rooms.
- **Not when:** It is one person and an assistant. Use Chat Sidebar.

```bash
npx shadcn@latest add marcosotomac/boraui/channel-sidebar
```

```tsx
import { ChannelSidebar } from "@/components/boraui/channel-sidebar";

<ChannelSidebar
  name="Pampa Coffee"
  brand={<Logo />}
  places={[{ id: "home", label: "Home", icon: <Home /> }]}
  place="home"
  onPlace={setPlace}
  shelves={[{ title: "Channels", rooms: [{ id: "roasting", name: "roasting", unread: true }, { id: "launch", name: "launch", mentions: 3 }] }]}
  value={room}
  onChange={setRoom}
>
  <Messages />
</ChannelSidebar>
```

## Props

- `name: string` The name of the team.
- `actions?: ReactNode` Buttons beside it: filter, write.
- `places: { id: string; label: string; icon: ReactNode; count?: number }[]` The strip on the left: home, messages, activity.
- `place: string`
- `onPlace: (id: string) => void`
- `brand: ReactNode`
- `foot?: ReactNode`
- `shortcuts?: { id: string; label: string; icon: ReactNode; count?: number }[]` The lines over the shelves: threads, drafts.
- `shelves: RoomShelf[]`
- `value: string`
- `onChange: (id: string) => void`
- `children?: ReactNode`

## Types

```ts
export type RoomShelf = { title: string; rooms: SideRoom[]; onAdd?: () => void };

export type SideRoom = { id: string; name: string; /** A person instead of a channel: their picture. */ picture?: ReactNode; /** Whether that person is there. */ here?: boolean; /** What they are doing, a small mark after the name. */ doing?: ReactNode; locked?: boolean; unread?: boolean; /** How many times they called you. */ mentions?: number; /** Never in bold. */ muted?: boolean };
```

## Good to know

- Fold a shelf and what you have not read stays out, so nothing is missed.
- A room with a picture is a person, with a dot that says if they are there.
