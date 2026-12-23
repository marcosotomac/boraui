# Switch

A setting that is on or off.

- **Use it when:** The change applies on its own.
- **Not when:** It is one of several choices in a form. Use checkboxes.

```bash
npx shadcn@latest add marcosotomac/boraui/switch
```

```tsx
import { Switch } from "@/components/boraui/switch";

<Switch label="Weekly summary" description="Every Monday by email." checked={on} onChange={(event) => setOn(event.target.checked)} />
```

## Props

- `label: string` Name the setting, not the state: "Weekly summary".
- `description?: ReactNode` What changes when it is on.

## Good to know

- Accepts every native checkbox prop.
