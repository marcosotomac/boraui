# Live Screen

Watch an agent use a browser. Its creature is the pointer, and it steps aside when you take over.

- **Use it when:** An agent works on websites and someone may need to step in.
- **Not when:** It calls APIs. Use Tool Call or Agent Run.

```bash
npx shadcn@latest add marcosotomac/boraui/live-screen
```

```tsx
import { LiveScreen } from "@/components/boraui/live-screen";

<LiveScreen
  shell={shell}
  title="Billing is in a browser"
  agent="Billing"
  goal="Bring the two missing invoices"
  steps={steps}
  step={step}
  url="portal.example.com/invoices"
  driving={driving}
  onDrivingChange={setDriving}
>
  <BrowserStream />
</LiveScreen>
```

## Props

- `shell: Omit<AppShellProps, "title" | "actions" | "children" | "panel" | "panelLabel">` Everything App Shell needs except its title and content.
- `title: string`
- `agent: string`
- `goal: string` What it was asked to do.
- `steps: LiveStep[]`
- `step: number` Index of the current step. Use the number of steps once it is finished.
- `url: string` The address the browser shows.
- `children: ReactNode` The page itself: a video, an image stream or a live view.
- `driving: boolean` The person drives. The page takes clicks and the agent waits on the edge.
- `onDrivingChange: (driving: boolean) => void`
- `result?: ReactNode` Shown once every step is done.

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

export type LiveStep = {
  id: string;
  /** What it does, in plain words: "Types the invoice number". */
  label: string;
  /** Where on the page it happens, in percent from the top left. */
  at: [x: number, y: number];
  /** Draws a ripple on arrival. */
  click?: boolean;
};
```

## Good to know

- The page ignores clicks until the person takes over.
