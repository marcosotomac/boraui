# Blueprint Page

The first steps as a drawing of a plane. Each one adds a part, and the last one lets it fly.

- **Use it when:** New people have a few things to do before the product works.
- **Not when:** There are more than six steps. Use Onboarding.

```bash
npx shadcn@latest add marcosotomac/boraui/blueprint-page
```

```tsx
import { BlueprintPage } from "@/components/boraui/blueprint-page";

<BlueprintPage
  title="Six small steps, and it flies"
  steps={[{ id: "mail", title: "Connect your email", logo: <AppLogo app="gmail" size={22} label={null} /> }]}
  done={done}
  onDoneChange={setDone}
  pilot={<AgentMark name="Pilot" size={60} label={null} />}
  onLaunch={openWorkspace}
/>
```

## Props

- `header?: ReactNode`
- `title: string`
- `description?: ReactNode`
- `steps: BlueprintStep[]` Exactly six. Each one draws a part: body, wing, tail, wheels, cockpit and propeller.
- `done: string[]` The steps already done.
- `onDoneChange: (done: string[]) => void`
- `pilot?: ReactNode` Who flies it. An Agent Mark looks good.
- `launchLabel?: string` Words of the button when every part is there.
- `onLaunch?: () => void` Called when the plane leaves the ground.
- `footer?: ReactNode`

## Types

```ts
export type BlueprintStep = {
  id: string;
  title: string;
  detail?: string;
  logo?: ReactNode;
};
```

## Good to know

- The plane has six parts, so pass six steps. They can be done in any order.
- The steps are checkboxes. The drawing is decoration, and the count is said out loud.
