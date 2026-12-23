# Theming

Components read `--bora-*` variables. Any you leave out keeps its default, light and dark.
Dark mode follows `.dark` or `[data-theme="dark"]` on an ancestor.

| Variable | Used for |
| --- | --- |
| `--bora-ink`, `--bora-muted` | Main and secondary text |
| `--bora-surface`, `--bora-subtle` | Cards, and the quiet layer on top of them. Subtle works best translucent |
| `--bora-edge` | Hairline borders |
| `--bora-line` | Outlines of controls such as fields and switches |
| `--bora-primary`, `--bora-on-primary` | Primary button and the text on it |
| `--bora-focus` | Focus ring |
| `--bora-danger`, `--bora-success`, `--bora-warning`, `--bora-info` | Status text and icons |
| `--bora-chart` | Main color of charts and illustrations |
| `--bora-danger-fill` | Danger button. Its text is white |
| `--bora-radius`, `--bora-radius-card` | Controls and cards |

The font is inherited from the page.

## shadcn/ui on Tailwind v4

Its variables already change with the theme, so one block is enough. Add it to the global CSS:

```css
:root {
  --bora-ink: var(--foreground);
  --bora-muted: var(--muted-foreground);
  --bora-surface: var(--card);
  --bora-subtle: var(--muted);
  --bora-edge: var(--border);
  --bora-primary: var(--primary);
  --bora-on-primary: var(--primary-foreground);
}
```

On Tailwind v3, shadcn stores bare HSL channels. Wrap each one: `hsl(var(--foreground))`.

A fixed color set on `:root` also replaces the dark default, so give it a dark value too.
