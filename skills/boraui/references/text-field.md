# Text Field

A labeled input whose error unfolds without a jump.

- **Use it when:** Asking for a short text or number.
- **Not when:** The answer is one of a few options. Use Segmented Control or Menu.

```bash
npx shadcn@latest add marcosotomac/boraui/text-field
```

```tsx
import { TextField } from "@/components/boraui/text-field";

<TextField label="Email" type="email" name="email" error={errors.email} />
```

## Props

- `label: string`
- `hint?: ReactNode` Help that people need before typing.
- `error?: string` How to fix it: "Enter an email like name@example.com".
- `prefix?: ReactNode` Inside the field, before the text: a currency, an icon.
- `suffix?: ReactNode` Inside the field, after the text: a unit, a small button.

## Good to know

- Accepts every native input prop except prefix.
