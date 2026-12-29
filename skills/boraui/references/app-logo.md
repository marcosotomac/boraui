# App Logo

The real logos of Gmail, Outlook, Slack, Notion, GitHub and twenty-one more.

- **Use it when:** Naming the app where an agent reads or acts.
- **Not when:** It would suggest a partnership or an endorsement that doesn't exist.

```bash
npx shadcn@latest add marcosotomac/boraui/app-logo
```

```tsx
import { AppLogo } from "@/components/boraui/app-logo";

<AppLogo app="gmail" size={24} />
```

## Props

- `app: AppName` The app or service.
- `size?: number` Side in pixels.
- `label?: string | null` Defaults to the app's name. Pass null when the name is written beside it.

## Types

```ts
export type AppName = "facebook" | "odoo" | "sap" | "instagram" | "tiktok" | "youtube" | "x" | "linkedin" | "gmail" | "outlook" | "google-calendar" | "google-drive" | "google-sheets" | "slack" | "teams" | "excel" | "onedrive" | "notion" | "github" | "linear" | "figma" | "stripe" | "salesforce" | "shopify" | "asana" | "zoom" | "dropbox" | "discord" | "whatsapp" | "trello";
```

## Good to know

- The marks belong to their owners. Don't recolor, stretch or redraw them.
- The vector files come from svgl, under the MIT license.
