# Server Panel

Every MCP server of an agent, what each tool may do and what it did last.

- **Use it when:** People connect servers and need to decide what runs alone.
- **Not when:** They choose from a catalog of apps. Use Integrations Screen.

```bash
npx shadcn@latest add marcosotomac/boraui/server-panel
```

```tsx
import { ServerPanel } from "@/components/boraui/server-panel";

<ServerPanel
  servers={servers}
  onToggle={(id, on) => save(id, { on })}
  onAccess={(id, tool, access) => setAccess(id, tool, access)}
  onReconnect={signIn}
  onAdd={addServer}
/>
```

## Props

- `servers: Server[]`
- `onToggle: (id: string, on: boolean) => void`
- `onAccess: (id: string, tool: string, access: ServerAccess) => void`
- `onReconnect: (id: string) => void | Promise<void>` Starts the sign in again. Reject if it fails.
- `onAdd?: (server: { name: string; address: string }) => void | Promise<void>` Shows the button to add one. Reject to keep the form open.
- `onRemove?: (id: string) => void`
- `defaultOpen?: string` The one that starts open.
- `title?: string`

## Types

```ts
export type Server = {
  id: string;
  name: string;
  logo: ReactNode;
  /** Where it runs. */
  place: "local" | "remote";
  on: boolean;
  /** The sign in ran out. */
  expired?: boolean;
  /** When it was last used, such as "2 min ago". */
  used?: string;
  /** How busy it was lately, oldest first, from 0 to 1. */
  pulse?: number[];
  tools: { name: string; does: string; access: ServerAccess }[];
  /** Newest first. */
  calls?: { id: string; time: string; tool: string; about: string; took: string }[];
};

export type ServerAccess = "allow" | "ask" | "off";
```

## Good to know

- Every tool has three answers: go ahead, ask first or never. Enforce them on your server too.
- A server whose sign in ran out says so in its row, with the button that fixes it.
