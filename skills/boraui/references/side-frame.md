# Side Frame

The side all the others are made with. Drag its edge, fold it, and rest the pointer where it was to look inside without opening it.

- **Use it when:** You have your own list and want it to behave like a real app.
- **Not when:** One of the others already looks like you.

```bash
npx shadcn@latest add marcosotomac/boraui/side-frame
```

```tsx
import { SideToggle, SideFrame } from "@/components/boraui/side-frame";

<SideFrame side={<Files />} width={244}>
  <SideToggle />
  <Page />
</SideFrame>
```

## Props

- `side: ReactNode` What the side holds.
- `rail?: ReactNode` A narrow strip of icons that never leaves.
- `children?: ReactNode`
- `width?: number` The width it starts with, in pixels.
- `min?: number`
- `max?: number`
- `defaultOpen?: boolean`
- `label?: string`
- `style?: CSSProperties`

## Good to know

- Command or Control and the backslash fold it, when the pointer or the focus is inside.
- The edge is a separator you can move with the arrows. Two clicks return it to its first width.
- Under 720 pixels it becomes a drawer over the page, and choosing a place closes it.
- useSideFrame tells you if it is open, from anywhere inside.
