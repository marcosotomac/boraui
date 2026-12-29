# Branch Bridge

A pull request as a way out and a way back. Commits land on the bridge, and pressing the end of it brings them home.

- **Use it when:** The state of one pull request, in a card or a side panel.
- **Not when:** People need to read the changes. Use File Diff.

```bash
npx shadcn@latest add marcosotomac/boraui/branch-bridge
```

```tsx
import { BranchBridge } from "@/components/boraui/branch-bridge";

<BranchBridge number={248} added={184} removed={32} commits={["Tax line", "Round once"]} merged={merged} onMerge={merge} />
```

## Props

- `number: number`
- `added: number`
- `removed: number`
- `commits: string[]` What each commit of the branch says.
- `behind?: number` Commits that arrived to the main branch in the meantime.
- `merged?: boolean`
- `onMerge?: () => void` Pressing the last point merges it.
- `bare?: boolean`

## Good to know

- Come close to a commit to read it.
- Leave onMerge out and nobody can press.
