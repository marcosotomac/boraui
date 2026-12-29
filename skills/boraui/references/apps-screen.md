# Apps Screen

The directory of apps, and threads that show which agent touches which one.

- **Use it when:** People connect the tools their agents use.
- **Not when:** There is one agent with a few apps. Use Connector Ring.

```bash
npx shadcn@latest add marcosotomac/boraui/apps-screen
```

```tsx
import { AppsScreen } from "@/components/boraui/apps-screen";

<AppsScreen
  shell={shell}
  apps={apps}
  onConnect={(app) => signInTo(app.app)}
  onManage={(app) => openPermissions(app.app)}
/>
```

## Props

- `shell: Omit<AppShellProps, "title" | "actions" | "children" | "panel" | "panelLabel">` Everything App Shell needs except its title and content.
- `apps: DirectoryApp[]` The whole directory. An app is connected when some agent uses it.
- `onConnect: (app: DirectoryApp) => void | Promise<void>` Start the real sign-in here, then give the app its agents.
- `onManage: (app: DirectoryApp) => void` Opens the permissions of a connected app.

## Types

```ts
// from "@/components/boraui/app-shell"
export type AppShellProps = {
  workspace: { name: string; logo?: ReactNode };
  /** The main places of the app. */
  nav: ShellItem[];
  /** More places under a title: agents, projects, recent chats. */
  groups?: { label: string; items: ShellItem[] }[];
  /** The id of the open place. */
  current: string;
  onNavigate: (id: string) => void;
  /** Shows the search button. Open a Command Menu here. */
  onSearch?: () => void;
  /** The person, at the bottom of the sidebar. */
  account?: ReactNode;
  /** Title of the open place. */
  title: ReactNode;
  /** Buttons on the right of the title. */
  actions?: ReactNode;
  children: ReactNode;
  /** A second sheet on the right. It moves under the page when there is no room. */
  panel?: ReactNode;
  /** Starts with a narrow sidebar, for pages that need the room. */
  defaultSlim?: boolean;
  /** Accessible name of the panel. */
  panelLabel?: string;
  className?: string;
};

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

export type DirectoryApp = {
  app: AppName;
  category: string;
  /** What agents can do with it: "Reads threads and drafts replies". */
  can: string;
  /** Names of the agents that use it. Leave it empty until it is connected. */
  agents: string[];
};

// from "@/components/boraui/app-logo"
export type AppName = "facebook" | "odoo" | "sap" | "instagram" | "tiktok" | "youtube" | "x" | "linkedin" | "gmail" | "outlook" | "google-calendar" | "google-drive" | "google-sheets" | "slack" | "teams" | "excel" | "onedrive" | "notion" | "github" | "linear" | "figma" | "stripe" | "salesforce" | "shopify" | "asana" | "zoom" | "dropbox" | "discord" | "whatsapp" | "trello";
```

## Good to know

- An app counts as connected when at least one agent uses it.
