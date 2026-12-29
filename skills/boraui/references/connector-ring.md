# Connector Ring

The apps around an agent. Connecting one ties a thread of wind to it and pulls it closer.

- **Use it when:** People choose which apps an agent may use.
- **Not when:** There are dozens of apps to search. Use a list.

```bash
npx shadcn@latest add marcosotomac/boraui/connector-ring
```

```tsx
import { ConnectorRing } from "@/components/boraui/connector-ring";

<ConnectorRing
  agent="Support"
  connectors={[{ id: "gmail", app: "gmail", connected: false, can: "Reads threads and drafts replies" }]}
  onConnect={(connector) => signIn(connector.id)}
  onDisconnect={(connector) => revoke(connector.id)}
/>
```

## Props

- `agent: string` The agent in the middle.
- `connectors: Connector[]` Four to ten fit comfortably.
- `onConnect: (connector: Connector) => void | Promise<void>` Start the real sign-in here and update connected when it ends.
- `onDisconnect: (connector: Connector) => void | Promise<void>`

## Types

```ts
export type Connector = {
  id: string;
  app: AppName;
  connected: boolean;
  /** What the agent can do with it, in plain words: "Reads threads and drafts replies". */
  can: string;
  /** The account in use: "ana@example.com". */
  account?: string;
};

// from "@/components/boraui/app-logo"
export type AppName = "facebook" | "odoo" | "sap" | "instagram" | "tiktok" | "youtube" | "x" | "linkedin" | "gmail" | "outlook" | "google-calendar" | "google-drive" | "google-sheets" | "slack" | "teams" | "excel" | "onedrive" | "notion" | "github" | "linear" | "figma" | "stripe" | "salesforce" | "shopify" | "asana" | "zoom" | "dropbox" | "discord" | "whatsapp" | "trello";
```

## Good to know

- Update connected yourself when the sign-in ends. A rejected promise offers another try.
- Say in can what it really may do, in words people understand.
