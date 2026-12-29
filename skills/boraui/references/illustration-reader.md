# Reader Scene

A paper read line by line under an amber ruler. Drag it down and it circles what is wrong, and says why.

- **Use it when:** Explaining a review, a check or an audit.
- **Not when:** You have real findings to show.

```bash
npx shadcn@latest add marcosotomac/boraui/illustration-reader
```

```tsx
import { IllustrationReader } from "@/components/boraui/illustration-reader";

<IllustrationReader
  title="Commercial invoice"
  lines={[{ label: "Net weight", value: "3,180 kg", issue: "The packing list says 3,810 kg" }]}
/>
```

## Props

- `title: string`
- `note?: string` A number or a date, at the other end of the heading.
- `lines: ReaderLine[]`
- `defaultRead?: number` How many lines have been read already.
- `onRead?: (read: number) => void`

## Types

```ts
export type ReaderLine = { label: string; value: string; /** What is wrong with it. Written under the line once it has been read. */ issue?: string };
```

## Good to know

- The ruler is a slider: arrows move it one line, Home and End go to the edges.
