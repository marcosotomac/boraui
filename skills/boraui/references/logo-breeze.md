# Logo Breeze

Logos pegged on a string that the wind carries. Drag it, throw it, or stop it with the pointer.

- **Use it when:** You have more logos than fit in a row.
- **Not when:** There are fewer than eight. Put them in a row.

```bash
npx shadcn@latest add marcosotomac/boraui/logo-breeze
```

```tsx
import { LogoBreeze } from "@/components/boraui/logo-breeze";

<LogoBreeze label="Apps it works with" items={[{ name: "Slack", logo: <AppLogo app="slack" size={22} label={null} /> }]} />
```

## Props

- `label: string` What the logos are: "They hang their work here".
- `items: { name: string; logo: ReactNode }[]` Eight or more. Fewer look better standing still.
- `speed?: number` Pixels a second. Negative goes the other way.
- `named?: boolean` Shows the name beside each logo.

## Good to know

- With reduced motion the logos stand still in rows, and all of them can be read.
- It stops while it is out of view.
