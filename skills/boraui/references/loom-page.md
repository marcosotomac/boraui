# Loom Page

The page of a product for scattered work. A hill of real knitting grows behind what people write, and the same wool runs through the whole page.

- **Use it when:** Launching something that brings loose work together, for teams.
- **Not when:** You need to explain an API or a price. Use Compare Page or Pricing Page.

```bash
npx shadcn@latest add marcosotomac/boraui/loom-page
```

```tsx
import { LoomPage } from "@/components/boraui/loom-page";

<LoomPage
  brand={{ name: "Heddle", logo: <Logo /> }}
  title={["Loose threads,", "one finished week."]}
  text="Write what you are working on."
  box={{ label: "What is on your plate?", value: "", action: "Weave the week", done: "Your week is ready" }}
  week={week}
  {...rest}
/>
```

## Props

- `brand: { name: string; logo: ReactNode }`
- `links: { label: string; href: string }[]`
- `title: [strong: string, soft: string]` What it says in cream, and what it says in green.
- `text: string`
- `box: { label: string; value: string; action: string; done: string }` The box in the hero. What people write is knitted into the hill behind it.
- `onWeave?: (text: string) => void`
- `apps: AppName[]`
- `week: { title: [string, string]; text: string; name: string; days: string[]; threads: LoomThread[] }`
- `tools: LoomTools`
- `steps: { title: [string, string]; items: { title: string; text: string }[] }` From loose ends to one cloth.
- `story: { quote: [string, string]; name: string; role: string; label: string; total: number; now: number; after: string }`
- `pricing: { title: [string, string]; text: string; seats: number; most: number; plans: [LoomPlan, LoomPlan, LoomPlan] }`
- `footer: { text: string; links: { label: string; href: string }[] }`

## Types

```ts
// from "@/components/boraui/app-logo"
export type AppName = "facebook" | "odoo" | "sap" | "instagram" | "tiktok" | "youtube" | "x" | "linkedin" | "gmail" | "outlook" | "google-calendar" | "google-drive" | "google-sheets" | "slack" | "teams" | "excel" | "onedrive" | "notion" | "github" | "linear" | "figma" | "stripe" | "salesforce" | "shopify" | "asana" | "zoom" | "dropbox" | "discord" | "whatsapp" | "trello";

export type LoomThread = { id: string; title: string; who: string; app: AppName; /** Days of the week, from 0. */ from: number; to: number };

export type LoomTools = {
  title: [string, string];
  ask: { title: string; text: string; answers: { question: string; answer: string; from: { app: AppName; title: string; note: string }[] }[] };
  rule: { title: string; text: string; steps: { when: string; what: string; app: AppName }[] };
  hours: { title: string; text: string; unit: string; weeks: { label: string; value: number }[] };
};

export type LoomPlan = { name: string; price: number | string; note: string; action: string; points: string[] };
```

## Good to know

- It contains the h1 of the page.
- Every stitch is drawn on a canvas once, and only again when the pattern changes or the pointer pulls the cloth.
- People finish a thread by pressing it. Pass onWeave to make the real plan from what they wrote.
- Set --bora-serif to use your own serif in the headings.
- With reduced motion the cloth is already knitted.
