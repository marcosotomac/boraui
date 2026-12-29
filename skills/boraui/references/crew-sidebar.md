# Crew Sidebar

The side of an app where agents work all day. Put one to sleep with a switch, and read the day in the grass.

- **Use it when:** People watch over a few agents that run by themselves.
- **Not when:** Agents are only one part of the app. Use App Shell.

```bash
npx shadcn@latest add marcosotomac/boraui/crew-sidebar
```

```tsx
import { CrewSidebar } from "@/components/boraui/crew-sidebar";

<CrewSidebar
  workspace={{ name: "Acme" }}
  nav={nav}
  current={current}
  onNavigate={open}
  agents={[{ id: "support", name: "Support", note: "215 replies today", apps: ["gmail", "stripe"], on: true, status: "running" }]}
  onToggle={toggle}
  hours={hours}
/>
```

## Props

- `workspace: { name: string; logo?: ReactNode }`
- `nav: ShellItem[]`
- `current: string`
- `onNavigate: (id: string) => void`
- `agents: SidebarAgent[]` The ones people keep an eye on. Two to five.
- `onToggle: (id: string, on: boolean) => void`
- `hours: { label: string; runs: number; failed?: number }[]` The last hours, oldest first, up to 24. Each one grows a blade of grass.
- `account?: ReactNode`

## Types

```ts
// from "@/components/boraui/app-shell"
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

export type SidebarAgent = {
  id: string;
  name: string;
  /** What it has done or is doing: "215 replies today". */
  note: string;
  /** The apps it goes through, in order. */
  apps: AppName[];
  /** Off means asleep: it takes no more work. */
  on: boolean;
  status?: Status;
};

// from "@/components/boraui/app-logo"
export type AppName = "facebook" | "odoo" | "sap" | "instagram" | "tiktok" | "youtube" | "x" | "linkedin" | "gmail" | "outlook" | "google-calendar" | "google-drive" | "google-sheets" | "slack" | "teams" | "excel" | "onedrive" | "notion" | "github" | "linear" | "figma" | "stripe" | "salesforce" | "shopify" | "asana" | "zoom" | "dropbox" | "discord" | "whatsapp" | "trello";
```

## Good to know

- Each blade of grass is one hour, and a red one had failures. Arrow keys read them.
