# iPad Home

A whole iPad on your page. Apps grow out of their icons and go back with a push, two of them share the screen, and it turns on its side.

- **Use it when:** You want people to touch your app as they would on their sofa: a landing page, a demo, a portfolio.
- **Not when:** Your app only lives on a computer. Use Mac Desktop.

```bash
npx shadcn@latest add marcosotomac/boraui/ipad-home
```

```tsx
import { IpadHome } from "@/components/boraui/ipad-home";

<IpadHome
  apps={[
    { id: "app", name: "Acme", icon: <Logo />, children: <YourApp />, dock: true },
    { id: "web", name: "Safari", icon: <SafariIcon />, url: "example.com", src: "https://example.com" },
  ]}
  widgets={<Forecast />}
/>
```

## Props

- `apps: IpadApp[]`
- `defaultOpen?: string` The app that starts open.
- `widgets?: ReactNode` What sits over the icons. Put a few squares in, the grid gives them their place.
- `notes?: IpadNote[]` What waits on the lock screen. Pressing one opens its app.
- `locked?: boolean` Starts on the lock screen.
- `onOpen?: (id: string) => void` Called with the apps that have nothing inside.
- `look?: SilkLook` The wallpaper, one of the looks of Silk Gradient.
- `wallpaper?: string` Any CSS background instead of a look.
- `finish?: "black" | "silver"` The metal around it.
- `time?: string` Fixes the clock, as in "9:41". It tells the real time if you leave it out.
- `sound?: boolean` The sound of the lock.
- `label?: string`

## Types

```ts
export type IpadApp = {
  id: string;
  name: string;
  icon: ReactNode;
  /** The color of its tile. White if you leave it out, "none" for icons that fill it. */
  tile?: string;
  /** Keeps it in the dock instead of on the home screen. */
  dock?: boolean;
  /** Puts the bar of Safari on top, with this address. */
  url?: string;
  /** Loads a page inside, in an iframe. Without it, the app shows its children. */
  src?: string;
  /** Without children or src, pressing it only calls onOpen. */
  children?: ReactNode;
  /** The color behind the time, on top of the app. */
  bar?: string;
  /** Turns the time white, for apps that are dark on top. */
  dark?: boolean;
  /** How many things wait inside, in a red badge. */
  badge?: number;
};

export type IpadNote = { id: string; icon: ReactNode; title: string; text: string; when?: string; app?: string };

// from "@/components/boraui/silk-gradient"
export type SilkLook = keyof typeof silkLooks;
```

## Good to know

- Push the bar up fast to go home. Go slower and stop, and you see all that is open.
- The three dots on top put another app beside the one you see.
- The time on the right opens the Control Center: the brightness is real, and one button turns the iPad.
- The button on its edge locks it. Pressing a note opens its app.
- A page only opens inside if its site allows iframes.
- With reduced motion, apps change without the trip.
