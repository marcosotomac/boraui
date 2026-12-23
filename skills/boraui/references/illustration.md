# Illustration

The canvas the scenes share, to draw your own in the same style.

- **Use it when:** You need a scene that isn't here.
- **Not when:** An icon is enough.

```bash
npx shadcn@latest add marcosotomac/boraui/illustration
```

```tsx
import { Illustration } from "@/components/boraui/illustration";

<Illustration>
  <rect className="card" x="80" y="40" width="160" height="120" rx="20" />
  <rect className="bar" x="100" y="62" width="90" height="9" rx="4.5" />
</Illustration>
```

## Props

- `children: ReactNode` SVG content on a 320 by 200 canvas.
- `label?: string` Describe it only when it says something the text around it doesn't.

## Good to know

- Classes: card, soft, bar, solid, accent, tint, line, mark. Add part and an animation name to move something.
- Scenes play once and again on hover, and rest on their last frame.
