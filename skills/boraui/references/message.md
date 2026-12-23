# Message

One chat message with a face: retry it, compare the versions and say what was wrong.

- **Use it when:** Showing what a person or an assistant wrote.
- **Not when:** It is what the agent did. Use Tool Call.

```bash
npx shadcn@latest add marcosotomac/boraui/message
```

```tsx
import { Message } from "@/components/boraui/message";

<Message
  from="assistant"
  mark={<AgentMark name="Support" size={30} label={null} />}
  name="Support"
  streaming={streaming}
  copyText={text}
  onRetry={regenerate}
  versions={{ current, total, onChange: setCurrent }}
  onRate={saveRating}
  reasons={["Not true", "Too long", "Wrong tone"]}
>
  <Markdown>{text}</Markdown>
</Message>
```

## Props

- `from: "user" | "assistant"`
- `children: ReactNode` Rendered content. Sanitize model output before turning it into HTML.
- `mark?: ReactNode` Who is speaking: an Agent Mark, a logo or a photo, about 30 pixels wide.
- `name?: string` The name beside the mark.
- `time?: string` When it was said, already formatted.
- `streaming?: boolean` The answer is still arriving. Actions wait until it ends.
- `copyText?: string` Plain text for the Copy action. Leave it out to hide the action.
- `onRetry?: () => void` Adds a Try again action.
- `versions?: { current: number; total: number; onChange: (version: number) => void }` Earlier tries of the same answer, counted from 1.
- `onRate?: (rating: "up" | "down" | null, reason?: string) => void` Adds a good and a bad face. Called with null when the vote is removed, and again with the reason if one is chosen.
- `reasons?: string[]` Short reasons to pick from after a bad vote.
- `error?: string` What went wrong. The text received so far stays visible.

## Good to know

- Actions wait until the answer ends, so nothing moves under the pointer.
- A bad vote opens the reasons, and onRate is called again with the one they pick.
- Only from and children are required. Each part shows up when you pass its data.
