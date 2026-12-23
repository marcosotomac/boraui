# Flow Screen

Build a flow with your hands: take a piece, let it go on the canvas and tie it to the next.

- **Use it when:** People build and test automations themselves.
- **Not when:** They describe it and the agent builds it. Use Workbench Screen.

```bash
npx shadcn@latest add marcosotomac/boraui/flow-screen
```

```tsx
import { FlowScreen } from "@/components/boraui/flow-screen";

<FlowScreen
  shell={shell}
  pieces={[{ label: "Agents", items: [{ id: "writer", label: "Writer", hint: "Drafts anything with words", agent: "Writer" }] }]}
  onAdd={(piece, place) => add(piece, place)}
  flow={{ label: "Refunds", steps, links, onMove: move, onLink: link, selected, onSelect: select }}
  settings={selected && <StepSettings id={selected} />}
/>
```

## Props

- `shell: Omit<AppShellProps, "children" | "panel" | "panelLabel" | "defaultSlim">` Everything App Shell needs except its content. Put Publish in its actions.
- `pieces: { label: string; items: FlowPiece[] }[]` What people can put on the canvas, in groups: "When it starts", "Agents", "Apps".
- `onAdd: (id: string, place?: { x: number; y: number }) => void` Adds a piece. Without a place, put it after the selected step.
- `flow: Omit<FlowCanvasProps, "onDrop">`
- `settings?: ReactNode` Settings of the selected step.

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

export type FlowPiece = {
  id: string;
  label: string;
  /** Shown while people look for it, and read to screen readers. */
  hint: string;
  /** An app logo or an icon, 20 pixels wide. */
  logo?: ReactNode;
  /** The name of an agent, to show its creature. */
  agent?: string;
};

// from "@/components/boraui/flow-canvas"
export type FlowCanvasProps = {
  /** What the flow does, for screen readers. */
  label: string;
  steps: FlowStep[];
  links: FlowLink[];
  /** The way the work goes. A flow to the right turns by itself to go down on a phone. */
  direction?: "right" | "down";
  selected?: string;
  onSelect?: (id: string | undefined) => void;
  /** Makes steps movable, with the pointer or the arrow keys. */
  onMove?: (id: string, place: { x: number; y: number }) => void;
  /** Lets people pull a string from one step to another. */
  onLink?: (from: string, to: string) => void;
  /** Receives the text dragged from a palette, and where it landed. */
  onDrop?: (text: string, place: { x: number; y: number }) => void;
  /** Buttons at the bottom right: test, run. */
  actions?: ReactNode;
  className?: string;
};

// from "@/components/boraui/flow-canvas"
export type FlowStep = {
  id: string;
  title: string;
  /** One line: what it does, or what it is doing now. */
  detail?: string;
  /** The place of its top left corner. A step is 224 by 88. */
  x: number;
  y: number;
  /** The kind of step in a word: "When", "Agent", "Choose". */
  kind?: string;
  /** The name of the agent that does it. It shows its creature. */
  agent?: string;
  /** The logo of its app, 24 pixels wide. */
  logo?: ReactNode;
  status?: Status;
  /** Something a person has to settle, hanging from the step. */
  ask?: { text: string; choices: { label: string; logo?: ReactNode; onClick: () => void }[] };
};

// from "@/components/boraui/flow-canvas"
export type FlowLink = {
  from: string;
  to: string;
  /** When it goes this way: "Yes", "Over $50". */
  label?: string;
};
```

## Good to know

- Pieces can be dragged, or added with a click after the selected step.
