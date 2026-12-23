# File Diff

What changed in a file, from a unified diff.

- **Use it when:** An agent edited text or code.
- **Not when:** Showing a whole file. Use Code Block.

```bash
npx shadcn@latest add marcosotomac/boraui/file-diff
```

```tsx
import { FileDiff } from "@/components/boraui/file-diff";

<FileDiff file="src/cart.ts" diff={patch} />
```

## Props

- `file: string` File path.
- `diff: string` Unified diff, as printed by git diff. Headers are optional.
- `defaultOpen?: boolean`
- `maxLines?: number` Long diffs start cut at this many lines.

## Good to know

- Accepts the output of git diff for one file.
