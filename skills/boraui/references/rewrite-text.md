# Rewrite Text

One version of a text becomes the next in front of you, word by word.

- **Use it when:** An agent rewrites something people already read, so they can see what stayed.
- **Not when:** The text is new, or people must approve each change. Use Margin Review.

```bash
npx shadcn@latest add marcosotomac/boraui/rewrite-text
```

```tsx
import { RewriteText } from "@/components/boraui/rewrite-text";

<RewriteText>{draft}</RewriteText>
```

## Props

- `children: string` When it changes, the words that stay glide to their new place, the old ones blow away and the new ones land.
- `tint?: boolean` Tints the new words for a moment, so people notice them.

## Good to know

- Words that both versions share glide to their new place. New words keep a tint for a moment.
- It is made for a paragraph or two, not for long documents.
