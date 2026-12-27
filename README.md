<img src="assets/icon.svg" width="64" height="64" alt="">

# BoraUI

Open-source React components for AI agents and the apps around them. [See them alive](https://boraui.pages.dev).

- **One file each.** Styles included, nothing to install besides React 19. Works with or without Tailwind.
- **Its own language.** Hand-drawn agent characters and icons, and work in progress that moves like wind.
- **Every state.** Loading, failure, retry, long content, keyboard, dark mode and reduced motion.
- **Made for coding agents.** They can search it, see it and read it on their own.

## Install

In a project with a `components.json`:

```bash
npx shadcn@latest add marcosotomac/boraui/tool-call
```

| Group | For example |
| --- | --- |
| Chat | `composer`, `message`, `reasoning`, `sources`, `question-card` |
| Agents | `agent-mark`, `tool-call`, `approval-card`, `handoff-card`, `autonomy-dial`, `run-replay` |
| App | `button`, `text-field`, `menu`, `command-menu`, `dialog`, `data-table` |
| Blocks | `app-shell`, `agent-run`, `decision-deck`, `connector-ring`, `day-brief` |
| Screens and pages | `mission-screen`, `mail-screen`, `apps-screen`, `live-screen`, `launch-page`, `pricing-page`, `status-page` |
| Charts | `line-chart`, `bar-chart`, `treemap`, `sankey-chart`, `heat-calendar`, `candlestick-chart` |
| Motion and illustrations | `text-swap`, `smooth-height`, `illustration-handoff` |
| Interactive | `mac-desktop`, `mac-keyboard`, `limit-notch`, `click-wheel`, `flap-board`, `record-deck` |
| Sound and touch | `ui-sound`, `touch-feel` |

See [the full catalog](skills/boraui/catalog.md), with when to use each one.

Files land in `components/boraui`, so they never replace your own `components/ui`.
To match your brand, see [theming](skills/boraui/theming.md).

## For coding agents

Your agent can search the library, look at a picture of each piece, and read its props and types before it writes a line.

**Claude Code**: the skill and the tools in one plugin.

```text
/plugin install boraui --marketplace marcosotomac/boraui
```

**Codex**: the same plugin.

```bash
codex plugin marketplace add marcosotomac/boraui
codex plugin add boraui@boraui
```

**Cursor, VS Code and any other MCP client**: add this server. It needs Node 20 or later, and makes no network requests once it is installed.

```json
{
  "mcpServers": {
    "boraui": { "command": "npx", "args": ["-y", "github:marcosotomac/boraui"] }
  }
}
```

**Only the skill**: `npx skills add marcosotomac/boraui`

| Tool | What it does |
| --- | --- |
| `find_components` | Finds pieces from a need in plain words |
| `see_component` | Shows a picture |
| `get_component` | Install command, example, props, types and behavior |
| `get_guide` | Design rules, theming and the final checklist |
| `check_project` | Says what is missing before installing. Changes nothing |

It also adds two prompts: `build` and `review`.

## Develop

```bash
pnpm install
pnpm dev
```

| Path | Contents |
| --- | --- |
| `registry/boraui` | The components |
| `content/components.ts` | Their docs. Run `pnpm generate` after editing |
| `skills/boraui` | The skill. `references/` is generated |
| `mcp` | The MCP server. Its pictures come from `pnpm previews`, with the site running |
| `app`, `site` | The website |

Before a pull request: `pnpm typecheck && pnpm test && pnpm registry:validate`, then `pnpm build:site && pnpm start` with `pnpm test:flows` and `pnpm test:browser` in another terminal (needs Google Chrome).

## License

[MIT](LICENSE)
