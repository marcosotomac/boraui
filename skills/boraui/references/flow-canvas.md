# Flow Canvas

Work drawn as kites on strings. The strings sway when a step moves, and carry the job along when it runs.

- **Use it when:** Steps depend on each other, or several agents work at once.
- **Not when:** Steps go one after another and nobody edits them. Use Task Plan.

```bash
npx shadcn@latest add marcosotomac/boraui/flow-canvas
```

```tsx
import { FlowCanvas } from "@/components/boraui/flow-canvas";

<FlowCanvas
  label="Refund a damaged order"
  steps={steps}
  links={[{ from: "mail", to: "read" }, { from: "read", to: "refund", label: "Under $50" }]}
  onMove={(id, place) => move(id, place)}
  onLink={(from, to) => link(from, to)}
/>
```

## Props

- `label: string` What the flow does, for screen readers.
- `steps: FlowStep[]`
- `links: FlowLink[]`
- `direction?: "right" | "down"` The way the work goes. A flow to the right turns by itself to go down on a phone.
- `selected?: string`
- `onSelect?: (id: string | undefined) => void`
- `onMove?: (id: string, place: { x: number; y: number }) => void` Makes steps movable, with the pointer or the arrow keys.
- `onLink?: (from: string, to: string) => void` Lets people pull a string from one step to another.
- `onDrop?: (text: string, place: { x: number; y: number }) => void` Receives the text dragged from a palette, and where it landed.
- `actions?: ReactNode` Buttons at the bottom right: test, run.

## Types

```ts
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

// from "@/components/boraui/status-icon"
export type Status = "queued" | "running" | "waiting" | "success" | "error" | "skipped";

export type FlowLink = {
  from: string;
  to: string;
  /** When it goes this way: "Yes", "Over $50". */
  label?: string;
};
```

## Good to know

- Give a step the status running after the one before it succeeds, and the job travels along the string.
- Arrow keys move a step, with Shift for longer moves. The small sail at its end connects it, also with the keyboard.
- Pinch or hold Ctrl with the wheel to zoom. It fits everything in view until someone moves it.
- ask hangs a question from a step, for an agent that is stuck.
