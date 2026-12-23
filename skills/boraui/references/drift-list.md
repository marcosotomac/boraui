# Drift List

Items lean into the wind as they change places, land when they arrive and blow away when they leave.

- **Use it when:** A queue or a ranking changes while people look at it.
- **Not when:** The order never changes. Use Stagger List.

```bash
npx shadcn@latest add marcosotomac/boraui/drift-list
```

```tsx
import { DriftList } from "@/components/boraui/drift-list";

<DriftList label="Queue">
  {runs.map((run) => <RunCard key={run.id} {...run} />)}
</DriftList>
```

## Props

- `children: ReactNode` Give every child a key. It is how the list knows who moved.
- `label?: string` What the list holds, for screen readers.
- `gap?: number` Space between items in pixels.

## Good to know

- Give every child a stable key.
- A change in the middle of a move continues from where each item is.
