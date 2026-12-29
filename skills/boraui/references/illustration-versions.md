# Versions Scene

Two versions of a paper, one over the other. Slide the edge and what changed shows itself.

- **Use it when:** Explaining versions, quotes or a comparison.
- **Not when:** People review real changes. Use File Diff.

```bash
npx shadcn@latest add marcosotomac/boraui/illustration-versions
```

```tsx
import { IllustrationVersions } from "@/components/boraui/illustration-versions";

<IllustrationVersions
  title="Quote"
  before={{ name: "Monday", lines: { Freight: "$2,450" } }}
  after={{ name: "Thursday", lines: { Freight: "$2,690" } }}
/>
```

## Props

- `title: string`
- `before: PaperVersion`
- `after: PaperVersion`
- `defaultEdge?: number` Where the edge starts, from 0 to 100.

## Types

```ts
export type PaperVersion = { /** What this version is called. */ name: string; /** What it says, line by line. Both versions use the same names. */ lines: Record<string, string> };
```

## Good to know

- It finds the changed lines by itself.
- The edge is a range input: drag anywhere on the paper or use the arrows.
