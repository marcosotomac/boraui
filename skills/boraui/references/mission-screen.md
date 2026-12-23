# Mission Screen

Every agent on the same clock. Pull it back and the day undoes itself.

- **Use it when:** Several agents work in parallel and hand results to each other.
- **Not when:** There is one agent. Use Run Replay.

```bash
npx shadcn@latest add marcosotomac/boraui/mission-screen
```

```tsx
import { MissionScreen } from "@/components/boraui/mission-screen";

<MissionScreen
  shell={shell}
  title="Today"
  lanes={lanes}
  hours={[8, 18]}
  now={13.2}
  taskActions={(task) => task.status === "waiting" && <Button onClick={() => approve(task.id)}>Approve</Button>}
/>
```

## Props

- `shell: Omit<AppShellProps, "title" | "actions" | "children" | "panel" | "panelLabel">` Everything App Shell needs except its title and content.
- `title: string`
- `lanes: { agent: string; role: string; tasks: MissionTask[] }[]` One row each.
- `hours: [from: number, to: number]` First and last hour on the clock.
- `now: number` The present, in hours with decimals.
- `figures?: { label: string; value: ReactNode }[]` Two to four numbers over the clock.
- `taskActions?: (task: MissionTask, agent: string) => ReactNode` Buttons for the selected task, such as the answer it waits for.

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

export type MissionTask = {
  id: string;
  title: string;
  /** Hours of the day, with decimals: 9.5 is half past nine. */
  start: number;
  /** Leave it out while the task runs. */
  end?: number;
  status: Status;
  /** The logo of the app it happens in, 18 pixels wide. */
  logo?: ReactNode;
  /** What came out of it, in a sentence. */
  detail?: string;
  /** Facts for the side panel. */
  facts?: { label: string; value: ReactNode }[];
  /** The task that picked up its result. Draws the wind between both. */
  next?: string;
};
```

## Good to know

- Hours are decimals, so 9.5 is half past nine.
- The clock is a range input: arrow keys move it minute by minute.
