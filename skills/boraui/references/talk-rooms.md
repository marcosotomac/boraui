# Talk Rooms

Messages between people and groups, with photos in a pile that opens like a hand of cards.

- **Use it when:** People talk with each other in your app.
- **Not when:** They talk with an agent. Use Agent Chat.

```bash
npx shadcn@latest add marcosotomac/boraui/talk-rooms
```

```tsx
import { TalkRooms } from "@/components/boraui/talk-rooms";

<TalkRooms
  rooms={rooms}
  onSend={send}
  onOpen={markAsRead}
/>
```

## Props

- `rooms: TalkRoom[]`
- `onSend: (room: string, text: string) => void | Promise<void>` Reject to give the text back.
- `onOpen?: (room: string) => void` Called when a room is opened, to clear its count.
- `onNew?: () => void`
- `defaultRoom?: string`

## Types

```ts
export type TalkRoom = {
  id: string;
  name: string;
  /** Instead of the initials. */
  mark?: ReactNode;
  /** The names in a group. */
  people?: string[];
  online?: boolean;
  unread?: number;
  time: string;
  messages: TalkMessage[];
  /** Who is writing right now. */
  typing?: string;
};

export type TalkMessage = {
  id: string;
  /** Leave it out when it is yours. */
  from?: string;
  text: string;
  time: string;
  /** Up to four. They stay in a pile until someone comes near. */
  photos?: { src: string; alt: string }[];
};
```

## Good to know

- Leave from out of a message to show it as yours.
- If onSend rejects, the text goes back to the field.
- On narrow screens the talk slides over the list.
