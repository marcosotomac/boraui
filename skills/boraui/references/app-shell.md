# App Shell

The frame of an app: a sidebar where agents live beside the places, a sheet for the page and another for its details.

- **Use it when:** Several pages share navigation and agents.
- **Not when:** The product is one page.

```bash
npx shadcn@latest add marcosotomac/boraui/app-shell
```

```tsx
import { AppShell } from "@/components/boraui/app-shell";

<AppShell
  workspace={{ name: "Acme", logo: <Logo /> }}
  nav={[{ id: "home", label: "Home" }, { id: "inbox", label: "Inbox", count: 3 }]}
  groups={[{ label: "Agents", items: [{ id: "writer", label: "Writer", agent: "Writer", status: "running" }] }]}
  current={page}
  onNavigate={setPage}
  title="Inbox"
  panel={<Details />}
>
  <Inbox />
</AppShell>
```

## Props

- `workspace: { name: string; logo?: ReactNode }`
- `nav: ShellItem[]` The main places of the app.
- `groups?: { label: string; items: ShellItem[] }[]` More places under a title: agents, projects, recent chats.
- `current: string` The id of the open place.
- `onNavigate: (id: string) => void`
- `onSearch?: () => void` Shows the search button. Open a Command Menu here.
- `account?: ReactNode` The person, at the bottom of the sidebar.
- `title: ReactNode` Title of the open place.
- `actions?: ReactNode` Buttons on the right of the title.
- `children: ReactNode`
- `panel?: ReactNode` A second sheet on the right. It moves under the page when there is no room.
- `defaultSlim?: boolean` Starts with a narrow sidebar, for pages that need the room.
- `panelLabel?: string` Accessible name of the panel.

## Types

```ts
export type ShellItem = {
  id: string;
  label: string;
  /** 18 pixels wide. */
  icon?: ReactNode;
  /** The name of an agent, to show its creature instead of an icon. */
  agent?: string;
  status?: Status;
  /** How many things wait inside. */
  count?: number;
};

// from "@/components/boraui/status-icon"
export type Status = "queued" | "running" | "waiting" | "success" | "error" | "skipped";
```

## Good to know

- The sidebar becomes a drawer on narrow screens, and the panel moves under the page.
- Its layout depends on the space it gets, not on the window.
