# Tech Logo

The real logos of Python, React, Docker, LangGraph and twenty-six more.

- **Use it when:** Saying what something is built with.
- **Not when:** It would suggest an endorsement that doesn't exist.

```bash
npx shadcn@latest add marcosotomac/boraui/tech-logo
```

```tsx
import { TechLogo } from "@/components/boraui/tech-logo";

<TechLogo tech="python" size={24} />
```

## Props

- `tech: TechName` The language, framework or service.
- `size?: number` Side in pixels.
- `label?: string | null` Defaults to its name. Pass null when the name is written beside it.

## Types

```ts
export type TechName = "python" | "typescript" | "javascript" | "rust" | "swift" | "csharp" | "cplusplus" | "html" | "react" | "nextjs" | "unity" | "fastapi" | "spring" | "langchain" | "langgraph" | "mcp" | "jupyter" | "postgresql" | "sqlserver" | "sqlite" | "redis" | "supabase" | "airflow" | "docker" | "kubernetes" | "opentelemetry" | "aws" | "webrtc" | "apple" | "chrome";
```

## Good to know

- The marks belong to their owners. Don't recolor, stretch or redraw them.
- Black marks follow the text color. Put them on a light tile when all of them must look alike.
