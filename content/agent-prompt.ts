import { REPO, type ComponentDoc } from "./components";

export const skillCommand = `npx skills add ${REPO}`;
export const installCommand = (slug: string) => `npx shadcn@latest add ${REPO}/${slug}`;
export const referenceUrl = (slug: string) =>
  `https://raw.githubusercontent.com/${REPO}/main/skills/boraui/references/${slug}.md`;

export function agentPrompt(doc: ComponentDoc) {
  return [
    `Integrate BoraUI’s ${doc.name} (${doc.slug}) in this project. ${doc.description}`,
    `If the BoraUI MCP tools are connected, use get_component for "${doc.slug}" and see_component to inspect its preview. Otherwise read the skill’s references/${doc.slug}.md or fetch ${referenceUrl(doc.slug)} for the exact types, example and behavior.`,
    `Here is the example to adapt to the project’s data and existing components.\n\n\`\`\`tsx\n${doc.usage}\n\`\`\``,
    `Check the existing design system and shadcn configuration first. If the component is missing, install it with \`${installCommand(doc.slug)}\`. Preserve local customizations.`,
    `Use the project’s theme, data and event handlers. If a required integration is missing, identify what is needed. Keep consequential actions behind explicit user confirmation.`,
    ...doc.behavior,
    "Verify the interaction on mobile and desktop, with keyboard navigation and reduced motion. Run the relevant project checks and report any unverified steps.",
  ].join("\n\n");
}
