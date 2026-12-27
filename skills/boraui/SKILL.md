---
name: boraui
description: Build and review React interfaces for AI agents with BoraUI (chat, tool calls, approvals, handoffs, autonomy, agent runs, and the app around them). Use when showing what an agent is doing, asking a person to approve an agent action, adding or theming BoraUI components, or when the user mentions BoraUI.
license: MIT
---

# BoraUI

React 19 components, one `.tsx` file each, styles included. They work with or without Tailwind.

## Workflow

If the BoraUI tools are available, use them: `find_components` to choose, `see_component` to look, `get_component` for the full reference, `check_project` before installing. Without them, the files below say the same.

1. **Look first.** Read the project's existing components, tokens and data. If it already has an equivalent, use that.
2. **Choose** from [catalog.md](catalog.md), which lists every piece with when to use it. Prefer a block or screen when one covers the whole need. Then **read its reference before writing code**: it has every prop and every type. Never guess one.
3. **Install:** `npx shadcn@latest add marcosotomac/boraui/<name>`. Needs a `components.json`. Files land in `components/boraui`, apart from `components/ui`.
4. **Wire real state.** Status, timing and results come from the app's data. No fake progress.
5. **Theme once** if the project has its own brand: [theming.md](theming.md).
6. **Check** the result against [checklist.md](checklist.md), in the browser.

## Common needs

| Need | Start with |
| --- | --- |
| A chat with an agent | [agent-chat](references/agent-chat.md), or [chat-screen](references/chat-screen.md) for the whole page |
| Show what a tool did, is doing, or why it failed | [tool-call](references/tool-call.md) |
| Get a person's yes or no before the agent acts | [approval-card](references/approval-card.md), or [approval-inbox](references/approval-inbox.md) for several |
| Follow or inspect a run with several agents | [agent-run](references/agent-run.md), and [run-replay](references/run-replay.md) once it ends |
| Show work moving between agents | [handoff-card](references/handoff-card.md) |
| Let a person decide how much an agent may do alone | [autonomy-dial](references/autonomy-dial.md) |
| Tell agents apart | [agent-mark](references/agent-mark.md) |
| A whole app, with a sidebar and a details panel | [app-shell](references/app-shell.md) |
| All agents of the day on one clock | [mission-screen](references/mission-screen.md) |
| Connect apps and show who uses them | [apps-screen](references/apps-screen.md), or [connector-ring](references/connector-ring.md) for one agent |
| Watch an agent in a browser and take over | [live-screen](references/live-screen.md) |
| Mail an agent sorted and answered | [mail-screen](references/mail-screen.md) |
| A chart that follows its data | [line-chart](references/line-chart.md), [bar-chart](references/bar-chart.md), and the Charts part of [catalog.md](catalog.md) for the other sixteen |
| What is left of each AI plan | [limit-notch](references/limit-notch.md) |
| Show an app inside a real desktop | [mac-desktop](references/mac-desktop.md) |
| Sound and touch for the whole app | [ui-sound](references/ui-sound.md), [touch-feel](references/touch-feel.md) |
| Real logos of apps and models | [app-logo](references/app-logo.md), [ai-logo](references/ai-logo.md) |

If nothing fits, say so and build it with the project's own components, following the rules below.

## Design rules

- One primary action per view. Rank with size, weight and space before color.
- Color means state or the main action. It is never decoration, and never the only signal: pair it with text or an icon.
- Say what is happening in plain words: "Reading invoice.pdf", not "Processing".
- Motion only when something changes state or is still running. Transitions stay under 400 ms, and everything stops with `prefers-reduced-motion`.
- Keep what the person typed or chose when a request fails, and offer a way to try again.
- Agents have an identity: use Agent Mark with their name, never a robot, a sparkle or a stock avatar.
- Moving gusts mean an agent is working. Never use them for decoration.
- No emoji as icons, gradient text, colored icon tiles, pulsing status dots or invented metrics.

## Report

Say which components you added, what data drives each one, and what you could not check.
