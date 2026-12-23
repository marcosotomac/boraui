# Message

One chat message, with copy, retry and rating once the answer is complete.

- **Use it when:** Showing what a person or an assistant wrote.
- **Not when:** It is what the agent did. Use Tool Call.

```bash
npx shadcn@latest add marcosotomac/boraui/message
```

```tsx
import { Message } from "@/components/boraui/message";

<Message from="assistant" streaming={streaming} copyText={text} onRetry={regenerate}>
  <Markdown>{text}</Markdown>
</Message>
```

## Props

- `from: "user" | "assistant"`
- `children: ReactNode` Rendered content. Sanitize model output before turning it into HTML.
- `streaming?: boolean` The answer is still arriving. Actions wait until it ends.
- `copyText?: string` Plain text for the Copy action. Leave it out to hide the action.
- `onRetry?: () => void` Adds a Try again action.
- `onRate?: (rating: "up" | "down" | null) => void` Adds a thumbs up and down. Called with null when the vote is removed.
- `error?: string` What went wrong. The text received so far stays visible.

## Good to know

- Actions wait until the answer ends, so nothing moves under the pointer.
