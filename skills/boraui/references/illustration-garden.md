# Connection Garden

Each app grows on its own stem. Select a flower to send a signal to the others.

- **Use it when:** Introduce a handful of connections.
- **Not when:** Managing real permissions needs a settings screen.

```bash
npx shadcn@latest add marcosotomac/boraui/illustration-garden
```

```tsx
import { IllustrationGarden } from "@/components/boraui/illustration-garden";

<IllustrationGarden apps={["gmail", "slack", "notion"]} onSelect={showDetails} />
```

## Props

- `apps?: [AppName, AppName, AppName]` Left branch, tall branch and right branch.
- `onSelect?: (app: AppName) => void` Invoked when a blossom is selected, without opening a connection.

## Types

```ts
// from "@/components/boraui/app-logo"
export type AppName = "facebook" | "odoo" | "sap" | "instagram" | "tiktok" | "youtube" | "x" | "linkedin" | "gmail" | "outlook" | "google-calendar" | "google-drive" | "google-sheets" | "slack" | "teams" | "excel" | "onedrive" | "notion" | "github" | "linear" | "figma" | "stripe" | "salesforce" | "shopify" | "asana" | "zoom" | "dropbox" | "discord" | "whatsapp" | "trello";
```
