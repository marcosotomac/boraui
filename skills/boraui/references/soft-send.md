# Soft Send

An agent's action drifts away slowly enough for you to catch it.

- **Use it when:** An agent may act without asking, but a person should be able to stop it.
- **Not when:** It needs an explicit yes. Use Approval Card.

```bash
npx shadcn@latest add marcosotomac/boraui/soft-send
```

```tsx
import { SoftSend } from "@/components/boraui/soft-send";

<SoftSend
  agent="Support"
  title="Reply to Ana"
  to="ana@example.com"
  seconds={8}
  onSend={() => sendReply(draft.id)}
  onKeep={() => keepDraft(draft.id)}
/>
```

## Props

- `agent: string` The agent that is about to act.
- `title: string` What is leaving: "Reply to Ana".
- `to: string` Where it goes: "ana@example.com".
- `logo?: ReactNode` The logo of the app it leaves from, 24 pixels wide.
- `onSend: () => void | Promise<void>` Runs when the time is up, never before.
- `onKeep?: () => void` Called when the person keeps it from leaving.
- `seconds?: number` Time to catch it, in seconds.

## Good to know

- onSend runs only when the time is up. If the page closes earlier, nothing is sent, so schedule it on the server when it must happen.
