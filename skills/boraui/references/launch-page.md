# Launch Page

A product page that lasts one night. It starts under the moon, and scrolling takes you to the morning with the work done.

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
  stories={[
    { time: "22:30", title: "You leave them the keys", text: "Connect an app before bed.", agent: { character: "drop", hue: "teal" }, demo: <ConnectorRing {...apps} /> },
    { time: "06:40", title: "Wake up to finished work", text: "Read the night in a minute.", agent: { character: "puff", hue: "blue" }, demo: <DayBrief {...night} /> },
  ]}
  closing="Good morning. It’s done."
/>
```

## Props

- `brand: ReactNode`
- `headline: (string | Agent)[]` Words and agents in one sentence. The agents stand among the words.
- `description: ReactNode`
- `action: ReactNode` Main link or button, repeated at the end.
- `links?: { label: string; href: string }[]`
- `logos?: { label: string; items: ReactNode[] }` Logos of the apps and models it works with, drawn as a constellation. Six to twelve work best.
- `stories: { time: string; title: string; text: string; agent: Agent; demo: ReactNode }[]` What happens during the night, in order, each with a live piece of the product. Time is a 24-hour clock: "02:15".
- `night?: { from: string; until: string }` When the page falls asleep and when it wakes up.
- `closing: string` Last words before the action, already in the morning.
- `footer?: ReactNode`

## Good to know

- It contains the h1 of the page.
- Put working pieces of the product in each demo, not pictures of it.
- The sky, the clock and the messenger follow the scroll. With reduced motion the page stays still and complete.
