# Streaming Answer

A whole answer from its first word: text, code and sources that arrive without jumps.

- **Use it when:** Showing a Markdown answer while a model writes it.
- **Not when:** You want to lay out each part yourself. Use Message.

```bash
npx shadcn@latest add marcosotomac/boraui/streaming-answer
```

```tsx
import { StreamingAnswer } from "@/components/boraui/streaming-answer";

<StreamingAnswer
  mark={<AgentMark name="Researcher" size={30} label={null} />}
  name="Researcher"
  text={text}
  streaming={streaming}
  sources={sources}
  onRetry={regenerate}
/>
```

## Props

- `text: string` The Markdown received so far: headings, lists, bold, code, links, and [1] for a source.
- `streaming?: boolean` More text is on its way.
- `sources?: Source[]` What the answer cites, in order. The list opens under it when the answer ends.
- `mark?: ReactNode` Who is speaking, for example an Agent Mark.
- `name?: string` The name beside the mark.
- `onRetry?: () => void` Adds a Try again action.
- `onRate?: (rating: "up" | "down" | null, reason?: string) => void` Adds a good and a bad face.

## Types

```ts
// from "@/components/boraui/sources"
export type Source = {
  title: string;
  url: string;
  /** The words the answer leans on. */
  snippet?: string;
  /** The logo of the place, for example an App Logo. A page is drawn without it. */
  logo?: ReactNode;
};
```

## Good to know

- Pass all the text so far, not only the new piece.
- Marks that are still open, such as half a bold or a code block, never show as raw signs.
- [1] in the text becomes a citation of the first source.
