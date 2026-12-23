# Launch Page

A product page where the agents stand between the words and follow the visitor with their eyes.

- **Use it when:** Presenting an AI product to new people.
- **Not when:** They already use it. Use Home Screen.

```bash
npx shadcn@latest add marcosotomac/boraui/launch-page
```

```tsx
import { LaunchPage } from "@/components/boraui/launch-page";

<LaunchPage
  brand="Acme"
  headline={["Meet the", { character: "crest", hue: "teal" }, "team that never sleeps"]}
  description="Agents for support, billing and research."
  action={<a href="/start">Start free</a>}
  stories={stories}
  closing="Give them something to do"
/>
```

## Props

- `brand: ReactNode`
- `headline: (string | { character: AgentCharacter; hue: AgentHue })[]` Words and agents in one sentence. The agents stand among the words.
- `description: ReactNode`
- `action: ReactNode` Main link or button, repeated at the end.
- `links?: { label: string; href: string }[]`
- `logos?: { label: string; items: ReactNode[] }` Logos of the apps and models it works with, under the action.
- `stories: { title: string; text: string; agent: { character: AgentCharacter; hue: AgentHue }; demo: ReactNode }[]` What it does, each with a live piece of the product.
- `closing: string` Last words before the action.
- `footer?: ReactNode`

## Types

```ts
// from "@/components/boraui/agent-mark"
export type AgentCharacter = "sail" | "puff" | "drop" | "crest" | "kite" | "pebble" | "peaks" | "clover" | "dome" | "reed" | "sprout" | "curl";

// from "@/components/boraui/agent-mark"
export type AgentHue = "blue" | "violet" | "teal" | "pink" | "green" | "ink";
```

## Good to know

- It contains the h1 of the page.
- Put working pieces of the product in each demo, not pictures of it.
