# Wires Scene

Papers come down the wires from the apps where they live, with their real logos. Press an app and its paper arrives.

- **Use it when:** Explaining an import, or what your product connects to.
- **Not when:** People are connecting a real account.

```bash
npx shadcn@latest add marcosotomac/boraui/illustration-wires
```

```tsx
import { IllustrationWires } from "@/components/boraui/illustration-wires";

<IllustrationWires
  title="Shipment to Osaka"
  sources={[{ app: "gmail", file: "Commercial invoice.pdf" }, { app: "google-drive", file: "Packing list.pdf" }]}
/>
```

## Props

- `sources: WiresSource[]` Between two and four.
- `title: string`
- `waiting?: string` Said at the end of the wire while something is missing, and when nothing is.
- `done?: string`
- `defaultArrived?: number` How many have arrived already.
- `onArrive?: (source: WiresSource) => void`

## Types

```ts
export type WiresSource = { app: AppName; /** What comes from there. */ file: string };

// from "@/components/boraui/app-logo"
export type AppName = "facebook" | "odoo" | "sap" | "instagram" | "tiktok" | "youtube" | "x" | "linkedin" | "gmail" | "outlook" | "google-calendar" | "google-drive" | "google-sheets" | "slack" | "teams" | "excel" | "onedrive" | "notion" | "github" | "linear" | "figma" | "stripe" | "salesforce" | "shopify" | "asana" | "zoom" | "dropbox" | "discord" | "whatsapp" | "trello";
```

## Good to know

- The pulse runs down the wire first, and the paper lands when it gets there.
- Press an app again to take its paper back.
