# Conversation

A transcript that follows new text, lets people read in peace, and ties a knot at every question.

- **Use it when:** Messages arrive while people read.
- **Not when:** The list doesn't grow. Use a normal scroll area.

```bash
npx shadcn@latest add marcosotomac/boraui/conversation
```

```tsx
import { Conversation } from "@/components/boraui/conversation";

<Conversation trail busy={streaming} jumpKey={lastUserMessage.id}>
  {messages.map((message) => <Message key={message.id} {...message} />)}
</Conversation>
```

## Props

- `children: ReactNode`
- `label?: string` Accessible name of the transcript.
- `busy?: boolean` An answer is arriving: screen readers wait for the end instead of reading every token.
- `jumpKey?: string | number` Change it when the person sends a message, for example to its id. The view returns to the end.
- `trail?: boolean` A thread down the side with a knot for every question. Press one to go back to it.
- `empty?: ReactNode` Shown instead of the transcript when there are no children.

## Good to know

- It needs a parent with a height and display flex.
- Latest appears when the end is out of view.
- trail finds the questions by itself when you use Message. Each knot shows its question and goes back to it.
- Virtualize very long transcripts yourself.
