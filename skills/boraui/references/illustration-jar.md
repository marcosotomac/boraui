# Memory Jar

What an agent remembers, kept as lights in a jar. Point at one to read it.

- **Use it when:** Explaining memory, or greeting someone who comes back.
- **Not when:** People need to edit what is remembered. Use Memory Screen.

```bash
npx shadcn@latest add marcosotomac/boraui/illustration-jar
```

```tsx
import { IllustrationJar } from "@/components/boraui/illustration-jar";

<IllustrationJar memories={["Ana likes short emails", "Lamps ship on Tuesdays"]} />
```

## Props

- `memories?: string[]` Three to six things the agent remembers, in a few words.
- `label?: string` Accessible name of the group of lights.
