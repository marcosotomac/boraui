# Home Screen

The first page of the day: what happened, what needs you, and room to ask for more.

- **Use it when:** It is the landing page of an app where agents work for someone.
- **Not when:** The product is a single chat. Use Chat Screen.

```bash
npx shadcn@latest add marcosotomac/boraui/home-screen
```

```tsx
import { HomeScreen } from "@/components/boraui/home-screen";

<HomeScreen
  greeting="Good morning, Ana"
  agents={agents}
  brief={{ title: "While you were away", events }}
  decisions={decisions}
  onAnswer={answer}
  onAsk={({ text }) => start(text)}
/>
```

## Props

- `greeting: string` "Good morning, Ana".
- `agents: PresentAgent[]`
- `brief: { title: string; events: BriefEvent[] }` What happened since the last visit.
- `decisions: DecisionDeckProps["decisions"]`
- `onAnswer: DecisionDeckProps["onAnswer"]`
- `onUndo?: DecisionDeckProps["onUndo"]`
- `onAsk: ComposerProps["onSend"]` Starts something new.
- `composer?: Partial<Omit<ComposerProps, "onSend">>` More for the composer: models, dictation, autonomy, folders or apps.
- `onAgentsClick?: () => void`
- `ideas?: { label: string; agent: string; logo?: ReactNode; onClick: () => void }[]` First ideas to click, such as "Prepare the weekly report".
- `brand?: ReactNode` Brand or navigation, on the left of the top bar.

## Types

```ts
// from "@/components/boraui/agent-presence"
export type PresentAgent = {
  name: string;
  character?: AgentCharacter;
  hue?: AgentHue;
  status: Status;
  /** What it is doing, as a short phrase: "Drafting the copy". */
  activity?: string;
};

// from "@/components/boraui/agent-mark"
export type AgentCharacter = "sail" | "puff" | "drop" | "crest" | "kite" | "pebble" | "peaks" | "clover" | "dome" | "reed" | "sprout" | "curl";

// from "@/components/boraui/agent-mark"
export type AgentHue = "blue" | "violet" | "teal" | "pink" | "green" | "ink";

// from "@/components/boraui/status-icon"
export type Status = "queued" | "running" | "waiting" | "success" | "error" | "skipped";

// from "@/components/boraui/day-brief"
export type BriefEvent = {
  id: string;
  /** 24-hour clock: "03:12". */
  time: string;
  agent: string;
  title: string;
  detail?: string;
  /** Use waiting for what needs the reader, and error for what failed. */
  status?: Status;
  /** The logo of the app where it happened, 18 pixels wide. */
  logo?: ReactNode;
  /** One thing to do about it. */
  action?: { label: string; onClick: () => void };
};

// from "@/components/boraui/decision-deck"
export type DecisionDeckProps = {
  decisions: Decision[];
  /** Reject to bring the card back. */
  onAnswer: (id: string, answer: "approve" | "deny") => void | Promise<void>;
  /** Shows Undo after each answer. */
  onUndo?: (id: string) => void;
  /** Shown when nothing is left. */
  empty?: ReactNode;
  className?: string;
};

// from "@/components/boraui/decision-deck"
export type Decision = {
  id: string;
  agent: string;
  /** A question that yes or no answers: "Refund $48.00 to Ana?". */
  title: string;
  description?: string;
  /** The logo of the app it happens in, 22 pixels wide. */
  logo?: ReactNode;
  /** Facts to decide with. */
  details?: { label: string; value: ReactNode }[];
  approveLabel?: string;
  denyLabel?: string;
};

// from "@/components/boraui/composer"
export type ComposerProps = {
  /** Return a promise that settles once the message is accepted. If it rejects, an untouched draft comes back. */
  onSend: (message: { text: string; files: File[] }) => void | Promise<void>;
  /** An answer is being written: Send becomes Stop. Typing the next message still works. */
  busy?: boolean;
  onStop?: () => void;
  placeholder?: string;
  /** Accessible name of the text field. */
  label?: string;
  /** Turns on attachments by button, paste and drop. Same syntax as an input: "image/*,.pdf". */
  accept?: string;
  maxFiles?: number;
  /** More entries for the plus button, after files. */
  actions?: MenuItem[];
  /** How far the agent may go alone, from asking always to full freedom. Drawn as one, two or three gusts. */
  autonomy?: { options: ComposerChoice[]; value: string; onChange: (id: string) => void };
  /** Who answers. Give each model its real logo. */
  models?: { options: ComposerChoice[]; value: string; onChange: (id: string) => void };
  /** Starts your speech to text and returns how to stop it. Call `heard` with each result: partial words show in gray until one is final. */
  onDictate?: (heard: (text: string, final: boolean) => void) => () => void;
  /** Where the agent works, under the message. */
  folders?: { options: ComposerChoice[]; value?: string; onChange: (id: string | undefined) => void; label?: string };
  /** Logos of the connected apps, under the message. */
  apps?: { logos: ReactNode[]; label?: string; onClick: () => void };
  /** Your own controls on the left of the bar. */
  tools?: ReactNode;
  autoFocus?: boolean;
  className?: string;
};

// from "@/components/boraui/menu"
export type MenuItem =
  | "separator"
  | {
      label: string;
      description?: string;
      icon?: ReactNode;
      /** Shown on the right. The menu doesn't listen for it. */
      shortcut?: string;
      /** Set it on every item of a single choice, such as a model picker. */
      checked?: boolean;
      danger?: boolean;
      disabled?: boolean;
      onSelect: () => void;
    };

// from "@/components/boraui/composer"
export type ComposerChoice = {
  id: string;
  name: string;
  description?: string;
  /** A logo or an icon, 16 to 18 pixels wide. */
  logo?: ReactNode;
};
```
