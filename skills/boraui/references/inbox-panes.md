# Inbox Panes

A mailbox in three sheets: the places, the messages and the one you are reading.

- **Use it when:** People answer mail or tickets for a good part of the day.
- **Not when:** Agents wait for a decision. Use Approval Inbox.

```bash
npx shadcn@latest add marcosotomac/boraui/inbox-panes
```

```tsx
import { InboxPanes } from "@/components/boraui/inbox-panes";

<InboxPanes
  mails={mails}
  labels={[{ id: "clients", name: "Clients", color: "#c4822a" }]}
  onArchive={archive}
  onStar={star}
  onReply={send}
/>
```

## Props

- `mails: InboxMail[]`
- `labels?: { id: string; name: string; color: string }[]` Colored flags people sort their mail with.
- `onArchive: (id: string) => void` Takes a message out of the list. Offer a way back.
- `onStar: (id: string, starred: boolean) => void`
- `onRead?: (id: string) => void` Called when a message is opened for the first time.
- `onReply: (id: string, text: string) => void | Promise<void>` Reject to keep the text.

## Types

```ts
export type InboxMail = {
  id: string;
  from: string;
  address: string;
  /** A company logo instead of the initials. */
  logo?: ReactNode;
  subject: string;
  time: string;
  /** Paragraphs. */
  body: string[];
  /** The id of a label. */
  label?: string;
  unread?: boolean;
  starred?: boolean;
  files?: { name: string; size: string }[];
};
```

## Good to know

- J and K move, E archives, S keeps with a star, R answers and / searches.
- On narrow screens it shows one sheet at a time.
