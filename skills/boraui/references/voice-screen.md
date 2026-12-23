# Voice Screen

A voice workspace with a live turn, interruptions and a written record.

- **Use it when:** A person needs to see past turns while talking.
- **Not when:** Use Voice Session for a compact call.

```bash
npx shadcn@latest add marcosotomac/boraui/voice-screen
```

```tsx
import { VoiceScreen } from "@/components/boraui/voice-screen";

<VoiceScreen shell={workspace} session={session} turns={turns} />
```

## Props

- `shell: Omit<AppShellProps, "children">`
- `session: VoiceSessionProps`
- `turns: { id: string; speaker: string; text: string }[]` Finalized turns in chronological order.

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

// from "@/components/boraui/voice-session"
export type VoiceSessionProps = {
  agent: string;
  /** Connect to the transport state. The block itself never requests microphone access. */
  phase: ReasoningBloomProps["phase"];
  /** Partial or final transcript of the current turn. */
  transcript?: string;
  /** True until the turn has finished streaming. */
  partial?: boolean;
  onStart: () => void;
  onEnd: () => void;
  /** Stop the current response without disconnecting. */
  onInterrupt?: () => void;
  className?: string;
};

// from "@/components/boraui/reasoning-bloom"
export type ReasoningBloomProps = {
  /** Drive the flower with events from a voice or text session. */
  phase: "idle" | "listening" | "thinking" | "speaking";
  /** Width and height in pixels. */
  size?: number;
  /** Pass null to hide it alongside a live transcript. */
  label?: string | null;
  className?: string;
};
```
