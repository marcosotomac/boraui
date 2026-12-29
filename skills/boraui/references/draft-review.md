# Draft Review

Edit a proposed reply, read the evidence and seal the approved draft.

- **Use it when:** A person checks agent-written messages before delivery.
- **Not when:** A decision needs no editing. Use Approval Card.

```bash
npx shadcn@latest add marcosotomac/boraui/draft-review
```

```tsx
import { DraftReview } from "@/components/boraui/draft-review";

<DraftReview
  key={draft.id}
  destination="gmail"
  recipient={draft.to}
  value={text}
  onChange={setText}
  onApprove={saveDraft}
  evidence={sources}
/>
```

## Props

- `destination: AppName`
- `recipient: string` The person or channel this draft is for.
- `value: string` Editable message, controlled by the host.
- `onChange: (text: string) => void`
- `onApprove: (text: string) => void | Promise<void>` Resolve only when the host has saved the approved draft.
- `evidence?: { app: AppName; title: string; excerpt: string }[]` Context used by the writer.

## Types

```ts
// from "@/components/boraui/app-logo"
export type AppName = "facebook" | "odoo" | "sap" | "instagram" | "tiktok" | "youtube" | "x" | "linkedin" | "gmail" | "outlook" | "google-calendar" | "google-drive" | "google-sheets" | "slack" | "teams" | "excel" | "onedrive" | "notion" | "github" | "linear" | "figma" | "stripe" | "salesforce" | "shopify" | "asana" | "zoom" | "dropbox" | "discord" | "whatsapp" | "trello";
```

## Good to know

- Saving a draft does not send it. Reject the promise to keep edits for retry.
