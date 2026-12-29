# Mac Desktop

A whole Mac on your page. Windows move, fill the screen and pour into the dock, the menu bar works, and Safari opens real pages.

- **Use it when:** You want to show your app where people use it: a landing page, a demo, a portfolio.
- **Not when:** People need your app at its real size. Show the app itself.

```bash
npx shadcn@latest add marcosotomac/boraui/mac-desktop
```

```tsx
import { MacDesktop } from "@/components/boraui/mac-desktop";

<MacDesktop
  windows={[
    { id: "app", app: "Acme", icon: <Logo />, children: <YourApp /> },
    { id: "web", app: "Safari", icon: <SafariIcon />, src: "https://example.com", closed: true },
  ]}
/>
```

## Props

- `windows: MacWindow[]` The last one opens in front.
- `dock?: DockItem[]` More apps for the dock, after the ones that have a window.
- `onOpen?: (id: string) => void` Called with the apps of the dock that have no window.
- `width?: number` Size of the screen, in its own pixels. All of it scales to fit its place.
- `height?: number`
- `laptop?: boolean` Puts the screen in a laptop.
- `look?: SilkLook` The wallpaper, one of the looks of Silk Gradient.
- `wallpaper?: string` Any CSS background instead of a look.
- `time?: string` Fixes the clock, for pictures. It tells the real time if you leave it out.
- `label?: string`

## Types

```ts
export type MacWindow = {
  id: string;
  /** Name of the app, for the menu bar and the dock. */
  app: string;
  icon: ReactNode;
  /** The color of its tile in the dock. White if you leave it out. */
  tile?: string;
  /** What the title bar says. The name of the app if you leave it out. */
  title?: string;
  /** Turns the title bar into Safari's, with this address. */
  url?: string;
  /** Loads a page inside, in an iframe. Without it, the window shows its children. */
  src?: string;
  children?: ReactNode;
  /** Leaves the top to your app: its lights float over what you put inside, and any part with data-drag moves the window. */
  bare?: boolean;
  /** Darkens the title bar, for an app that is always dark. */
  tone?: "dark";
  width?: number;
  height?: number;
  /** Where it opens. Centered if you leave them out. */
  x?: number;
  y?: number;
  /** Starts closed, waiting in the dock. */
  closed?: boolean;
};

// from "@/components/boraui/app-dock"
export type DockItem = {
  id: string;
  label: string;
  icon: ReactNode;
  /** The color of its tile. White if you leave it out. */
  tile?: string;
  href?: string;
  /** Has something open: it gets the dot. */
  on?: boolean;
  /** Draws the thin line before this one, like the one that keeps the trash apart. */
  apart?: boolean;
};

// from "@/components/boraui/silk-gradient"
export type SilkLook = keyof typeof silkLooks;
```

## Good to know

- Everything scales together, so your app looks as it does on a big screen.
- A page only opens inside if its site allows iframes.
- With bare, your app draws its own top. Mark what moves the window with data-drag.
- On a phone the screen stands up and shows one window at a time.
- Full screen, it takes the size of the real screen.
- With reduced motion, windows appear and leave without the trip.
