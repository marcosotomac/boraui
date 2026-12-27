# Dust Away

Deletes something by turning it into sand that the wind takes. Take it back and every grain returns.

- **Use it when:** One item is deleted and people can undo it.
- **Not when:** Many items leave at once. Use Drift List.

```bash
npx shadcn@latest add marcosotomac/boraui/dust-away
```

```tsx
import { DustAway } from "@/components/boraui/dust-away";

<DustAway gone={deleted} onGone={forget}>
  <FileRow file={file} />
</DustAway>
```

## Props

- `children: ReactNode` What the wind takes.
- `gone: boolean` Set it to blow it away, and take it back to undo.
- `onGone?: () => void` Called once nothing is left.
- `duration?: number` Milliseconds for the whole change.

## Good to know

- The space closes once the sand is gone.
- While it is gone nothing inside can be reached.
- Large areas are heavy to blow away. Keep it to a row or a card.
