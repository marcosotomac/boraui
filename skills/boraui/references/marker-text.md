# Marker Text

An agent reads with a marker in its hand, stroke by stroke.

- **Use it when:** Point at the exact words an agent found or doubts.
- **Not when:** Most of the text matters. Write a summary.

```bash
npx shadcn@latest add marcosotomac/boraui/marker-text
```

```tsx
import { MarkerText } from "@/components/boraui/marker-text";

<MarkerText
  marks={[
    { text: "60 days before that date", note: "the last day is December 31" },
    { text: "a reasonable time", kind: "underline", hue: "teal" },
  ]}
>
  {contract}
</MarkerText>
```

## Props

- `children: string`
- `marks: TextMark[]` Drawn one after another, in the order of the text.
- `active?: boolean` Turn it off to leave the text clean, and on again to draw.

## Types

```ts
export type TextMark = {
  /** The exact words to mark. The first match counts. */
  text: string;
  /** highlight what matters, underline what to check, or strike what goes. */
  kind?: "highlight" | "underline" | "strike";
  hue?: "yellow" | "teal" | "pink";
  /** Why it is marked, read by screen readers after the words. */
  note?: string;
};
```

## Good to know

- Strokes follow the words over several lines, one after another.
- Screen readers hear the note after the marked words.
