# Logo Globe

Everything you connect, on a globe you can throw. Press one and it comes to the front.

- **Use it when:** Showing twelve to thirty integrations.
- **Not when:** People need to find one by name. Use a list with search.

```bash
npx shadcn@latest add marcosotomac/boraui/logo-globe
```

```tsx
import { LogoGlobe } from "@/components/boraui/logo-globe";

<LogoGlobe
  label="Integrations"
  items={[{ id: "slack", name: "Slack", note: "Asks your team", logo: <AppLogo app="slack" size={26} label={null} /> }]}
  onSelect={show}
/>
```

## Props

- `items: LogoGlobeItem[]` Twelve to thirty look best.
- `defaultActive?: string` The one in front at first.
- `onSelect?: (id: string) => void` Called when someone brings one to the front.
- `label?: string` Accessible name of the globe.

## Types

```ts
export type LogoGlobeItem = { id: string; name: string; note?: string; logo: ReactNode };
```

## Good to know

- The arrows go from one to the next and bring it to the front.
- Keep the items outside the component, or in useMemo, so the globe doesn’t start again.
