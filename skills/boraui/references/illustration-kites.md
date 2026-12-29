# Kites

An agent flying the apps it holds as kites, at the end of the day.

- **Use it when:** Introducing integrations, or an empty list of apps.
- **Not when:** People need to connect or disconnect one. Use Connector Ring.

```bash
npx shadcn@latest add marcosotomac/boraui/illustration-kites
```

```tsx
import { IllustrationKites } from "@/components/boraui/illustration-kites";

<IllustrationKites apps={["gmail", "slack", "notion"]} />
```

## Props

- `apps?: AppName[]` Three to five apps, each one on a kite.
- `label?: string | null` Describes the picture. Pass null when the text beside it already does.

## Types

```ts
// from "@/components/boraui/app-logo"
export type AppName = "facebook" | "odoo" | "sap" | "instagram" | "tiktok" | "youtube" | "x" | "linkedin" | "gmail" | "outlook" | "google-calendar" | "google-drive" | "google-sheets" | "slack" | "teams" | "excel" | "onedrive" | "notion" | "github" | "linear" | "figma" | "stripe" | "salesforce" | "shopify" | "asana" | "zoom" | "dropbox" | "discord" | "whatsapp" | "trello";
```
