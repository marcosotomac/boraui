# Person Mark

The initials of people without a photo, each on its own paper. The same name always gets the same one.

- **Use it when:** A list of people has missing photos.
- **Not when:** You have the photo, or it is an agent. Use Agent Avatar for agents.

```bash
npx shadcn@latest add marcosotomac/boraui/person-mark
```

```tsx
import { PersonMark } from "@/components/boraui/person-mark";

<PersonMark name="Marta Quispe" size={40} />
```

## Props

- `name: string` The same name always gets the same paper.
- `size?: number` Side in pixels.
- `label?: string | null` Defaults to the name. Pass null when it is written beside it.

## Good to know

- It is made from the name, on the device. Nothing is requested.
- It guesses nothing about the person. Let them upload a photo.
