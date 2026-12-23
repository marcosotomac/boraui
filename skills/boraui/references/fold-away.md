# Fold Away

Folds a card like a letter until nothing is left, and opens the same creases to bring it back.

- **Use it when:** Something is archived or dismissed and people may want it back.
- **Not when:** Content opens and closes all the time. Use Smooth Height.

```bash
npx shadcn@latest add marcosotomac/boraui/fold-away
```

```tsx
import { FoldAway } from "@/components/boraui/fold-away";

<FoldAway show={!archived}>
  <div style={{ paddingBottom: 12 }}><MessageCard /></div>
</FoldAway>
```

## Props

- `show: boolean` False folds it up. True unfolds it again, even halfway.
- `children: ReactNode` Put the space around it inside, as padding, so it folds away too.
- `onGone?: () => void` Called once it is folded. Remove it here, or keep it to allow an undo.

## Good to know

- An undo halfway unfolds from where it is.
- The real content stays mounted and keeps its state. Remove it in onGone if nobody can bring it back.
