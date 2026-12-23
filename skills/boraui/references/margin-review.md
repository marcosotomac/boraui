# Margin Review

Agents read along in the margin, and their ideas open inside the text, word by word.

- **Use it when:** Agents suggest changes to something a person wrote.
- **Not when:** The change is code. Use File Diff.

```bash
npx shadcn@latest add marcosotomac/boraui/margin-review
```

```tsx
import { MarginReview } from "@/components/boraui/margin-review";

<MarginReview
  title="Release notes"
  blocks={blocks}
  suggestions={[{ id: "s1", blockId: "intro", agent: "Editor", reason: "says it in half the words.", text: "Replies are now twice as fast." }]}
  onAccept={(suggestion) => apply(suggestion)}
  onDismiss={(suggestion) => remove(suggestion.id)}
/>
```

## Props

- `title?: ReactNode`
- `blocks: { id: string; text: string }[]` The document, paragraph by paragraph.
- `suggestions: MarginSuggestion[]` At most one open suggestion per paragraph is shown at a time.
- `onAccept: (suggestion: MarginSuggestion) => void` Update the paragraph in blocks and remove the suggestion.
- `onDismiss: (suggestion: MarginSuggestion) => void` Remove the suggestion.

## Types

```ts
export type MarginSuggestion = {
  id: string;
  /** The paragraph it is about. */
  blockId: string;
  agent: string;
  /** Why it is better, in one sentence. */
  reason: string;
  /** The whole paragraph as it would read. Leave it out for a comment. */
  text?: string;
};
```

## Good to know

- The reason continues the agent's name: "Editor says it in half the words."
- Escape closes an idea without answering it.
