# Sail Card

A picture printed on a sail that hangs from two rings. The cursor is the wind, and you can pull it.

- **Use it when:** One picture deserves to be touched: a cover, a poster or a product.
- **Not when:** People need to read it or compare it. Use a plain image.

```bash
npx shadcn@latest add marcosotomac/boraui/sail-card
```

```tsx
import { SailCard } from "@/components/boraui/sail-card";

<SailCard src="/poster.jpg" alt="Poster of the autumn concert" />
```

## Props

- `src: string` The picture printed on the cloth. From another site, it needs CORS.
- `alt: string` What the picture shows.
- `ratio?: number` Width divided by height.
- `breeze?: number` How much the air moves it on its own, from 0 to 1.

## Good to know

- It is a real cloth, simulated point by point. It rests while it is off screen.
- Without WebGL, or with reduced motion, people see the plain picture.
- A picture from another site needs CORS to be printed.
