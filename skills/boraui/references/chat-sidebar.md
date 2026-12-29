# Chat Sidebar

The side of a chat. It folds into a strip where the logo turns into the way back, and every conversation can be renamed, pinned or removed.

- **Use it when:** An assistant that keeps its conversations.
- **Not when:** The chats belong to many people. Use Channel Sidebar.

```bash
npx shadcn@latest add marcosotomac/boraui/chat-sidebar
```

```tsx
import { ChatSidebar } from "@/components/boraui/chat-sidebar";

<ChatSidebar
  brand={<Logo />}
  start={{ label: "New chat", icon: <Pen />, onPress: start }}
  chats={[{ id: "plan", title: "Plan a week in Patagonia", when: "Today" }]}
  value={chat}
  onChange={setChat}
  onEdit={save}
  account={{ name: "Leo Vidal", picture: <Avatar /> }}
>
  <Conversation />
</ChatSidebar>
```

## Props

- `brand: ReactNode`
- `start: { label: string; icon: ReactNode; onPress?: () => void }` The filled place at the top.
- `places?: { label: string; icon: ReactNode; onPress?: () => void }[]` Search, library, projects.
- `chats: SideChat[]`
- `value?: string`
- `onChange: (id: string) => void`
- `onEdit?: (chats: SideChat[]) => void` Called with the list after a rename, a pin or a removal.
- `account: { name: string; note?: string; picture: ReactNode; onPress?: () => void }`
- `defaultOpen?: boolean`
- `children?: ReactNode`

## Types

```ts
export type SideChat = { id: string; title: string; /** The heading it goes under: Today, Yesterday. */ when: string; pinned?: boolean };
```

## Good to know

- A deleted chat can be brought back for six seconds.
- Pinned chats go to the top and return to their day when you let them go.
