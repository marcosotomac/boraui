# Touch Feel

Put it once in your layout, and everything people press answers: a buzz on phones, and a soft click if you want it.

- **Use it when:** You want your whole app to feel solid under the finger.
- **Not when:** Only one button needs it. Call feel() from its handler.

```bash
npx shadcn@latest add marcosotomac/boraui/touch-feel
```

```tsx
import { feel, TouchFeel } from "@/components/boraui/touch-feel";

<TouchFeel sound={soundsOn} />

// Or by hand, for what matters
feel("done");
```

## Props

- `sound?: boolean` Also plays a very soft sound. It’s the only feel a trackpad or a mouse can have.
- `skip?: string` Parts of the page that answer on their own, as a CSS selector.

## Good to know

- Android vibrates. Safari on iPhone uses the click of its own switch, where the system allows it.
- Browsers can’t move the trackpad of a laptop. Use sound there, and let people choose it.
- Switches, sliders and buttons feel different.
- It also exports feel(), with tap, tick, on, off, done, wrong and key.
