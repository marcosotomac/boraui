# Desk Lamp

A desk lamp that looks where you look. Its light follows the cursor over whatever you put on the wall.

- **Use it when:** A short page or a section worth discovering, such as a night mode or an empty state.
- **Not when:** People come to read a lot of text.

```bash
npx shadcn@latest add marcosotomac/boraui/desk-lamp
```

```tsx
import { DeskLamp } from "@/components/boraui/desk-lamp";

<DeskLamp>
  <h2>We’re open late</h2>
  <p>Someone answers until midnight.</p>
</DeskLamp>
```

## Props

- `children: ReactNode` What is on the wall. It stays readable with the light off.
- `defaultOn?: boolean` Whether the lamp starts on.
- `spread?: number` Pixels around the point that the light reaches.

## Good to know

- The base is a real switch. With the light off, everything is easy to read.
- With the keyboard, the light goes to the control that has the focus.
